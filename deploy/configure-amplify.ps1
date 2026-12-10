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

$ErrorActionPreference = 'Stop'

$Profile_ = $env:AWS_PROFILE
if (-not $Profile_) {
  foreach ($p in @('default','jacalvin')) {
    aws --profile $p sts get-caller-identity *>$null
    if ($LASTEXITCODE -eq 0) { $Profile_ = $p; break }
  }
}
if (-not $Profile_) { $Profile_ = 'default' }
$Region = if ($env:AWS_REGION) { $env:AWS_REGION } else { 'us-east-1' }

function Step($m) { Write-Host "==> $m" -ForegroundColor Cyan }
function Info($m) { Write-Host "    $m" -ForegroundColor DarkGray }

if (-not (Get-Command aws -ErrorAction SilentlyContinue)) { throw "AWS CLI not found on PATH." }

# --- Find the app ------------------------------------------------------------
if (-not $AppId) {
  Step "Listing Amplify apps (profile: $Profile_, region: $Region)"
  $raw = aws --profile $Profile_ --region $Region amplify list-apps --output json 2>&1
  if ($LASTEXITCODE -ne 0) {
    Write-Host $raw -ForegroundColor Red
    throw "Could not list Amplify apps. If this is an access denial, the console is the only route left."
  }
  $apps = ($raw | ConvertFrom-Json).apps
  if (-not $apps -or $apps.Count -eq 0) { throw "No Amplify apps found in $Region." }
  foreach ($a in $apps) { Info "$($a.name)  appId=$($a.appId)  $($a.defaultDomain)" }
  $match = $apps | Where-Object { $_.name -match 'carcare' } | Select-Object -First 1
  if (-not $match) { $match = $apps[0] }
  $AppId = $match.appId
  Step "Using app '$($match.name)' ($AppId)"
}

$app = (aws --profile $Profile_ --region $Region amplify get-app --app-id $AppId --output json | ConvertFrom-Json).app
Info "Default domain: $($app.defaultDomain)"

# --- Merge environment variables, do not clobber existing ones ---------------
Step "Setting VITE_API_URL"
$envVars = @{}
if ($app.environmentVariables) {
  $app.environmentVariables.PSObject.Properties | ForEach-Object { $envVars[$_.Name] = $_.Value }
}
foreach ($k in $envVars.Keys) { Info "existing: $k" }
$envVars['VITE_API_URL'] = $ApiUrl

$envFile = Join-Path ([System.IO.Path]::GetTempPath()) 'amplify-env.json'
$envVars | ConvertTo-Json -Depth 3 | Set-Content -Path $envFile -Encoding ascii
Info "VITE_API_URL = $ApiUrl"

# --- SPA rewrite, so deep links do not 404 on refresh ------------------------
# This is AWS's documented single-page-app rule: anything without a file
# extension (and any extension not in the asset list) serves index.html.
Step "Adding the single-page-app rewrite rule"
$spaSource = '</^[^.]+$|\.(?!(css|gif|ico|jpg|js|png|txt|svg|woff|woff2|ttf|map|json|webp)$)([^.]+$)/>'
$rules = @()
if ($app.customRules) {
  $rules = @($app.customRules | Where-Object { $_.source -ne $spaSource })
}
$rules += [pscustomobject]@{ source = $spaSource; target = '/index.html'; status = '200' }

$rulesFile = Join-Path ([System.IO.Path]::GetTempPath()) 'amplify-rules.json'
ConvertTo-Json @($rules) -Depth 5 | Set-Content -Path $rulesFile -Encoding ascii

aws --profile $Profile_ --region $Region amplify update-app `
  --app-id $AppId `
  --environment-variables ("file://" + ($envFile -replace '\\','/')) `
  --custom-rules ("file://" + ($rulesFile -replace '\\','/')) | Out-Null
if ($LASTEXITCODE -ne 0) { throw "update-app failed." }
Info "app updated"

# --- Redeploy ----------------------------------------------------------------
if (-not $Branch) {
  $branches = (aws --profile $Profile_ --region $Region amplify list-branches --app-id $AppId --output json | ConvertFrom-Json).branches
  foreach ($b in $branches) { Info "branch: $($b.branchName)" }
  $pick = $branches | Where-Object { $_.branchName -in @('main','master') } | Select-Object -First 1
  if (-not $pick) { $pick = $branches | Select-Object -First 1 }
  if (-not $pick) { throw "No branches found. Connect a branch in the Amplify console first." }
  $Branch = $pick.branchName
}

Step "Starting a release build on '$Branch'"
$job = aws --profile $Profile_ --region $Region amplify start-job `
  --app-id $AppId --branch-name $Branch --job-type RELEASE --output json 2>&1
if ($LASTEXITCODE -ne 0) {
  Write-Host $job -ForegroundColor Red
  throw "start-job failed. The env var and rewrite were saved; trigger a redeploy from the console."
}
$jobId = ($job | ConvertFrom-Json).jobSummary.jobId
Info "job $jobId started"

Write-Host ""
Write-Host "Done. Build is running." -ForegroundColor Green
Write-Host "  Live URL: https://$Branch.$($app.defaultDomain)"
Write-Host ""
Write-Host "Watch it:"
Write-Host "  aws --profile $Profile_ --region $Region amplify get-job --app-id $AppId --branch-name $Branch --job-id $jobId --query job.summary.status --output text"
