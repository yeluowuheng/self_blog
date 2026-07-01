@echo off
chcp 65001 >nul
cd /d "%~dp0"

set "CACHE_ROOT=%~dp0..\.cache"
set "TEMP=%CACHE_ROOT%\temp"
set "TMP=%CACHE_ROOT%\temp"
if not exist "%TEMP%" mkdir "%TEMP%"

echo 检查 3000 端口...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":3000" ^| findstr "LISTENING"') do (
    echo 结束旧进程 PID %%a
    taskkill /PID %%a /F >nul 2>&1
)

set NODE_OPTIONS=--max-old-space-size=4096
echo 临时文件目录: %TEMP%
echo 启动 http://localhost:3000 （webpack 模式）
cmd /c "npm run dev"
