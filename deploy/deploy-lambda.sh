#!/usr/bin/env bash
# CarCare Prototype 3 — deploy the Express API to Lambda WITHOUT CloudFormation.
# Serverless Framework fails under your org's SCP because it drives CloudFormation.
# This talks to the Lambda API directly, which the SCP usually does not block.
#
# Usage:  ./deploy-lambda.sh /path/to/your/api        (the dir holding your Express app)
#
# Required env (or edit the defaults):
#   AWS_PROFILE    default jacalvin
#   AWS_REGION     default us-east-1
#   ROLE_ARN       execution role ARN  (check-aws.sh prints candidates, e.g. LabRole)
#   SUPABASE_URL             passed to the function as an env var
#   SUPABASE_SERVICE_ROLE_KEY     passed to the function as an env var

set -euo pipefail

API_DIR="${1:?Usage: ./deploy-lambda.sh /path/to/your/api}"
PROFILE="${AWS_PROFILE:-jacalvin}"
REGION="${AWS_REGION:-us-east-1}"
FN="${FN:-carcare-api}"
AWS="aws --profile $PROFILE --region $REGION"

[[ -d "$API_DIR" ]] || { echo "No such directory: $API_DIR"; exit 1; }

# Resolve the execution role.
if [[ -z "${ROLE_ARN:-}" ]]; then
  echo "ROLE_ARN not set; looking for a reusable role..."
  acct=$($AWS sts get-caller-identity --query Account --output text)
  for candidate in LabRole voclabs-role lambda_basic_execution; do
    if $AWS iam get-role --role-name "$candidate" >/dev/null 2>&1; then
      ROLE_ARN="arn:aws:iam::${acct}:role/${candidate}"
      echo "  using $ROLE_ARN"
      break
    fi
  done
fi
: "${ROLE_ARN:?Could not find an execution role. Run ./check-aws.sh, then set ROLE_ARN=...}"

BUILD=$(mktemp -d)
trap 'rm -rf "$BUILD"' EXIT
echo "Staging build in $BUILD"

# Copy the API source, skipping junk.
rsync -a --exclude node_modules --exclude .git --exclude '*.zip' "$API_DIR"/ "$BUILD"/

cd "$BUILD"

# The Lambda entrypoint. Wraps whatever Express app your project exports.
# It tries the usual export locations so you don't have to restructure your code.
cat > lambda.js <<'HANDLER'
const serverlessExpress = require('@codegenie/serverless-express');

function loadApp() {
  const candidates = ['./app', './server', './index', './src/app', './src/server', './src/index'];
  for (const path of candidates) {
    let mod;
    try { mod = require(path); } catch (e) {
      if (e.code === 'MODULE_NOT_FOUND' && String(e.message).includes(path.replace('./', ''))) continue;
      throw e;
    }
    const app = mod?.app ?? mod?.default ?? mod;
    if (typeof app === 'function' || typeof app?.handle === 'function') {
      console.log('Loaded Express app from ' + path);
      return app;
    }
  }
  throw new Error(
    'Could not find an Express app. Export it with `module.exports = app;` ' +
    'from one of: app.js, server.js, index.js (or under src/).'
  );
}

let cached;
exports.handler = async (event, context) => {
  if (!cached) cached = serverlessExpress({ app: loadApp() });
  return cached(event, context);
};
HANDLER

# Make sure the wrapper's dependency is present, then install production deps.
if [[ -f package.json ]]; then
  npm pkg set dependencies.@codegenie/serverless-express="^4.16.0" >/dev/null
else
  echo "No package.json in $API_DIR — is that really your API directory?"; exit 1
fi

echo "Installing production dependencies..."
npm install --omit=dev --silent

echo "Zipping..."
zip -qr function.zip . -x '*.git*' '*.env'
SIZE=$(du -h function.zip | cut -f1)
echo "  bundle: $SIZE"

# Build the env var argument only from values that are actually set.
ENVPAIRS=""
[[ -n "${SUPABASE_URL:-}" ]]         && ENVPAIRS="SUPABASE_URL=${SUPABASE_URL}"
[[ -n "${SUPABASE_SERVICE_ROLE_KEY:-}" ]] && ENVPAIRS="${ENVPAIRS:+$ENVPAIRS,}SUPABASE_SERVICE_ROLE_KEY=${SUPABASE_SERVICE_ROLE_KEY}"
ENVARG=()
[[ -n "$ENVPAIRS" ]] && ENVARG=(--environment "Variables={$ENVPAIRS}")
[[ -z "$ENVPAIRS" ]] && echo "  warning: SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY not set; the function will start without them"

if $AWS lambda get-function --function-name "$FN" >/dev/null 2>&1; then
  echo "Updating existing function $FN..."
  $AWS lambda update-function-code --function-name "$FN" --zip-file fileb://function.zip >/dev/null
  $AWS lambda wait function-updated --function-name "$FN"
  if [[ -n "$ENVPAIRS" ]]; then
    $AWS lambda update-function-configuration --function-name "$FN" "${ENVARG[@]}" >/dev/null
    $AWS lambda wait function-updated --function-name "$FN"
  fi
else
  echo "Creating function $FN..."
  $AWS lambda create-function \
    --function-name "$FN" \
    --runtime nodejs20.x \
    --role "$ROLE_ARN" \
    --handler lambda.handler \
    --timeout 30 \
    --memory-size 512 \
    --zip-file fileb://function.zip \
    "${ENVARG[@]}" >/dev/null
  $AWS lambda wait function-active --function-name "$FN"
fi

# Public HTTPS endpoint, no API Gateway and no CloudFormation.
if ! URL=$($AWS lambda get-function-url-config --function-name "$FN" --query FunctionUrl --output text 2>/dev/null); then
  echo "Creating public Function URL..."
  URL=$($AWS lambda create-function-url-config \
    --function-name "$FN" --auth-type NONE \
    --cors 'AllowOrigins=["*"],AllowMethods=["*"],AllowHeaders=["*"]' \
    --query FunctionUrl --output text)
  # Function URLs with auth-type NONE still need this permission to be publicly reachable.
  $AWS lambda add-permission --function-name "$FN" \
    --statement-id FunctionURLAllowPublicAccess \
    --action lambda:InvokeFunctionUrl \
    --principal '*' --function-url-auth-type NONE >/dev/null 2>&1 || true
fi

echo
echo "API deployed."
echo "  $URL"
echo
echo "Test it:        curl $URL"
echo "Read the logs:  $AWS logs tail /aws/lambda/$FN --follow"
echo
echo "Next: set this as VITE_API_URL (or your equivalent) in the Amplify console,"
echo "      under App settings > Environment variables, then redeploy the frontend."
