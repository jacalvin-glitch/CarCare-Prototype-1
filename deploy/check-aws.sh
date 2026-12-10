#!/usr/bin/env bash
# CarCare Prototype 3 — AWS permission probe
# Finds out exactly which AWS actions your org's service control policies allow,
# so you know which deploy path will work before you waste time on one that won't.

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
AWS="aws --profile $PROFILE --region $REGION"

pass() { printf '  \033[32mALLOWED\033[0m  %s\n' "$1"; }
fail() { printf '  \033[31mDENIED \033[0m  %s\n' "$1"; }
note() { printf '           %s\n' "$1"; }

echo "Probing AWS permissions (profile: $PROFILE, region: $REGION)"
echo

echo "Identity:"
if ident=$($AWS sts get-caller-identity --output text 2>&1); then
  pass "sts:GetCallerIdentity"
  note "$ident"
else
  fail "sts:GetCallerIdentity — credentials are not working at all"
  note "$ident"
  echo
  echo "Stop here. Re-export your credentials, then run this again."
  exit 1
fi
echo

echo "CloudFormation (what Serverless Framework needs):"
if out=$($AWS cloudformation list-stacks --max-items 1 2>&1); then
  pass "cloudformation:ListStacks"
  note "CFN may be usable after all — Serverless Framework could work."
else
  fail "cloudformation:ListStacks"
  note "Confirms the Serverless Framework block. Use the raw-Lambda path."
fi
echo

echo "Lambda (what the raw-deploy path needs):"
$AWS lambda list-functions --max-items 1 >/dev/null 2>&1 \
  && pass "lambda:ListFunctions" || fail "lambda:ListFunctions"
echo

echo "IAM execution role:"
if roles=$($AWS iam list-roles --query 'Roles[].RoleName' --output text 2>&1); then
  pass "iam:ListRoles"
  for candidate in LabRole LabInstanceProfile voclabs-role lambda_basic_execution; do
    if grep -qw "$candidate" <<<"$roles"; then
      note "FOUND reusable role: $candidate  <-- use this, no role creation needed"
    fi
  done
  note "All roles: $(tr '\t' ' ' <<<"$roles" | cut -c1-200)"
else
  fail "iam:ListRoles"
  note "You'll need the role ARN from a classmate or your instructor."
fi
echo

echo "Summary"
echo "-------"
echo "If CloudFormation is DENIED but Lambda is ALLOWED and a reusable role exists,"
echo "run ./deploy-lambda.sh — it deploys without CloudFormation."
