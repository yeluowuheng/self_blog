@echo off
chcp 65001 >nul
cd /d "%~dp0"

set "CACHE_ROOT=%~dp0..\.cache"
set "TEMP=%CACHE_ROOT%\temp"
set "TMP=%CACHE_ROOT%\temp"
if not exist "%TEMP%" mkdir "%TEMP%"

if not exist "target\site-backend-0.1.0.jar" (
    echo 未找到 JAR，请先运行 build.cmd
    exit /b 1
)

echo 启动 Spring Boot http://localhost:8080 ...
java -Xms128m -Xmx512m -jar target\site-backend-0.1.0.jar --spring.profiles.active=dev
