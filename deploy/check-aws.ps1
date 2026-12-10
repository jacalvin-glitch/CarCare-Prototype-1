# CarCare Prototype 3 - AWS permission probe (Windows PowerShell)
#
#   powershell -ExecutionPolicy Bypass -File deploy\check-aws.ps1
#
# Tells you which deploy path will work before you spend time on one that won't.

$ErrorActionPreference = 'Continue'

# Which named AWS profile actually works. `serverless login aws` writes to
# "default"; a manually configured one is often named after the user. Probe
# both, and fall back to whatever the environment already provides.
$Profile_ = $env:AWS_PROFILE
if (-not $Profile_) {
  foreach ($p in @('default','jacalvin')) {
    aws --profile $p sts get-caller-identity *>$null
    if ($LASTEXITCODE -eq 0) { $Profile_ = $p; break }
  }
}
if (-not $Profile_) { $Profile_ = 'default' }
$Region   = if ($env:AWS_REGION)  { $env:AWS_REGION }  else { 'us-east-1' }

function Pass($m) { Write-Host "  ALLOWED  $m" -ForegroundColor Green }
function Fail($m) { Write-Host "  DENIED   $m" -ForegroundColor Red }
function Note($m) { Write-Host "           $m" -ForegroundColor DarkGray }

if (-not (Get-Command aws -ErrorAction SilentlyContinue)) {
  Write-Host "The AWS CLI is not on your PATH. Install it or open a new terminal." -ForegroundColor Red
  exit 1
}

Write-Host "Probing AWS permissions (profile: $Profile_, region: $Region)"
Write-Host ""

Write-Host "Identity:"
$ident = aws --profile $Profile_ --region $Region sts get-caller-identity --output text 2>&1
if ($LASTEXITCODE -eq 0) {
  Pass "sts:GetCallerIdentity"
  Note $ident
} else {
  Fail "sts:GetCallerIdentity - credentials are not working at all"
  Note $ident
  Write-Host ""
  Write-Host "Stop here. Refresh your AWS credentials, then run this again."
  exit 1
}
Write-Host ""

Write-Host "CloudFormation (what Serverless Framework needs):"
aws --profile $Profile_ --region $Region cloudformation list-stacks --max-items 1 *>$null
if ($LASTEXITCODE -eq 0) {
  Pass "cloudformation:ListStacks"
  Note "CFN may be usable - Serverless Framework could work after all."
} else {
  Fail "cloudformation:ListStacks"
  Note "Confirms the Serverless Framework block. Use the raw-Lambda path."
}
Write-Host ""

Write-Host "Lambda (what the raw-deploy path needs):"
aws --profile $Profile_ --region $Region lambda list-functions --max-items 1 *>$null
if ($LASTEXITCODE -eq 0) { Pass "lambda:ListFunctions" } else { Fail "lambda:ListFunctions" }
Write-Host ""

Write-Host "IAM execution role:"
$roles = aws --profile $Profile_ --region $Region iam list-roles --query "Roles[].RoleName" --output text 2>&1
if ($LASTEXITCODE -eq 0) {
  Pass "iam:ListRoles"
  foreach ($candidate in @('LabRole','voclabs-role','lambda_basic_execution')) {
    if ($roles -match "\b$candidate\b") {
      Note "FOUND reusable role: $candidate  <-- use this, no role creation needed"
    }
  }
  $short = ($roles -replace "`t", ' ')
  if ($short.Length -gt 200) { $short = $short.Substring(0,200) + '...' }
  Note "All roles: $short"
} else {
  Fail "iam:ListRoles"
  Note "You'll need the role ARN from your instructor or a classmate."
}
Write-Host ""

Write-Host "Summary"
Write-Host "-------"
Write-Host "If CloudFormation is DENIED but Lambda is ALLOWED and a reusable role exists,"
Write-Host "run:  powershell -ExecutionPolicy Bypass -File deploy\deploy-lambda.ps1"
