# RentGM backend

Express API backed by PostgreSQL and Prisma.

## Structure

- `src/app.ts` and `src/server.ts`: Express app configuration and server entry point.
- `src/modules/properties/`: public property listing endpoint (`GET /api/properties`).
- `prisma/`: Prisma schema, migrations, and seed data.
- `tests/`: backend API tests.

## Run locally

Run the following commands from `backend/`. PostgreSQL must be running, and the `rentgm` database must exist before applying migrations.

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env`, then adjust `DATABASE_URL` in your local `.env` to match your PostgreSQL connection settings.
3. Generate the Prisma client and apply the database migration:

   ```sh
   npm run prisma:generate
   npm run db:migrate
   ```

4. Import the property listings from the retained demo data:

   ```sh
   npm run db:seed
   ```

5. Start the API with `npm run dev`. The health check is at `/health`.

The public property endpoint returns only listings with `Active` status. Property records are seeded from `db.json`; that file remains the demo source while the other workflows are migrated.

Run `npm test` and `npm run typecheck` to validate the backend.
