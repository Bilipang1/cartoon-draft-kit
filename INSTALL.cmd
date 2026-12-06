@set "KITSRC=%~dp0" & powershell -NoProfile -ExecutionPolicy Bypass -Command "iex (((Get-Content -LiteralPath '%~f0' -Raw) -split '#PS-START#')[2])" & echo. & pause & exit /b
rem Cartoon draft kit: one-click install. Double-click this file. Everything below the marker is PowerShell.
#PS-START#
$ErrorActionPreference = 'Stop'
function Path-Refresh { $env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User') }
Write-Host '== Cartoon draft kit installer ==' -ForegroundColor Cyan
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
  if (-not (Get-Command winget -ErrorAction SilentlyContinue)) { throw 'winget is missing: install "App Installer" from the Microsoft Store, then double-click INSTALL.cmd again.' }
  Write-Host 'Installing Git...'
  winget install -e --id Git.Git --silent --accept-source-agreements --accept-package-agreements
  Path-Refresh
}
$kit = Join-Path $env:USERPROFILE 'cartoon-draft-kit'
if (Test-Path (Join-Path $kit 'tools\install.ps1')) { Write-Host 'Kit found, updating it...'; git -C $kit pull --ff-only }
else {
  # a download cut off last time leaves a half-made folder: start it again
  if (Test-Path $kit) { Remove-Item $kit -Recurse -Force }
  Write-Host "Downloading the kit to $kit ..."; git clone https://github.com/Bilipang1/cartoon-draft-kit.git $kit
}
if ($LASTEXITCODE -ne 0) { throw 'git failed (check the internet connection)' }
& (Join-Path $kit 'tools\install.ps1') -From $env:KITSRC -Test:($env:KITTEST -eq '1')
