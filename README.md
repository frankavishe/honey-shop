# Asali Honey Store

Bilingual (English / Kiswahili) online honey shop for Tanzania: storefront, mobile-money checkout via AzamPay, customer accounts, blog, company pages and an admin dashboard. It is a single Next.js app deployed on Vercel.

**Stack:** Next.js (App Router), React 19, Tailwind CSS 4, next-intl, Prisma + PostgreSQL (Neon), Auth.js v5, Zod, Zustand, Resend, Vercel Blob, AzamPay.

The design docs are in [`specs/001-honey-store-v1/`](specs/001-honey-store-v1/) (spec, plan, data model, AzamPay contract, tasks).

## Local setup

Requirements: Node.js 20.12+ and a PostgreSQL database (a Neon branch, local Postgres or Docker).

```bash
npm install
cp .env.example .env              # then edit the values (see below)
npx prisma migrate dev            # creates the tables
npm run db:seed                   # demo catalogue, shipping zones, posts and the admin user
npm run dev                       # http://localhost:3333/en
```

To get a database quickly with Docker:

```bash
docker run -d --name honey-pg -e POSTGRES_PASSWORD=dev -e POSTGRES_DB=honey -p 5432:5432 postgres:17-alpine
# DATABASE_URL=DIRECT_URL="postgresql://postgres:dev@localhost:5432/honey"
```

### Environment variables

| Variable | Needed for | Notes |
|---|---|---|
| `DATABASE_URL`, `DIRECT_URL` | everything | Neon: pooled URL and direct URL. Locally both can be the same. |
| `AUTH_SECRET` | sign-in | Generate with `npx auth secret`. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | admin login | The seed creates or updates this admin user (password sign-in). |
| `NEXT_PUBLIC_SITE_URL` | emails, sitemap, AzamPay callback | e.g. `https://asali.co.tz` |
| `RESEND_API_KEY`, `EMAIL_FROM`, `ADMIN_NOTIFY_EMAIL` | emails and magic-link sign-in | If the key is empty, emails are logged to the console and magic links are disabled. |
| `AZAMPAY_*` | payments | Sandbox values for preview, live values for production. |
| `AZAMPAY_CALLBACK_SECRET` | payment callback | A random string. It must match `?token=` in the callback URL. |
| `AZAMPAY_MOCK` | local dev | `true` skips real AzamPay calls; use the simulate script below. |
| `BLOB_READ_WRITE_TOKEN` | admin image uploads | If empty, admins paste image URLs (Vercel Blob or Unsplash) instead. |

## Admin

Sign in at `/en/signin` (open "Sign in with password") with `ADMIN_EMAIL` / `ADMIN_PASSWORD`. The dashboard is at `/en/admin`:

- **Dashboard**: revenue (today in East Africa Time, 7 days, 30 days), orders by status, low stock and open enquiries.
- **Orders**: filter and search. Status changes follow `src/lib/order-status.ts`. *Pending → Paid* happens only through a verified payment callback. Marking an order *Shipped* emails the customer.
- **Products**: bilingual fields, sizes with integer TZS prices and stock, and images.
- **Blog posts**: bilingual Markdown with a preview, and draft or published state.
- **Shipping**: zones with regions and a fee. Each region belongs to one zone, and the default zone covers any region not listed.
- **Enquiries**: contact and wholesale messages, which can be marked handled.

Every admin page checks `requireAdminPage()`, and every admin server action checks `requireAdmin()` (`src/lib/guards.ts`).

## Testing payments locally

With `AZAMPAY_MOCK=true`, checkout creates the order and payment without calling AzamPay, and the server log prints the reference. Simulate the callback (it uses the same code path as the real route):

```bash
npm run simulate:payment -- <externalId | orderNumber | orderId> success   # or: fail
```

Replaying a callback has no effect: it is ignored and stock is not decremented twice.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` / `build` / `start` | Next.js |
| `npm run lint` / `typecheck` | ESLint / `tsc --noEmit` |
| `npm test` | Vitest unit tests (money, phone, pricing, validators, AzamPay client, callback logic, translations) |
| `npm run test:e2e` | Playwright smoke tests (needs a seeded DB). Starts `next dev` on port 3100. If a dev server for this project is already running, use `E2E_BASE_URL=http://localhost:<port> npm run test:e2e`, because Next allows only one `next dev` per project folder. |
| `npm run db:migrate` / `db:seed` / `db:studio` | Prisma |

## Deploying to Vercel

1. Import the repo into Vercel. Add **Neon** (Marketplace) for `DATABASE_URL` and **Blob** for `BLOB_READ_WRITE_TOKEN`. Neon does not create `DIRECT_URL`. Add it yourself for every environment, using the value of `DATABASE_URL_UNPOOLED`. Without it, `prisma migrate deploy` fails with `P1012`.
2. Set the remaining environment variables for Production and Preview. Preview uses the AzamPay sandbox and `AZAMPAY_MOCK=false`.
3. Set the **Build Command** to `npm run vercel-build`, which runs `prisma migrate deploy && next build`. You don't need a `vercel.json`.
4. After the first deploy, seed once against the production database: `DATABASE_URL=... npm run db:seed`. Then change the admin password by setting a new `ADMIN_PASSWORD` and seeding again.
5. In the AzamPay merchant portal, register the callback URL:
   `https://<your-domain>/api/payments/azampay/callback?token=<AZAMPAY_CALLBACK_SECRET>`
6. Verify a domain in Resend and set `EMAIL_FROM` to an address on it.

Schema changes: edit `prisma/schema.prisma`, run `npm run db:migrate -- --name <change>`, and commit the new folder in `prisma/migrations/`.
