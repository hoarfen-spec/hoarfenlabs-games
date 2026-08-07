param(
  [Parameter(Mandatory = $true)]
  [string]$GitHubRepoUrl,

  [string]$Branch = "main",

  [string]$CommitMessage = "Prepare HoarfenLabs hub for Netlify deploy"
)

$ErrorActionPreference = "Stop"

$RepoRoot = "C:\Users\nb24233\Documents\Codex\2026-07-15\qu"
$GitExe = "C:\Users\nb24233\.cache\codex-runtimes\codex-primary-runtime\dependencies\native\git\cmd\git.exe"

Set-Location $RepoRoot

if (-not (Test-Path $GitExe)) {
  throw "Git nao encontrado em $GitExe"
}

if (-not (Test-Path ".git")) {
  & $GitExe init
}

$currentBranch = ""
try {
  $currentBranch = (& $GitExe branch --show-current).Trim()
} catch {
  $currentBranch = ""
}

if ([string]::IsNullOrWhiteSpace($currentBranch)) {
  & $GitExe checkout -B $Branch
} elseif ($currentBranch -ne $Branch) {
  & $GitExe checkout -B $Branch
}

$hasOrigin = $false
try {
  $remoteUrl = (& $GitExe remote get-url origin 2>$null).Trim()
  if (-not [string]::IsNullOrWhiteSpace($remoteUrl)) {
    $hasOrigin = $true
  }
} catch {
  $hasOrigin = $false
}

if ($hasOrigin) {
  & $GitExe remote set-url origin $GitHubRepoUrl
} else {
  & $GitExe remote add origin $GitHubRepoUrl
}

& $GitExe add .

$status = (& $GitExe status --short)
if ($status) {
  & $GitExe commit -m $CommitMessage
}

Write-Host ""
Write-Host "Repositorio preparado." -ForegroundColor Green
Write-Host "Remote origin: $GitHubRepoUrl"
Write-Host "Branch: $Branch"
Write-Host ""
Write-Host "Proximo passo:" -ForegroundColor Yellow
Write-Host "  .\scripts\first-push-netlify.ps1 -Branch $Branch"
