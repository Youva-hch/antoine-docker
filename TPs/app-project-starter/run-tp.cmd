@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo === 1^) Docker compose up ===
docker compose up -d
if errorlevel 1 (echo Echec docker compose up & pause & exit /b 1)

echo.
echo === 2^) Seed Postgres ===
docker compose exec -T postgres psql -U postgres -d shop -v ON_ERROR_STOP=1 -f /shared/postgres/seed.sql
if errorlevel 1 (echo Echec seed Postgres & pause & exit /b 1)

echo.
echo === 3^) npm install API ===
cd api
call npm install
if errorlevel 1 (echo Echec npm install api & cd .. & pause & exit /b 1)

echo.
echo === 4^) npm install Client ===
cd ..\client
call npm install
if errorlevel 1 (echo Echec npm install client & cd .. & pause & exit /b 1)

cd ..

echo.
echo === 5^) Demarrage API ^(nouvelle fenetre^) ===
start "API" cmd /k "cd /d %~dp0api && npm run dev"

echo === 6^) Demarrage Client ^(nouvelle fenetre^) ===
start "Client" cmd /k "cd /d %~dp0client && npm run dev"

echo.
echo --- OK ---
echo API:   http://localhost:4000
echo Client: http://localhost:5173
echo.
echo Deux fenetres ont ete ouvertes (API + Client). Fermez-les pour arreter.
pause
