# 生成 CI 变量 SSH_PRIVATE_KEY_BASE64（单行、无空格）
# 用法: powershell -File scripts/encode-deploy-key.ps1

$key = Join-Path $env:USERPROFILE ".ssh\jihulab_deploy"
if (-not (Test-Path $key)) {
    Write-Error "找不到 $key ，请先 ssh-keygen 生成 jihulab_deploy"
    exit 1
}

$b64 = [Convert]::ToBase64String([IO.File]::ReadAllBytes($key))
Write-Host "复制下面整行到极狐 CI 变量 SSH_PRIVATE_KEY_BASE64 ："
Write-Host ""
Write-Host $b64
Write-Host ""
Write-Host "长度: $($b64.Length) 字符（约 500+ 正常）"
