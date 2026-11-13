param([string]$Revision = 'b1692d0')
$ErrorActionPreference = 'Stop'
$comparisonRoot = Join-Path $env:TEMP ('co-create-compare-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $comparisonRoot | Out-Null
$archivePath = Join-Path $comparisonRoot 'baseline.zip'
git archive --format=zip --output=$archivePath $Revision src vite.config.ts .env.development
if ($LASTEXITCODE -ne 0) { throw 'Unable to export the comparison revision.' }
Expand-Archive -LiteralPath $archivePath -DestinationPath (Join-Path $comparisonRoot 'baseline')
node diagnostics/co-create-request-comparison.test.cjs (Join-Path $comparisonRoot 'baseline') $Revision
if ($LASTEXITCODE -ne 0) { throw 'CO request comparison failed.' }
