# Everything INSTALL.cmd does after the download. Safe to run again: it skips what is already there.
#   -From <folder>  where to look for cartoon-draft-kit-ref-sheets.zip (besides Downloads)
#   -Test           only the kit part (no programs, no VideoHub, no shortcuts): for checking on a PC that has them
param([string]$From = '', [switch]$Test)
$ErrorActionPreference = 'Stop'
$kit = Split-Path $PSScriptRoot
function Say($m, $c = 'Gray') { Write-Host $m -ForegroundColor $c }
function Path-Refresh { $env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User') }
# a real program, not the Microsoft Store "python" stub in WindowsApps
function Has($cmd) { $c = Get-Command $cmd -ErrorAction SilentlyContinue; return [bool]($c -and $c.Source -notlike '*\WindowsApps\*') }
function Winget($id, $extra = @()) {
  if (-not (Get-Command winget -ErrorAction SilentlyContinue)) { throw 'winget is missing: install "App Installer" from the Microsoft Store, then run INSTALL.cmd again.' }
  Say "Installing $id ..." Cyan
  winget install -e --id $id --silent --accept-source-agreements --accept-package-agreements @extra
  Path-Refresh
}

if (-not $Test) {
  Say '1/5 Programs (only what is missing: Node.js, Python, ffmpeg, Claude Code)' White
  $nodeMajor = if (Has node) { [int]((& node -v).TrimStart('v').Split('.')[0]) } else { 0 }
  if ($nodeMajor -lt 22) { Winget 'OpenJS.NodeJS.LTS' }
  if (-not (Has python)) { Winget 'Python.Python.3.12' @('--override', '/quiet InstallAllUsers=0 PrependPath=1 Include_launcher=1') }
  if (-not (Has ffmpeg)) { Winget 'Gyan.FFmpeg' }
  if (-not (Has claude)) {
    Say 'Installing Claude Code (official installer from claude.ai)...' Cyan
    Invoke-RestMethod https://claude.ai/install.ps1 | Invoke-Expression
    Path-Refresh
    $local = Join-Path $env:USERPROFILE '.local\bin'
    if ((Test-Path $local) -and ($env:Path -notlike "*$local*")) { $env:Path += ";$local" }
  }
  foreach ($t in 'node', 'python', 'ffmpeg', 'claude') { if (-not (Has $t)) { throw "$t did not install. Restart the PC and double-click INSTALL.cmd again." } }
}

Say '2/5 Reference sheets' White
$zipName = 'cartoon-draft-kit-ref-sheets.zip'
$zip = @($From, (Join-Path $env:USERPROFILE 'Downloads'), (Join-Path $env:USERPROFILE 'Desktop')) | Where-Object { $_ } |
  ForEach-Object { Join-Path $_ $zipName } | Where-Object { Test-Path $_ } | Select-Object -First 1
if ($zip -and -not (Test-Path (Join-Path $kit $zipName))) { Copy-Item $zip $kit }
# no zip here: take them from the repo's temporary ref-sheets branch (Bili deletes it later; then this just skips)
$ref2 = Join-Path $kit '.claude\skills\cartoon-refined-production\references\ref2'
if (-not $zip -and -not (Test-Path (Join-Path $ref2 'sheets\21'))) {
  $tmp = Join-Path $env:TEMP 'cartoon-kit-sheets'
  Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue
  New-Item -ItemType Directory -Force $tmp | Out-Null
  try {
    $ProgressPreference = 'SilentlyContinue'   # the progress bar makes the download many times slower in PS 5.1
    Invoke-WebRequest 'https://codeload.github.com/Bilipang1/cartoon-draft-kit/zip/refs/heads/ref-sheets' -OutFile "$tmp\s.zip" -UseBasicParsing
    & "$env:SystemRoot\System32\tar.exe" -xf "$tmp\s.zip" -C $tmp
    $got = Get-ChildItem $tmp -Directory -Recurse -Filter sheets | Select-Object -First 1
    if ($got) { Move-Item $got.FullName (Join-Path $ref2 'sheets'); Say '   downloaded' Green }
  } catch { Say '   reference sheets are not online any more: ask Bili for cartoon-draft-kit-ref-sheets.zip' Yellow }
  Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue
}

Say '3/5 Kit packages (a few minutes)' White
& (Join-Path $kit 'setup.ps1')

if ($Test) { Say 'Test run: kit part done.' Green; return }

Say '4/5 Add the kit to your VideoHub' White
# his VideoHub is already installed: find it from its Claude registration (~/.claude.json mcpServers.videohub)
$find = "const fs=require('fs'),p=require('path'),f=p.join(require('os').homedir(),'.claude.json');try{const a=JSON.parse(fs.readFileSync(f,'utf8').trim()).mcpServers.videohub.args[0];console.log(p.resolve(p.dirname(a),'..'))}catch{}"
$hub = (& node -e $find)
$cfg = if ($hub) { Join-Path $hub 'data\config.json' }
if ($cfg -and (Test-Path $cfg)) {
  Copy-Item $cfg "$cfg.before_cartoon_kit" -Force
  # watch the kit folder as ONE project (= Settings > Folders, type "project"); never touches the other folders
  $js = "const fs=require('fs'),[f,k]=process.argv.slice(1),j=JSON.parse(fs.readFileSync(f,'utf8').trim());j.roots=j.roots||[];if(!j.roots.some(r=>r&&String(r.path).toLowerCase()===k.toLowerCase())){j.roots.push({path:k,type:'project',enabled:true});fs.writeFileSync(f,JSON.stringify(j,null,2));}"
  & node -e $js $cfg $kit
  Say "   added to VideoHub ($hub). Restart VideoHub if it is open." Green
} else {
  Say "   VideoHub not found. In VideoHub: Settings > Folders > add $kit with type 'project'." Yellow
}

Say '5/5 Desktop shortcuts' White
$sh = New-Object -ComObject WScript.Shell
$desk = [Environment]::GetFolderPath('Desktop')
$lnk = $sh.CreateShortcut((Join-Path $desk 'Cartoon Kit.lnk'))
$lnk.TargetPath = 'powershell.exe'
$lnk.Arguments = "-NoExit -NoProfile -Command `"Set-Location -LiteralPath '$kit'; claude`""
$lnk.WorkingDirectory = $kit
$lnk.Save()
$up = $sh.CreateShortcut((Join-Path $desk 'Update Cartoon Kit.lnk'))
$up.TargetPath = Join-Path $kit 'UPDATE.cmd'
$up.WorkingDirectory = $kit
$up.Save()

Say '' ; Say 'All done.' Green
Say 'Double-click "Cartoon Kit" on the Desktop. The first time, Claude asks you to sign in: do it in the browser it opens.' White
Say 'VideoHub has its own Desktop shortcut: open it to watch your drafts.' White
if (-not (Test-Path (Join-Path $kit '.claude\skills\cartoon-refined-production\references\ref2\sheets'))) {
  Say "Still missing: $zipName. Put it in Downloads and double-click INSTALL.cmd again." Yellow
}
