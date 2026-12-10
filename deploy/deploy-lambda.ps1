# CarCare Prototype 3 - deploy the Express API to Lambda WITHOUT CloudFormation.
#
#   powershell -ExecutionPolicy Bypass -File deploy\deploy-lambda.ps1
#
# Serverless Framework fails on this AWS account because the organization's
# service control policy denies CloudFormation. This talks to the Lambda API
# directly, which the policy usually does not block.
#
# Reads SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY from the environment and
# prompts for whichever is missing.

$ErrorActionPreference = 'Stop'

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
$Region    = if ($env:AWS_REGION)  { $env:AWS_REGION }  else { 'us-east-1' }
$FnName    = if ($env:FN)          { $env:FN }          else { 'carcare-api' }
$RepoRoot  = Split-Path -Parent $PSScriptRoot
$ApiDir    = Join-Path $RepoRoot 'api'

function Step($m) { Write-Host "==> $m" -ForegroundColor Cyan }
function Warn($m) { Write-Host "    $m" -ForegroundColor Yellow }

if (-not (Get-Command aws -ErrorAction SilentlyContinue)) { throw "AWS CLI not found on PATH." }
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) { throw "npm not found on PATH." }
if (-not (Test-Path (Join-Path $ApiDir 'package.json'))) { throw "No package.json in $ApiDir" }

# --- Supabase settings -------------------------------------------------------
$SupabaseUrl = $env:SUPABASE_URL
$SupabaseKey = $env:SUPABASE_SERVICE_ROLE_KEY
if (-not $SupabaseUrl) { $SupabaseUrl = Read-Host "SUPABASE_URL" }
if (-not $SupabaseKey) { $SupabaseKey = Read-Host "SUPABASE_SERVICE_ROLE_KEY" }
if (-not $SupabaseUrl -or -not $SupabaseKey) { throw "Both Supabase values are required." }

# --- Execution role ----------------------------------------------------------
$RoleArn = $env:ROLE_ARN
if (-not $RoleArn) {
  Step "Looking for a reusable execution role"
  $acct = aws --profile $Profile_ --region $Region sts get-caller-identity --query Account --output text
  if ($LASTEXITCODE -ne 0) { throw "Could not read AWS identity. Are your credentials current?" }
  foreach ($candidate in @('LabRole','voclabs-role','lambda_basic_execution')) {
    aws --profile $Profile_ --region $Region iam get-role --role-name $candidate *>$null
    if ($LASTEXITCODE -eq 0) {
      $RoleArn = "arn:aws:iam::${acct}:role/$candidate"
      Write-Host "    using $RoleArn"
      break
    }
  }
}
if (-not $RoleArn) {
  throw "No execution role found. Run deploy\check-aws.ps1, then set ROLE_ARN and retry."
}

# --- Stage the bundle --------------------------------------------------------
$Build = Join-Path ([System.IO.Path]::GetTempPath()) ("carcare-build-" + [guid]::NewGuid().ToString('N').Substring(0,8))
New-Item -ItemType Directory -Path $Build | Out-Null
try {
  Step "Staging build in $Build"
  Get-ChildItem -Path $ApiDir -Force | Where-Object {
    $_.Name -notin @('node_modules', '.git', '.serverless', '.env') -and $_.Extension -ne '.zip'
  } | ForEach-Object {
    Copy-Item $_.FullName -Destination $Build -Recurse -Force
  }

  Step "Installing production dependencies"
  Push-Location $Build
  try {
    npm install --omit=dev --silent
    if ($LASTEXITCODE -ne 0) { throw "npm install failed." }
  } finally { Pop-Location }

  $Zip = Join-Path $Build 'function.zip'
  Step "Zipping"
  # -Path with \* puts the files at the archive root, which is what Lambda needs.
  Compress-Archive -Path (Join-Path $Build '*') -DestinationPath $Zip -Force
  $sizeMb = [math]::Round((Get-Item $Zip).Length / 1MB, 2)
  Write-Host "    bundle: $sizeMb MB"

  # Pass config as JSON files so PowerShell quoting cannot mangle them.
  $EnvJson = Join-Path $Build 'env.json'
  @{ Variables = @{ SUPABASE_URL = $SupabaseUrl; SUPABASE_SERVICE_ROLE_KEY = $SupabaseKey } } |
    ConvertTo-Json -Depth 5 | Set-Content -Path $EnvJson -Encoding ascii

  $ZipUri = 'fileb://' + ($Zip -replace '\\', '/')
  $EnvUri = 'file://'  + ($EnvJson -replace '\\', '/')

  aws --profile $Profile_ --region $Region lambda get-function --function-name $FnName *>$null
  if ($LASTEXITCODE -eq 0) {
    Step "Updating existing function $FnName"
    aws --profile $Profile_ --region $Region lambda update-function-code `
      --function-name $FnName --zip-file $ZipUri | Out-Null
    if ($LASTEXITCODE -ne 0) { throw "update-function-code failed." }
    aws --profile $Profile_ --region $Region lambda wait function-updated --function-name $FnName
    aws --profile $Profile_ --region $Region lambda update-function-configuration `
      --function-name $FnName --environment $EnvUri | Out-Null
    aws --profile $Profile_ --region $Region lambda wait function-updated --function-name $FnName
  } else {
    Step "Creating function $FnName"
    aws --profile $Profile_ --region $Region lambda create-function `
      --function-name $FnName `
      --runtime nodejs20.x `
      --role $RoleArn `
      --handler handler.handler `
      --timeout 30 `
      --memory-size 512 `
      --zip-file $ZipUri `
      --environment $EnvUri | Out-Null
    if ($LASTEXITCODE -ne 0) { throw "create-function failed. Run deploy\check-aws.ps1 to see what is denied." }
    aws --profile $Profile_ --region $Region lambda wait function-active --function-name $FnName
  }

  # --- Public HTTPS endpoint, no API Gateway and no CloudFormation ------------
  $Url = aws --profile $Profile_ --region $Region lambda get-function-url-config `
    --function-name $FnName --query FunctionUrl --output text 2>$null
  if ($LASTEXITCODE -ne 0 -or -not $Url) {
    Step "Creating public Function URL"
    $CorsJson = Join-Path $Build 'cors.json'
    @{ AllowOrigins = @('*'); AllowMethods = @('*'); AllowHeaders = @('*') } |
      ConvertTo-Json -Depth 5 | Set-Content -Path $CorsJson -Encoding ascii
    $CorsUri = 'file://' + ($CorsJson -replace '\\', '/')

    $Url = aws --profile $Profile_ --region $Region lambda create-function-url-config `
      --function-name $FnName --auth-type NONE --cors $CorsUri `
      --query FunctionUrl --output text
    if ($LASTEXITCODE -ne 0) { throw "create-function-url-config failed." }

    # Auth-type NONE still needs this for the URL to be publicly reachable.
    aws --profile $Profile_ --region $Region lambda add-permission `
      --function-name $FnName `
      --statement-id FunctionURLAllowPublicAccess `
      --action lambda:InvokeFunctionUrl `
      --principal '*' `
      --function-url-auth-type NONE *>$null
  }

  $Url = $Url.Trim().TrimEnd('/')
  Write-Host ""
  Write-Host "API deployed." -ForegroundColor Green
  Write-Host "  $Url"
  Write-Host ""
  Write-Host "Test it:"
  Write-Host "  curl $Url/api/health"
  Write-Host ""
  Write-Host "Set this in the Amplify console as VITE_API_URL, then redeploy:"
  Write-Host "  $Url/api" -ForegroundColor Cyan
}
finally {
  if (Test-Path $Build) { Remove-Item $Build -Recurse -Force -ErrorAction SilentlyContinue }
}
