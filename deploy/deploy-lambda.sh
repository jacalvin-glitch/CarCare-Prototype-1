#!/usr/bin/env bash
# CarCare Prototype 3 - deploy the Express API to Lambda WITHOUT CloudFormation.
# macOS / Linux / Git Bash. On Windows cmd or PowerShell use deploy-lambda.ps1.
#
#   ./deploy/deploy-lambda.sh [path-to-api-dir]     (defaults to ./api)
#
# Serverless Framework fails on this AWS account because the organization's
# service control policy denies CloudFormation. This calls the Lambda API
# directly, which the policy usually does not block.
#
# Env: AWS_PROFILE (default jacalvin), AWS_REGION (default us-east-1),
#      ROLE_ARN (auto-detected), SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY

set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
API_DIR="${1:-$REPO_ROOT/api}"
# Which named AWS profile actually works. `serverless login aws` writes to
# "default"; a manually configured one is often named after the user.
PROFILE="${AWS_PROFILE:-}"
if [[ -z "$PROFILE" ]]; then
  for p in default jacalvin; do
    if aws --profile "$p" sts get-caller-identity >/dev/null 2>&1; then PROFILE="$p"; break; fi
  done
fi
PROFILE="${PROFILE:-default}"
REGION="${AWS_REGION:-us-east-1}"
FN="${FN:-carcare-api}"
AWS="aws --profile $PROFILE --region $REGION"

[[ -f "$API_DIR/package.json" ]] || { echo "No package.json in $API_DIR"; exit 1; }
command -v aws >/dev/null || { echo "AWS CLI not on PATH."; exit 1; }

: "${SUPABASE_URL:?Set SUPABASE_URL before running}"
: "${SUPABASE_SERVICE_ROLE_KEY:?Set SUPABASE_SERVICE_ROLE_KEY before running}"

if [[ -z "${ROLE_ARN:-}" ]]; then
  echo "==> Looking for a reusable execution role"
  acct=$($AWS sts get-caller-identity --query Account --output text)
  for candidate in LabRole voclabs-role lambda_basic_execution; do
    if $AWS iam get-role --role-name "$candidate" >/dev/null 2>&1; then
      ROLE_ARN="arn:aws:iam::${acct}:role/${candidate}"
      echo "    using $ROLE_ARN"
      break
    fi
  done
fi
: "${ROLE_ARN:?No execution role found. Run deploy/check-aws.sh, then set ROLE_ARN}"

BUILD=$(mktemp -d)
trap 'rm -rf "$BUILD"' EXIT
echo "==> Staging build in $BUILD"

tar -C "$API_DIR" \
    --exclude=node_modules --exclude=.git --exclude=.serverless \
    --exclude=.env --exclude='*.zip' -cf - . | tar -C "$BUILD" -xf -

cd "$BUILD"
echo "==> Installing production dependencies"
npm install --omit=dev --silent

echo "==> Zipping"
zip -qr function.zip . -x '*.git*' '.env'
echo "    bundle: $(du -h function.zip | cut -f1)"

cat > env.json <<JSON
{"Variables":{"SUPABASE_URL":"$SUPABASE_URL","SUPABASE_SERVICE_ROLE_KEY":"$SUPABASE_SERVICE_ROLE_KEY"}}
JSON

if $AWS lambda get-function --function-name "$FN" >/dev/null 2>&1; then
  echo "==> Updating existing function $FN"
  $AWS lambda update-function-code --function-name "$FN" --zip-file fileb://function.zip >/dev/null
  $AWS lambda wait function-updated --function-name "$FN"
  $AWS lambda update-function-configuration --function-name "$FN" --environment file://env.json >/dev/null
  $AWS lambda wait function-updated --function-name "$FN"
else
  echo "==> Creating function $FN"
  # handler.handler is the repo's api/handler.js, which wraps the Express app
  # with serverless-http.
  $AWS lambda create-function \
    --function-name "$FN" \
    --runtime nodejs20.x \
    --role "$ROLE_ARN" \
    --handler handler.handler \
    --timeout 30 \
    --memory-size 512 \
    --zip-file fileb://function.zip \
    --environment file://env.json >/dev/null
  $AWS lambda wait function-active --function-name "$FN"
fi

if ! URL=$($AWS lambda get-function-url-config --function-name "$FN" --query FunctionUrl --output text 2>/dev/null); then
  echo "==> Creating public Function URL"
  cat > cors.json <<'JSON'
{"AllowOrigins":["*"],"AllowMethods":["*"],"AllowHeaders":["*"]}
JSON
  URL=$($AWS lambda create-function-url-config \
    --function-name "$FN" --auth-type NONE --cors file://cors.json \
    --query FunctionUrl --output text)
  # auth-type NONE still needs this for the URL to be publicly reachable.
  $AWS lambda add-permission --function-name "$FN" \
    --statement-id FunctionURLAllowPublicAccess \
    --action lambda:InvokeFunctionUrl \
    --principal '*' --function-url-auth-type NONE >/dev/null 2>&1 || true
fi

URL="${URL%/}"
echo
echo "API deployed."
echo "  $URL"
echo
echo "Test it:        curl $URL/api/health"
echo "Read the logs:  $AWS logs tail /aws/lambda/$FN --follow"
echo
echo "Set in Amplify as VITE_API_URL, then redeploy:"
echo "  $URL/api"
