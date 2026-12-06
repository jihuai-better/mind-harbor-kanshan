# 一键启动《看山心屿 MindHarbor》本地全栈心理陪伴室
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
Write-Host "正在启动《看山心屿 MindHarbor》本地服务 (http://localhost:5173)..." -ForegroundColor Yellow
Start-Process "http://localhost:5173"
npm run dev
