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

The app renders independently of the legacy JSON demo API. Active account, listing, viewing, messaging, and admin workflows use the PostgreSQL-backed API; start the backend for those features. Copy `.env.example` to `.env` for local development. Vite reads `VITE_API_URL` from that file and proxies `/api` requests to the configured backend; browser requests stay same-origin through Vite. `.env` is ignored by Git. The optional `npm run dev:api` command remains for legacy demo data inspection but is not required by the app.

For production builds, configure `VITE_API_URL` as the deployed backend origin in the build environment. Restart Vite after changing environment variables.

Validation:

```powershell
npm run build
npm run lint
```
