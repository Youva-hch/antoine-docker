# Script de démarrage TP Shop — à lancer à la main dans PowerShell
# Depuis ce dossier : .\run-tp.ps1

$ErrorActionPreference = "Stop"
$root = $PSScriptRoot
if (-not $root) { $root = Get-Location }

Set-Location $root

Write-Host "=== 1) Docker compose up ===" -ForegroundColor Cyan
docker compose up -d
if ($LASTEXITCODE -ne 0) { throw "docker compose up a echoue" }

Write-Host "`n=== 2) Seed Postgres ===" -ForegroundColor Cyan
docker compose exec -T postgres psql -U postgres -d shop -v ON_ERROR_STOP=1 -f /shared/postgres/seed.sql
if ($LASTEXITCODE -ne 0) { throw "seed Postgres a echoue" }

Write-Host "`n=== 3) npm install API ===" -ForegroundColor Cyan
Set-Location (Join-Path $root "api")
npm install
if ($LASTEXITCODE -ne 0) { throw "npm install api a echoue" }

Write-Host "`n=== 4) npm install Client ===" -ForegroundColor Cyan
Set-Location (Join-Path $root "client")
npm install
if ($LASTEXITCODE -ne 0) { throw "npm install client a echoue" }

Write-Host "`n=== 5) Demarrage API (nouvelle fenetre) ===" -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\api'; npm run dev"

Write-Host "=== 6) Demarrage Client (nouvelle fenetre) ===" -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\client'; npm run dev"

Set-Location $root
Write-Host "`n--- OK ---" -ForegroundColor Green
Write-Host "API:   http://localhost:4000" 
Write-Host "Client: http://localhost:5173 (ou le port affiche par Vite)"
Write-Host "`nDeux fenetres PowerShell ont ete ouvertes (API + Client). Fermez-les pour arreter."
