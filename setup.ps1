# One-time setup after `git clone`. Run from the repo folder:  powershell -ExecutionPolicy Bypass -File setup.ps1
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

foreach ($tool in "node", "python", "git") {
  if (-not (Get-Command $tool -ErrorAction SilentlyContinue)) { throw "$tool is not installed (see README: Requirements)" }
}

Write-Host "1/4 npm packages (Remotion, three.js, esbuild)..."
npm ci
if ($LASTEXITCODE -ne 0) { throw "npm ci failed" }

Write-Host "2/4 python packages for the check scripts..."
python -m pip install --user numpy pillow opencv-python scipy faster-whisper
if ($LASTEXITCODE -ne 0) { throw "pip install failed" }

# Subtitle font: Arial Rounded MT Bold is a Microsoft font, so it is not in git; copy it from Windows if you have it.
Write-Host "3/4 subtitle font..."
$font = "C:\Windows\Fonts\ARLRDBD.TTF"
New-Item -ItemType Directory -Force "public\egyptcat" | Out-Null
if (Test-Path $font) { Copy-Item $font "public\egyptcat\ARLRDBD.TTF" -Force }
else { Write-Warning "ARLRDBD.TTF not found: put any .ttf at public\egyptcat\ARLRDBD.TTF (captions are Bili's job, any font is fine for drafts)" }

Write-Host "4/4 reference sheets..."
$sheets = ".claude\skills\cartoon-refined-production\references\ref2\sheets"
if (Test-Path "$sheets\21") { Write-Host "   found" }
elseif (Test-Path "cartoon-draft-kit-ref-sheets.zip") {
  # Windows' own tar reads zips; Git's tar (if on PATH) does not
  & "$env:SystemRoot\System32\tar.exe" -xf cartoon-draft-kit-ref-sheets.zip -C ".claude\skills\cartoon-refined-production\references\ref2"
  if ($LASTEXITCODE -ne 0 -or -not (Test-Path "$sheets\21")) { throw "could not unpack cartoon-draft-kit-ref-sheets.zip" }
  Write-Host "   unpacked"
}
else { Write-Warning "Ask Bili for cartoon-draft-kit-ref-sheets.zip, put it in this folder and run setup.ps1 again (the planner and verifier need it)" }

# the practice short (out/needle + public/needle); never overwrites one already started
foreach ($d in "out\needle", "public\needle") {
  if (-not (Test-Path $d)) { Copy-Item "samples\needle\$d" $d -Recurse }
}

npx tsc --noEmit
if ($LASTEXITCODE -ne 0) { throw "type check failed" }
Write-Host "Done. Next: README.md 'VideoHub' and 'Make a draft'."
