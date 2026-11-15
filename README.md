# RentGM

RentGM is a rental-property marketplace prototype for The Gambia. It includes a React frontend and a PostgreSQL-backed Express API. A JSON Server and `backend/db.json` are retained for legacy fixtures and seed data, but the active portal workflows do not require the JSON Server.

Project visuals: [Mobile app showcase](./RentGM%20Mobile%20Rental%20App%20Showcase.png) · [Rental marketplace ER diagram](./RentGM%20Rental%20Marketplace%20ER%20Diagram.png).

## Repository map

```text
RentGm/
├── RentGm-frontend/       React + TypeScript + Vite application
│   ├── public/            Static files served as-is
│   └── src/               App routes, layouts, pages, styles, and demo data
├── backend/                Express API, Prisma schema, and migrations
│   └── db.json             Retained property seed data and legacy demo records
```

## Getting started

Use Node.js compatible with the versions declared in `RentGm-frontend/package.json`. Start PostgreSQL and create the `rentgm` database first. Configure and migrate the backend following [backend/README.md](./backend/README.md), then start it:

```powershell
cd backend
npm run dev
```

```powershell
cd RentGm-frontend
npm install
npm run dev
```

The backend listens on `http://localhost:3001`; Vite proxies `/api` requests to it. The app renders without JSON Server. `npm run dev:api` remains available for inspecting legacy JSON fixtures, but active workflows do not depend on it.

```powershell
npm run build   # TypeScript project build and optimized Vite output
npm run lint    # ESLint over the frontend source
npm run preview # Serve the most recent production build locally
```

Set `VITE_API_URL` in `RentGm-frontend/.env.local` only when the backend uses another origin.

## Application flow

`RentGm-frontend/src/main.tsx` mounts the React application. `src/App.tsx` creates the browser router, shows the public navigation on public pages, and delegates page matching to `src/routes/AppRoutes.tsx`.

### Routes and portals

| Route | Purpose | Main implementation |
| --- | --- | --- |
| `/` | Public landing page | `src/pages/Home/` |
| `/properties` | Public rental search | `src/pages/Properties/Properties.tsx` |
| `/properties/:id` | Public listing details | `src/pages/PropertyDetails/PropertyDetails.tsx` |
| `/login`, `/register` | Cookie-backed account sign-in and registration | `src/pages/Auth/` |
| `/customer/*` | Renter dashboard, saved listings, viewings, messages, profile | `src/components/customer/`, `src/pages/Customer/` |
| `/provider/*` | Provider dashboard, property management, viewing requests, messages, profile | `src/components/provider/`, `src/pages/Provider/` |
| `/admin/*` | Admin dashboard, users, property moderation, verifications, reports | `src/components/admin/`, `src/pages/Admin/` |

All route definitions are in `src/routes/AppRoutes.tsx`. `src/components/common/RequireRole.tsx` provides client-side navigation UX based on the authenticated session; the backend independently enforces roles on private APIs. The customer and provider layouts render shared portal navigation around nested page routes; admin pages use `AdminLayout`.

### Source directory guide

| Path | Responsibilities |
| --- | --- |
| `src/components/common/` | Shared branding and common route helpers |
| `src/components/layout/` | Public site navigation |
| `src/components/customer/` | Customer topbar, sidebar, and shared page shell |
| `src/components/provider/` | Provider topbar, sidebar, and shared page shell |
| `src/components/admin/` | Admin header, sidebar, and page shell |
| `src/pages/Home/` | Public home/landing page |
| `src/pages/Properties/` | Search/filter UI for active listings |
| `src/pages/PropertyDetails/` | Dynamic details and customer actions for one listing |
| `src/pages/Auth/` | Backend-backed sign-in, registration, and password recovery |
| `src/pages/Customer/` | Customer portal pages |
| `src/pages/Provider/` | Provider portal pages and provider-specific styles |
| `src/pages/Admin/` | Admin portal pages and admin-specific styles |
| `src/data/` | Typed API clients, data models, demo session state, and React subscriptions |
| `src/styles/global.css` | Global design tokens and resets |

## API data and demo session

The frontend contains data types and API accessors, not a second copy of the demo records. Pages should use the data hooks rather than declaring duplicate records in a component.

### Provider properties

Provider listing create, read, edit, availability, and removal actions use authenticated PostgreSQL APIs through `src/services/propertiesApi.ts`. Provider profile and password changes use authenticated APIs; messaging, viewing requests, and dashboard data are PostgreSQL-backed.

Provider APIs scope listings to the signed-in provider. New listings and resubmitted listings start as `Pending`; providers cannot approve their own listings. Existing seeded listings remain unassigned until an authenticated admin assigns them. Admin listing review and status changes use PostgreSQL APIs.

### Customer store

Saved listing IDs are stored per authenticated customer in PostgreSQL through `/api/saved-properties`; `src/data/savedProperties.ts` loads and updates the current customer's IDs. Listing details and profile data are loaded from the backend APIs.

Viewing requests and messaging use PostgreSQL and are scoped to the signed-in customer or the provider assigned to the listing. Existing seeded listings are intentionally unassigned until an authenticated admin assigns them to a provider.

### Admin store

Admin users, reports, verifications, and property moderation load from authenticated admin APIs. The admin dashboard and management pages derive their data from PostgreSQL.

### Authentication session

`src/data/demoSession.ts` keeps the authenticated user's display identity in memory. The backend sets an `HttpOnly` session cookie; `src/services/authApi.ts` checks that cookie after the app has rendered and uses it for login, registration, password changes, and logout. Public registration creates customer or provider accounts; admin accounts must be provisioned separately.

`RequireRole` provides client-side navigation UX only. The backend enforces authentication and roles on private APIs. A failed session check does not block public pages from rendering; protected pages show a retry state. Account-scoped profile, messaging, saved property, viewing, and admin data is served by PostgreSQL APIs.

### Resetting local demo data

`backend/db.json` is retained for seed and legacy demo records. Active app startup no longer reads it, and resetting it is not required for normal development.

## End-to-end demo workflows

1. Register a customer or provider account at `/register`, then sign in at `/login`.
2. As a provider, add or edit a listing under **My Properties**. New listings start as `Pending`.
3. An admin reviews PostgreSQL listings under **Property Management**, approving or rejecting pending listings. Approval makes the property available in public and customer search.
4. An admin can assign a legacy listing to a provider through the protected ownership endpoint. Customers can save active listings and request viewings for assigned listings.
5. Customer/provider profiles and messages persist to the authenticated user's PostgreSQL records.

Authentication, provider property management, profiles, saved properties, viewings, messaging, and admin workflows use authenticated PostgreSQL APIs. New provider property images are uploaded to Cloudinary and stored as secure URLs. Password recovery uses SendGrid; both integrations require deployment credentials.

## Design and responsive behavior

Portal layout components own shared headers, sidebars, and mobile navigation. Portal-specific page styles are colocated with page folders (`Customer.css`, `CustomerPages.css`, `Provider.css`, `Admin.css`). Shared colors and global base styles are in `src/styles/global.css`. Prefer existing CSS variables and portal patterns when extending the UI.

## Deployment and follow-up

- Apply all pending Prisma migrations, including the password-reset-token migration, to the intended PostgreSQL database.
- Configure and live-test SendGrid and Cloudinary credentials in the backend deployment environment; never commit `.env` files.
- Add end-to-end coverage for API-backed portal workflows and external integrations.
- Use a shared event broker instead of the in-memory event bus before running multiple backend instances.
- Consider validating uploaded image signatures in addition to the declared MIME type.

The homepage includes RentGM's purpose and founder story. Public contact links use WhatsApp; social profiles are shown as coming soon until official URLs are available.
