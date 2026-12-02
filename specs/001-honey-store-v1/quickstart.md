# Quickstart

See the repository README for full setup. Short version:

1. `npm install`
2. Copy `.env.example` → `.env` and set `DATABASE_URL` (Neon) and `AUTH_SECRET`.
3. `npx prisma migrate dev && npm run db:seed` (with `AZAMPAY_MOCK=true` for local payments)
4. `npm run dev` → http://localhost:3333/en ; admin at `/en/admin` (credentials from `ADMIN_EMAIL`/`ADMIN_PASSWORD`).
5. Simulate a payment callback in dev: `npm run simulate:payment -- <externalId> success`.
