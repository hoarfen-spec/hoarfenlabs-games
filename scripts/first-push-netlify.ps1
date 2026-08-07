param(
  [string]$Branch = "main"
)

$ErrorActionPreference = "Stop"

$RepoRoot = "C:\Users\nb24233\Documents\Codex\2026-07-15\qu"
$GitExe = "C:\Users\nb24233\.cache\codex-runtimes\codex-primary-runtime\dependencies\native\git\cmd\git.exe"

Set-Location $RepoRoot

if (-not (Test-Path ".git")) {
  throw "Ainda nao existe repositorio Git. Corre primeiro .\scripts\setup-git-netlify.ps1"
}

& $GitExe push -u origin $Branch

Write-Host ""
Write-Host "Push inicial concluido." -ForegroundColor Green
Write-Host "Agora no GitHub verifica se o workflow 'Deploy HoarfenLabs Hub to Netlify' correu." -ForegroundColor Yellow
