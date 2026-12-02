# Research: Honey Store v1

## AzamPay
- **Decision**: Use AzamPay MNO checkout (`POST /azampay/mno/checkout`) with bearer token from `POST /AppRegistration/GenerateToken`.
- **Rationale**: Native TZ mobile money coverage (M-Pesa, Mixx by Yas (Tigo), Airtel, HaloPesa, AzamPesa) via one API.
- **Callback**: AzamPay posts the result to the callback URL registered in the merchant portal. We register `https://<domain>/api/payments/azampay/callback?token=<AZAMPAY_CALLBACK_SECRET>` and additionally verify `utilityref`/`externalreference` and `amount` against our stored payment. Success when `transactionstatus` == `success`.
- **Alternatives**: Selcom, Pesapal, DPO — rejected: owner chose AzamPay.

## Auth
- **Decision**: Auth.js v5 with Prisma adapter, database sessions; Resend email provider (magic link). A Credentials provider (`ADMIN_EMAIL`/`ADMIN_PASSWORD` env) is enabled for admin bootstrap so the store works before email is configured. Credentials require JWT sessions, so session strategy = `jwt` with role in token.
- **Middleware**: next-intl only; authorization done in server layouts/actions (Edge middleware can't use Prisma).

## i18n
- **Decision**: next-intl with `localePrefix: 'always'`, locales `en`,`sw`, default `en`.

## Images
- **Decision**: Vercel Blob uploads from admin server action; fallback to URL input when no token in dev.

## Delivery fees
- **Decision**: `ShippingZone` rows with region arrays; default zone fee used when region not matched.
