@echo off
chcp 65001 >nul
cd /d "%~dp0"

set "CACHE_ROOT=%~dp0..\.cache"
set "TEMP=%CACHE_ROOT%\temp"
set "TMP=%CACHE_ROOT%\temp"
if not exist "%TEMP%" mkdir "%TEMP%"

set MVN=..\tools\apache-maven-3.9.6\bin\mvn.cmd
if not exist "%MVN%" set MVN=mvn

echo 使用阿里云镜像打包（需先停止正在运行的 java -jar）...
call "%MVN%" -s settings.xml clean package -DskipTests
if errorlevel 1 (
    echo.
    echo 打包失败。若提示 Unable to rename jar，请先在后端终端 Ctrl+C 停掉 java，再重试。
    exit /b 1
)

echo.
echo 打包成功: target\site-backend-0.1.0.jar
echo 启动: java -Xms128m -Xmx512m -jar target\site-backend-0.1.0.jar --spring.profiles.active=dev
