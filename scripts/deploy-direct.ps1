<#
.SYNOPSIS
    One-click direct deploy: build the Next.js frontend locally, ship the
    prebuilt artifacts over SSH, and assemble the image on the VPS.

.DESCRIPTION
    No CI required and no Node.js on the server:
      1. npm run build with NEXT_PUBLIC_SITE_URL (local machine)
      2. package .next/standalone + .next/static + public + content + Caddyfile
         + docker-compose.yml and upload via scp
      3. on the server: docker build (node:20-alpine + COPY only), tag with
         "<timestamp>-<git sha>", retag the unchanged backend image to the same
         tag, update .env IMAGE_TAG and recreate frontend (+ caddy)
      4. verify the public site and /api/v1/health

    Local tool requirements: node/npm, ssh, scp, tar. Docker is NOT needed locally.
    Deploying copies this repo's Caddyfile and docker-compose.yml to the server
    (backed up as *.bak-<timestamp> first).

.PARAMETER SkipBuild
    Reuse the existing frontend/.next build instead of running npm run build.

.PARAMETER Rollback
    Switch the frontend image back to the previous tag (recorded in
    .deploy-prev-tag on the server). Run again to switch back.

.PARAMETER Server, User, DeployPath, KeyPath, SiteUrl
    SSH target and public site URL; defaults match the current VPS.

.EXAMPLE
    powershell -ExecutionPolicy Bypass -File scripts\deploy-direct.ps1

.EXAMPLE
    powershell -ExecutionPolicy Bypass -File scripts\deploy-direct.ps1 -SkipBuild

.EXAMPLE
    powershell -ExecutionPolicy Bypass -File scripts\deploy-direct.ps1 -Rollback
#>
param(
    [string]$Server = '42.193.223.44',
    [string]$User = 'root',
    [string]$DeployPath = '/opt/myspace',
    [string]$KeyPath = (Join-Path $env:USERPROFILE '.ssh\jihulab_deploy'),
    [string]$SiteUrl = 'https://www.sunnykun.fun',
    [switch]$SkipBuild,
    [switch]$Rollback,
    [switch]$SyncContent
)

$ErrorActionPreference = 'Stop'

$Root = Split-Path -Parent $PSScriptRoot
$Frontend = Join-Path $Root 'frontend'

function Fail([string]$Message) {
    Write-Host "ERROR: $Message" -ForegroundColor Red
    exit 1
}

function Resolve-Tool([string]$Name, [string]$Preferred) {
    if ($Preferred -and (Test-Path $Preferred)) { return $Preferred }
    $cmd = Get-Command $Name -ErrorAction SilentlyContinue
    if (-not $cmd) { Fail "Required tool not found: $Name" }
    return $cmd.Source
}

# Native commands write progress to stderr (docker build, npm notices, curl...).
# With $ErrorActionPreference = 'Stop' Windows PowerShell turns that into a
# terminating error, so native calls run with 'Continue' and are checked by
# exit code instead.
function Invoke-Checked {
    param(
        [string]$Exe,
        [string[]]$ArgList,
        [string]$What,
        [string]$StdIn
    )
    $prev = $ErrorActionPreference
    $ErrorActionPreference = 'Continue'
    try {
        if ($PSBoundParameters.ContainsKey('StdIn')) {
            $StdIn | & $Exe @ArgList 2>&1 | ForEach-Object { Write-Host $_ }
        } else {
            & $Exe @ArgList 2>&1 | ForEach-Object { Write-Host $_ }
        }
        $code = $LASTEXITCODE
    } finally {
        $ErrorActionPreference = $prev
    }
    if ($code -ne 0) { Fail "$What failed (exit $code)" }
}

$Ssh = Resolve-Tool 'ssh' (Join-Path $env:WINDIR 'System32\OpenSSH\ssh.exe')
$Scp = Resolve-Tool 'scp' (Join-Path $env:WINDIR 'System32\OpenSSH\scp.exe')
$Tar = Resolve-Tool 'tar' (Join-Path $env:WINDIR 'System32\tar.exe')

if (-not (Test-Path $KeyPath)) { Fail "SSH key not found: $KeyPath" }

$SshCommon = @('-i', $KeyPath, '-o', 'BatchMode=yes', '-o', 'ConnectTimeout=15', '-o', 'ServerAliveInterval=15')
$Target = "$User@$Server"

function Invoke-Remote([string]$ScriptText) {
    $text = $ScriptText -replace "`r`n", "`n"
    Invoke-Checked $Ssh ($SshCommon + @('-T', $Target, 'bash -s')) 'remote command' $text
}

function Get-HttpLine([string]$Url) {
    $node = Get-Command node -ErrorAction SilentlyContinue
    if (-not $node) { return $null }
    # Written to a temp file: passing this through -e loses the inner quotes on Windows PowerShell
    $js = @'
const https = require("https");
const url = process.argv[2];
const req = https.get(url, { timeout: 15000 }, (res) => {
  console.log(res.statusCode);
  res.resume();
});
req.on("error", (err) => { console.error(err.code || err.message); process.exitCode = 2; });
req.on("timeout", () => { req.destroy(); console.error("TIMEOUT"); process.exitCode = 3; });
'@
    $tmp = [IO.Path]::GetTempFileName() + ".js"
    [IO.File]::WriteAllText($tmp, ($js -replace "`r`n", "`n"), (New-Object System.Text.UTF8Encoding($false)))
    $prev = $ErrorActionPreference
    $ErrorActionPreference = 'Continue'
    try {
        return (& $node.Source $tmp $Url 2>&1 | Out-String).Trim()
    } finally {
        $ErrorActionPreference = $prev
        Remove-Item $tmp -Force -ErrorAction SilentlyContinue
    }
}

function Test-Site {
    if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
        Write-Host 'node not found locally, skipping HTTP verification'
        return
    }
    foreach ($u in @($SiteUrl, "$SiteUrl/api/v1/health")) {
        $line = Get-HttpLine $u
        Write-Host ("  {0} -> {1}" -f $u, $line)
    }
}

if ($Rollback) {
    Write-Host '== Rolling back to previous frontend tag =='
    $remote = @'
set -eo pipefail
cd __DEPLOY_PATH__
REG=$(grep -E '^REGISTRY_IMAGE=' .env | cut -d= -f2-)
CUR=$(grep -E '^IMAGE_TAG=' .env | cut -d= -f2-)
PREV=$(cat .deploy-prev-tag 2>/dev/null || true)
if [ -z "$PREV" ]; then echo "No .deploy-prev-tag found on server"; exit 1; fi
if ! docker image inspect "$REG/frontend:$PREV" >/dev/null 2>&1; then
  echo "Missing image: $REG/frontend:$PREV"; exit 1
fi
echo "$CUR" > .deploy-prev-tag
sed -i "s|^IMAGE_TAG=.*|IMAGE_TAG=$PREV|" .env
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --no-build --no-deps frontend
echo "== containers =="
docker compose ps --format '{{.Name}} {{.Status}}'
echo "Rolled back frontend to: $PREV (previous: $CUR). Run -Rollback again to switch back."
'@
    Invoke-Remote ($remote.Replace('__DEPLOY_PATH__', $DeployPath))
    Start-Sleep -Seconds 4
    Write-Host '== Verifying =='
    Test-Site
    exit 0
}

if (-not $SkipBuild) {
    if (-not (Test-Path $Frontend)) { Fail "frontend directory not found: $Frontend" }
    $npm = Resolve-Tool 'npm.cmd' (Join-Path $env:ProgramFiles 'nodejs\npm.cmd')
    Write-Host "== Building frontend (NEXT_PUBLIC_SITE_URL=$SiteUrl) =="
    $env:NEXT_PUBLIC_SITE_URL = $SiteUrl
    Push-Location $Frontend
    try {
        Invoke-Checked $npm @('run', 'build') 'npm run build'
    } finally {
        Pop-Location
    }
}

$syncFlag = if ($SyncContent) { "1" } else { "0" }

$standalone = Join-Path $Frontend '.next\standalone'
if (-not (Test-Path (Join-Path $standalone 'server.js'))) {
    Fail "Build output not found: $standalone\server.js (run without -SkipBuild first)"
}

$sha = ''
try { $sha = (& git -C $Root rev-parse --short HEAD 2>$null | Out-String).Trim() } catch {}
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$tag = if ($sha) { "$stamp-$sha" } else { $stamp }

$tmpBase = [IO.Path]::GetTempPath()
$stage = Join-Path $tmpBase "selfblog-deploy-$stamp"
$tarball = Join-Path $tmpBase "selfblog-deploy-$stamp.tar.gz"
if (Test-Path $stage) { Remove-Item $stage -Recurse -Force }
New-Item -ItemType Directory -Path $stage | Out-Null

Write-Host '== Packaging artifacts =='
Copy-Item $standalone (Join-Path $stage 'standalone') -Recurse
Copy-Item (Join-Path $Frontend '.next\static') (Join-Path $stage 'static') -Recurse
Copy-Item (Join-Path $Frontend 'public') (Join-Path $stage 'public') -Recurse
Copy-Item (Join-Path $Frontend 'content') (Join-Path $stage 'content') -Recurse
Copy-Item (Join-Path $Root 'Caddyfile') (Join-Path $stage 'Caddyfile')
Copy-Item (Join-Path $Root 'docker-compose.yml') (Join-Path $stage 'docker-compose.yml')
Copy-Item (Join-Path $Root 'scripts\vps-backup.sh') (Join-Path $stage 'vps-backup.sh')

$dockerfile = @'
FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs
COPY standalone/ /app/
COPY static/ /app/.next/static/
COPY public/ /app/public/
COPY content/ /app/content/
RUN mkdir -p /app/public/uploads && chown -R nextjs:nodejs /app/public/uploads /app/content
USER nextjs
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
CMD ["node", "server.js"]
'@
$dockerfile = $dockerfile -replace "`r`n", "`n"
[IO.File]::WriteAllText((Join-Path $stage 'Dockerfile'), $dockerfile, (New-Object System.Text.UTF8Encoding($false)))

Invoke-Checked $Tar @('-czf', $tarball, '-C', $stage, '.') 'tar'
Remove-Item $stage -Recurse -Force

$sizeMb = '{0:N1}' -f ((Get-Item $tarball).Length / 1MB)
$remoteTar = "/tmp/selfblog-deploy-$stamp.tar.gz"
Write-Host "== Uploading $sizeMb MB to ${Target}:$remoteTar =="
Invoke-Checked $Scp ($SshCommon + @($tarball, "${Target}:$remoteTar")) 'scp upload'
Remove-Item $tarball -Force

Write-Host "== Deploying tag $tag =="
$remote = @'
set -eo pipefail
cd __DEPLOY_PATH__
REG=$(grep -E '^REGISTRY_IMAGE=' .env | cut -d= -f2-)
TAG=__TAG__
DIR=/tmp/selfblog-deploy-__STAMP__
TS=$(date +%Y%m%d%H%M%S)
rm -rf "$DIR" && mkdir -p "$DIR"
tar xzf /tmp/selfblog-deploy-__STAMP__.tar.gz -C "$DIR"
cp Caddyfile "Caddyfile.bak-$TS"
cp docker-compose.yml "docker-compose.yml.bak-$TS"
cp .env ".env.bak-$TS"
cp "$DIR/Caddyfile" Caddyfile
cp "$DIR/docker-compose.yml" docker-compose.yml
if [ -f "$DIR/vps-backup.sh" ]; then
  cp "$DIR/vps-backup.sh" scripts/vps-backup.sh
  chmod +x scripts/vps-backup.sh
  echo "synced scripts/vps-backup.sh"
fi
if [ "__SYNC_CONTENT__" = "1" ]; then
  FE_CID=$(docker compose -f docker-compose.yml -f docker-compose.prod.yml ps -q frontend)
  docker cp "$DIR/content/." "$FE_CID:/app/content/"
  echo "content synced from repo into the posts volume"
fi
if ! grep -q '^CANONICAL_HOST=' .env; then echo "WARN: CANONICAL_HOST not set in .env (apex redirect disabled)"; fi
BACKEND_CID=$(docker compose -f docker-compose.yml -f docker-compose.prod.yml ps -q backend)
BACKEND_IMG=$(docker inspect --format '{{.Config.Image}}' "$BACKEND_CID")
docker tag "$BACKEND_IMG" "$REG/backend:$TAG"
docker build -t "$REG/frontend:$TAG" -t "$REG/frontend:latest" "$DIR"
PREV=$(grep -E '^IMAGE_TAG=' .env | cut -d= -f2-)
echo "$PREV" > .deploy-prev-tag
sed -i "s|^IMAGE_TAG=.*|IMAGE_TAG=$TAG|" .env
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --no-build --no-deps frontend caddy
echo "== containers =="
docker compose ps --format '{{.Name}} {{.Status}}'
CADDY_CID=$(docker compose -f docker-compose.yml -f docker-compose.prod.yml ps -q caddy || true)
if [ -n "$CADDY_CID" ]; then
  echo "== reloading caddy (Caddyfile is bind-mounted, reload picks up changes) =="
  docker exec "$CADDY_CID" caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile < /dev/null 2>&1 | tail -2 || echo "WARN: caddy reload failed (old config kept); check Caddyfile"
fi
rm -rf "$DIR" /tmp/selfblog-deploy-__STAMP__.tar.gz
echo "Deployed frontend tag: $TAG (previous: $PREV)"
'@
$remote = $remote.Replace('__DEPLOY_PATH__', $DeployPath).Replace('__TAG__', $tag).Replace('__STAMP__', $stamp).Replace('__SYNC_CONTENT__', $syncFlag)
Invoke-Remote $remote

Start-Sleep -Seconds 4
Write-Host '== Verifying =='
Test-Site
Write-Host 'Done.'
