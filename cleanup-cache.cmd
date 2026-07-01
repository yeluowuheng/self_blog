@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo ===== 清理开发缓存（释放 C/D 盘空间）=====
echo.

echo [1] 项目 .cache 临时文件...
if exist ".cache\temp" (
    rd /s /q ".cache\temp" 2>nul
    mkdir ".cache\temp" 2>nul
    echo     已清空 .cache\temp
)

echo [2] Next.js 编译缓存 frontend\.next ...
if exist "frontend\.next" (
    rd /s /q "frontend\.next" 2>nul
    echo     已删除 frontend\.next（下次 dev 会重新编译，稍慢）
)

echo.
echo 可选：手动清理 Windows 临时目录（可能占数 GB，在 C 盘）
echo   设置 - 系统 - 存储 - 临时文件
echo   或运行: cleanmgr
echo.
echo 完成。
