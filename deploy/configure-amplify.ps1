# Point the deployed Amplify frontend at the API, add the SPA rewrite, and
# trigger a redeploy - all through the AWS CLI, so no console login is needed.
#
#   powershell -ExecutionPolicy Bypass -File deploy\configure-amplify.ps1
#   powershell -ExecutionPolicy Bypass -File deploy\configure-amplify.ps1 -ApiUrl https://your-api/api
#
# Safe to re-run.

param(
  [string]$ApiUrl = 'https://carcare-prototype-1.onrender.com/api',
  [string]$AppId  = '',
  [string]$Branch = ''
)

# Deliberately NOT 'Stop'. With 'Stop', PowerShell turns anything a native
# command writes to stderr into a NativeCommandError and hides the real
# message. Errors here are handled explicitly via exit codes instead.
$ErrorActionPreference = 'Continue'

function Step($m) { Write-Host "==> $m" -ForegroundColor Cyan }
function Info($m) { Write-Host "    $m" -ForegroundColor DarkGray }
function Die($m)  { Write-Host ""; Write-Host $m -ForegroundColor Red; exit 1 }

if (-not (Get-Command aws -ErrorAction SilentlyContinue)) { Die "AWS CLI not found on PATH." }

$Region = if ($env:AWS_REGION) { $env:AWS_REGION } else { 'us-east-1' }

# Runs the AWS CLI and captures stdout, stderr and the exit code separately.
function Invoke-Aws {
  $errFile = [System.IO.Path]::GetTempFileName()
  $stdout  = & aws --profile $script:Profile_ --region $script:Region @args 2>$errFile
  $code    = $LASTEXITCODE
  $stderr  = Get-Content $errFile -Raw -ErrorAction SilentlyContinue
  Remove-Item $errFile -Force -ErrorAction SilentlyContinue
  [pscustomobject]@{ Out = ($stdout -join "`n"); Err = $stderr; Code = $code }
}

# --- Pick a working profile --------------------------------------------------
$script:Profile_ = $env:AWS_PROFILE
if (-not $script:Profile_) {
  foreach ($p in @('default','jacalvin')) {
    $script:Profile_ = $p
    if ((Invoke-Aws sts get-caller-identity --output text).Code -eq 0) { break }
    $script:Profile_ = $null
  }
}
if (-not $script:Profile_) { Die "No working AWS profile. Run: serverless login aws" }

$who = Invoke-Aws sts get-caller-identity --output text
Step "AWS profile '$script:Profile_' in $Region"
Info $who.Out

# --- Find the app ------------------------------------------------------------
if (-not $AppId) {
  Step "Listing Amplify apps"
  $r = Invoke-Aws amplify list-apps --output json
  if ($r.Code -ne 0) {
    Write-Host $r.Err -ForegroundColor Red
    Die @"
Could not list Amplify apps.

If that says AccessDenied, this account blocks the Amplify API the same way it
blocks Lambda and CloudFormation, and the web console is the only route left:

  1. Sign in at https://console.aws.amazon.com/
  2. Amplify -> your app -> Hosting -> Environment variables
       VITE_API_URL = $ApiUrl
  3. Hosting -> Rewrites and redirects -> add:
       source  /<*>        target  /index.html        type  200 (Rewrite)
  4. Redeploy the branch.
"@
  }
  $apps = ($r.Out | ConvertFrom-Json).apps
  if (-not $apps -or @($apps).Count -eq 0) { Die "No Amplify apps found in $Region." }
  foreach ($a in $apps) { Info "$($a.name)   appId=$($a.appId)   $($a.defaultDomain)" }
  $match = $apps | Where-Object { $_.name -match 'carcare' } | Select-Object -First 1
  if (-not $match) { $match = @($apps)[0] }
  $AppId = $match.appId
  Step "Using app '$($match.name)' ($AppId)"
}

$r = Invoke-Aws amplify get-app --app-id $AppId --output json
if ($r.Code -ne 0) { Write-Host $r.Err -ForegroundColor Red; Die "get-app failed." }
$app = ($r.Out | ConvertFrom-Json).app
Info "Default domain: $($app.defaultDomain)"

# --- Merge environment variables, do not clobber existing ones ---------------
Step "Setting VITE_API_URL"
$envVars = @{}
if ($app.environmentVariables) {
  $app.environmentVariables.PSObject.Properties | ForEach-Object {
    $envVars[$_.Name] = $_.Value
    Info "existing: $($_.Name)"
  }
}
$envVars['VITE_API_URL'] = $ApiUrl
Info "VITE_API_URL = $ApiUrl"

$envFile = Join-Path ([System.IO.Path]::GetTempPath()) 'amplify-env.json'
($envVars | ConvertTo-Json -Depth 3) | Set-Content -Path $envFile -Encoding ascii

# --- SPA rewrite, so deep links do not 404 on refresh ------------------------
# AWS's documented single-page-app rule: any path without a file extension,
# and any extension not in the asset list, serves index.html.
Step "Adding the single-page-app rewrite rule"
$spaSource = '</^[^.]+$|\.(?!(css|gif|ico|jpg|js|png|txt|svg|woff|woff2|ttf|map|json|webp)$)([^.]+$)/>'
$rules = @()
if ($app.customRules) { $rules = @($app.customRules | Where-Object { $_.source -ne $spaSource }) }
$rules += [pscustomobject]@{ source = $spaSource; target = '/index.html'; status = '200' }

$rulesFile = Join-Path ([System.IO.Path]::GetTempPath()) 'amplify-rules.json'
(ConvertTo-Json @($rules) -Depth 5) | Set-Content -Path $rulesFile -Encoding ascii

$r = Invoke-Aws amplify update-app --app-id $AppId `
      --environment-variables ("file://" + ($envFile   -replace '\\','/')) `
      --custom-rules          ("file://" + ($rulesFile -replace '\\','/'))
if ($r.Code -ne 0) { Write-Host $r.Err -ForegroundColor Red; Die "update-app failed." }
Info "app updated"

# --- Redeploy ----------------------------------------------------------------
if (-not $Branch) {
  $r = Invoke-Aws amplify list-branches --app-id $AppId --output json
  if ($r.Code -ne 0) { Write-Host $r.Err -ForegroundColor Red; Die "list-branches failed." }
  $branches = ($r.Out | ConvertFrom-Json).branches
  foreach ($b in $branches) { Info "branch: $($b.branchName)" }
  $pick = $branches | Where-Object { $_.branchName -in @('main','master') } | Select-Object -First 1
  if (-not $pick) { $pick = @($branches)[0] }
  if (-not $pick) { Die "No branches connected. Connect one in the Amplify console first." }
  $Branch = $pick.branchName
}

Step "Starting a release build on '$Branch'"
$r = Invoke-Aws amplify start-job --app-id $AppId --branch-name $Branch --job-type RELEASE --output json
if ($r.Code -ne 0) {
  Write-Host $r.Err -ForegroundColor Red
  Die "start-job failed. The env var and rewrite WERE saved - trigger a redeploy from the console."
}
$jobId = ($r.Out | ConvertFrom-Json).jobSummary.jobId
Info "job $jobId started"

Write-Host ""
Write-Host "Done. Build is running." -ForegroundColor Green
Write-Host "  Live URL: https://$Branch.$($app.defaultDomain)"
Write-Host ""
Write-Host "Check progress:"
Write-Host "  aws --profile $script:Profile_ --region $Region amplify get-job --app-id $AppId --branch-name $Branch --job-id $jobId --query job.summary.status --output text"
