# App Project — Starter TP

Ce dossier est un starter à copier pour le TP.

- `docker-compose.yml` : Postgres + MongoDB + Adminer
- `shared/` : scripts de seed (Postgres + MongoDB)
- `api/` : mini API Node (sans Express) — fournie et commentée
- `client/` : squelette React (fetch) — à refactorer ensuite avec TanStack Query

## Démarrage rapide

**Option 1 — Tout en un (recommandé)**  
Depuis `app-project-starter` :
- **Double-clic** sur `run-tp.cmd`, ou
- Dans **PowerShell** : `.\run-tp.ps1`  
  (si erreur « exécution désactivée », lance une fois :  
  `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned`)

Le script fait : Docker up → seed Postgres → `npm i` (api + client) → ouvre deux fenêtres (API + client).

**Option 2 — À la main**

```bash
docker compose up -d
docker compose exec postgres psql -U postgres -d shop -v ON_ERROR_STOP=1 -f /shared/postgres/seed.sql
cd api && npm i && npm run dev
cd ../client && npm i && npm run dev
```
