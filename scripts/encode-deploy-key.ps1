# 生成 CI 变量 SSH_PRIVATE_KEY_BASE64（单行、无空格）
# 用法: powershell -File scripts/encode-deploy-key.ps1

$keyCandidates = @(
    (Join-Path $env:USERPROFILE ".ssh\jihulab_deploy"),
    (Join-Path $env:USERPROFILE ".ssh\myspace_deploy")
)
$key = $keyCandidates | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $key) {
    Write-Error "找不到部署私钥。请先执行: ssh-keygen -t ed25519 -f `$env:USERPROFILE\.ssh\myspace_deploy"
    exit 1
}
Write-Host "使用密钥: $key"

$b64 = [Convert]::ToBase64String([IO.File]::ReadAllBytes($key))
Write-Host "复制下面整行到极狐 CI 变量 SSH_PRIVATE_KEY_BASE64 ："
Write-Host ""
Write-Host $b64
Write-Host ""
Write-Host "长度: $($b64.Length) 字符（约 500+ 正常）"
