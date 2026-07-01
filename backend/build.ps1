# 使用国内镜像打包后端
# 若报错 Unable to rename ... jar：请先在后端终端 Ctrl+C 停掉 java，再运行本脚本
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$Settings = Join-Path $Root "settings.xml"
$Jar = Join-Path $Root "target\site-backend-0.1.0.jar"
$Mvn = Join-Path (Split-Path -Parent $Root) "tools\apache-maven-3.9.6\bin\mvn.cmd"

if (-not (Test-Path $Mvn)) {
    Write-Host "未找到 tools\apache-maven-3.9.6，尝试使用 PATH 中的 mvn" -ForegroundColor Yellow
    $Mvn = "mvn"
}

if (Test-Path $Jar) {
    Write-Host "提示: 若打包失败，请先停止正在运行的后端 (java -jar ...)，再重新执行本脚本" -ForegroundColor Yellow
}

Push-Location $Root
try {
    & $Mvn -s $Settings clean package -DskipTests @args
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    Write-Host ""
    Write-Host "打包成功: target\site-backend-0.1.0.jar" -ForegroundColor Green
    Write-Host "启动: java -Xms128m -Xmx512m -jar target\site-backend-0.1.0.jar --spring.profiles.active=dev"
} finally {
    Pop-Location
}
