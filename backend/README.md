# RentGM backend

Express API backed by PostgreSQL and Prisma.

## Structure

- `src/app.ts` and `src/server.ts`: Express app configuration and server entry point.
- `src/modules/properties/`: public listing reads and authenticated provider listing management.
- `prisma/`: Prisma schema, migrations, and seed data.
- `tests/`: backend API tests.

## Run locally

Run the following commands from `backend/`. PostgreSQL must be running, and the `rentgm` database must exist before applying migrations.

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env`, then adjust `DATABASE_URL` in your local `.env` to match your PostgreSQL connection settings. Set the Postmark and Cloudinary values described below to enable email verification, password recovery, and property image uploads.
3. Generate the Prisma client and apply the database migration:

   ```sh
   npm run prisma:generate
   npm run db:migrate
   ```

4. Import the property listings from the retained demo data:

   ```sh
   npm run db:seed
   ```

5. Start the API with `npm run dev`. `/health` is a liveness check; `/ready` checks PostgreSQL connectivity and returns `503` while the database is unavailable.

On `SIGINT` or `SIGTERM`, the API stops accepting new requests, allows existing requests up to 10 seconds to finish, then closes remaining connections and disconnects Prisma.

The public property endpoint returns only listings with `Active` status. Seeded properties retain their existing IDs and remain unassigned by default. The `Property_id_seq` migration enables generated IDs for new provider listings; rerunning the seed synchronizes the sequence after importing explicit legacy IDs.

Providers can manage only their own listings through authenticated routes: `GET /api/properties/mine`, `GET /api/properties/mine/:id`, `POST /api/properties`, `PATCH /api/properties/:id`, `PATCH /api/properties/:id/status`, and `DELETE /api/properties/:id`. New listings are always `Pending`, regardless of client input. Providers can deactivate active listings, and reactivation or resubmission returns them to `Pending` for moderation. Delete is a soft removal that retains saved-property and viewing history.

Authentication endpoints are available at `/api/auth/register`, `/api/auth/email/verify`, `/api/auth/email/resend`, `/api/auth/login`, `/api/auth/me`, and `/api/auth/logout`. Registration sends a six-digit email verification code that expires after 10 minutes; accounts remain pending and cannot log in until the code is verified. Resending and verification attempts are rate limited. Sessions use random opaque tokens stored as hashes in PostgreSQL and an `HttpOnly`, `SameSite=Lax` cookie. Public registration supports customer and provider accounts; admin accounts must be provisioned by an administrator.

Authenticated users can change their password with `POST /api/auth/password` and a JSON body containing `currentPassword` and `newPassword` (at least 8 characters). The current password must be valid. A successful change rotates the current session cookie and revokes the user's other sessions.

Password recovery uses `POST /api/auth/password/forgot` with an email and `POST /api/auth/password/reset` with the emailed token and a new password. Reset tokens are stored as hashes, expire after 30 minutes, can be used once, and revoke existing sessions. Responses to reset requests do not disclose whether an email belongs to an account. Configure `POSTMARK_SERVER_TOKEN`, a verified `POSTMARK_FROM_EMAIL`, and the frontend origin in `FRONTEND_URL`; reset requests are rate limited. The Postmark server token and sender address must only be configured in the backend environment.

Providers upload up to five JPG, PNG, WEBP, or AVIF images per request through authenticated `POST /api/properties/images` (`multipart/form-data`, file field `images`). Each file is limited to 6 MB. The resulting Cloudinary secure URLs can be saved on a property. Configure `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` only in the backend environment. Existing data-URL images remain readable; newly selected images use Cloudinary.

Payment requests can be created by a provider from a renter conversation after both parties agree on the amount and purpose. Renters review requests at `/customer/payments` and start Modem Pay hosted checkout; providers can track them at `/provider/payments`. The backend validates the saved amount, creates the payment intent, and confirms payment only from a signed Modem Pay webhook. Viewing requests remain free. Configure a restricted `MODEMPAY_SECRET_KEY` and the webhook signing secret as backend-only environment variables, and keep `MODEMPAY_MODE="test"` while using test credentials. Add `https://<your-api-host>/api/modempay/webhook` in the Modem Pay dashboard. The webhook needs the original raw request body; do not move it after the JSON parser in `src/app.ts`. Test payment success, failure, cancellation, and duplicate webhook delivery before enabling live keys. Live payments also require Modem Pay business verification.

Authenticated users can read and update their own profile with `GET` and `PATCH /api/users/me`. Supported fields are `fullName`, `email`, `phone`, `location`, and `bio`; email addresses are normalized to lowercase and must be unique. Profile updates never accept an account ID or role from the client.

Customer saved properties are stored per user in PostgreSQL. The authenticated customer endpoints are `GET` and `POST /api/saved-properties` and `DELETE /api/saved-properties/:propertyId`; non-customer roles are rejected. Saving requires an active property. These tables are created by the Prisma migrations above.

Viewing requests are stored in PostgreSQL at `/api/viewings`. Customers can create, list, and cancel their own requests; providers can list requests only for properties assigned to them, and update pending/confirmed requests. An admin can assign a legacy property to an existing provider with `PATCH /api/properties/:id/owner` and a JSON body such as `{"ownerEmail":"provider@example.com"}`. This endpoint requires an authenticated admin session. Legacy properties remain unassigned by default; viewing requests are accepted only for active properties with an assigned provider.

Conversations and messages are stored in PostgreSQL. Customers can start a thread for an active, provider-owned listing with `POST /api/conversations` and `{ "propertyId": 1, "initialMessage": "..." }`. Customers and providers can list their own threads with `GET /api/conversations`, read a thread with `GET /api/conversations/:id/messages`, mark it read with `PATCH /api/conversations/:id/read`, and send a message with `POST /api/conversations/:id/messages` and `{ "body": "..." }`. Message history is returned in pages of up to 100; pass the response's `nextCursor` as the `before` query parameter to load older messages. Thread and message access is limited to the authenticated customer or provider participant. Unread counts are calculated from each participant's last-read time.

Admins can review PostgreSQL listings at `GET /api/properties/admin` and change status with `PATCH /api/properties/:id/admin-status` using `Active`, `Rejected`, or `Inactive`. The backend limits valid transitions: pending listings can be approved or rejected, rejected/inactive listings can be approved, and active listings can be deactivated. Deleted listings are omitted from moderation results.

Admins can also manage account statuses through `/api/admin/users`, review provider verification submissions through `/api/admin/verifications`, and investigate customer reports through `/api/admin/reports`. Providers submit verification requests for their own properties; customers can report active listings. Marking a user pending or suspended revokes their sessions. The event stream at `GET /api/events` uses authenticated Server-Sent Events to notify conversation participants when a new message is created; clients reload the message through the participant-scoped REST endpoints. The in-memory event bus is intended for a single backend instance; multi-instance deployments need a shared event broker.

Run `npm test` and `npm run typecheck` to validate the backend.
