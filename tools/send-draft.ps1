# Packs one short's three.js draft for Bili's Blender port:  powershell -File tools\send-draft.ps1 <name> [draft.mp4]
# Zip = the short's code + plan files + its voice/words, laid out exactly as in the repo, so Bili unzips it into his
# cartoon-short folder and the same live page opens in his VideoHub.
param([Parameter(Mandatory)][string]$Name, [string]$Video)
$ErrorActionPreference = "Stop"
Set-Location (Split-Path $PSScriptRoot)
if ($Name -notmatch '^[a-z][a-z0-9]*$') { throw "name must be lowercase letters/digits" }

$need = "src\videos\$Name", "public\$Name\voice.wav", "public\$Name\words.json", "live\$Name.html", "out\$Name\PLAN.md", "out\$Name\BLENDER_LIST.md"
$missing = $need | Where-Object { -not (Test-Path $_) }
if ($missing) { throw "missing (finish the pipeline first): $($missing -join ', ')" }

$stage = Join-Path $env:TEMP "send-draft-$Name"
Remove-Item $stage -Recurse -Force -ErrorAction SilentlyContinue
foreach ($p in "src\videos\$Name", "public\$Name", "live\$Name.html") {
  $dst = Join-Path $stage $p
  New-Item -ItemType Directory -Force (Split-Path $dst) | Out-Null
  Copy-Item $p $dst -Recurse
}
# plan files only: look folders / grabs stay here (Bili looks in his own VideoHub)
New-Item -ItemType Directory -Force "$stage\out\$Name" | Out-Null
Get-ChildItem "out\$Name" -File -Include *.md, *.json -Recurse -Depth 0 | Copy-Item -Destination "$stage\out\$Name"
if ($Video) { Copy-Item $Video "$stage\out\$Name\${Name}_threejs_draft.mp4" }
git rev-parse --short HEAD 2>$null | Set-Content "$stage\out\$Name\KIT_VERSION.txt"

New-Item -ItemType Directory -Force dist | Out-Null
$zip = "dist\${Name}_draft_$(Get-Date -Format yyyyMMdd_HHmm).zip"
Compress-Archive -Path "$stage\*" -DestinationPath $zip
Remove-Item $stage -Recurse -Force
Write-Host "packed $zip ($([math]::Round((Get-Item $zip).Length / 1MB, 1)) MB)"
