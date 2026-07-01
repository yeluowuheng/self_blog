# 启动前端开发（webpack 模式，比 Turbopack 更省内存、更稳定）
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path

# 结束占用 3000 端口的旧 next 进程
$conn = Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue | Select-Object -First 1
if ($conn) {
    $oldPid = $conn.OwningProcess
    Write-Host "结束旧进程 PID $oldPid (占用 3000 端口)..." -ForegroundColor Yellow
    Stop-Process -Id $oldPid -Force -ErrorAction SilentlyContinue
    Start-Sleep -Seconds 2
}

$env:NODE_OPTIONS = "--max-old-space-size=4096"

Push-Location $Root
try {
    Write-Host "启动 http://localhost:3000 （webpack 模式）" -ForegroundColor Green
    cmd /c "npm run dev"
} finally {
    Pop-Location
}
