# RentGM Frontend

The React + TypeScript + Vite app is in this directory. For setup commands, route and component maps, local demo-data architecture, portal workflows, and current limitations, see the repository [README](../README.md).

Quick start:

```powershell
npm install
```

Start PostgreSQL, create the `rentgm` database, and follow [backend setup](../backend/README.md) to configure and migrate it. Then start the backend from a second terminal:

```powershell
npm --prefix ../backend run dev
```

In another terminal:

```powershell
npm run dev
```

The app renders independently of the legacy JSON demo API. Active account, listing, viewing, messaging, and admin workflows use the PostgreSQL-backed API; start the backend for those features. Vite proxies `/api` requests to `http://localhost:3001`. The optional `npm run dev:api` command remains for legacy demo data inspection but is not required by the app. Set `VITE_API_URL` in `.env` only when connecting to a different backend origin.

Validation:

```powershell
npm run build
npm run lint
```
