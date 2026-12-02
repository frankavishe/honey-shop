# Implementation Plan: Honey Store v1

**Branch**: `001-honey-store-v1` | **Date**: 2026-12-02 | **Spec**: [spec.md](./spec.md)

## Summary

One Next.js App Router application (deployed on Vercel) serving the bilingual storefront, company
site, customer accounts, admin dashboard, blog and AzamPay payment callback. Data in Neon Postgres via
Prisma; auth via Auth.js (email magic link through Resend; dev-only credentials fallback for local
admin login); images on Vercel Blob; emails via Resend.

## Technical Context

**Language/Version**: TypeScript 5 (strict), Node.js 20+
**Primary Dependencies**: Next.js 15, React 19, Tailwind CSS 4, next-intl, Prisma 6, Auth.js v5 (`next-auth@beta`) + `@auth/prisma-adapter`, Zod, Zustand, Resend, `@vercel/blob`
**Storage**: PostgreSQL (Neon via Vercel Marketplace)
**Testing**: Vitest (unit), Playwright (e2e smoke)
**Target Platform**: Vercel (Node.js runtime for DB routes; middleware on Edge without DB access)
**Project Type**: Web application (single full-stack project)
**Performance Goals**: LCP < 2.5s on 4G; product/blog pages statically rendered with on-demand revalidation
**Constraints**: Integer TZS; all UI strings in en+sw; AzamPay callback must be public and idempotent
**Scale/Scope**: ~50 products, < 1k orders/month, 1–5 admins

## Constitution Check

| Principle | How the plan complies |
|---|---|
| I. Money Integrity | `Int` columns for all amounts; `formatTZS` only in UI; `OrderItem` snapshots |
| II. Bilingual First | next-intl `[locale]` routing; `*En/*Sw` fields; emails per locale; `localized()` fallback helper |
| III. Server-Authoritative | `createOrder` server action re-prices from DB with Zod input; `requireAdmin()` in every admin action |
| IV. Verified Payment | Callback checks secret token + `externalId` + amount; transaction with status guard for idempotency |
| V. Mobile-First | Tailwind mobile-first, `next/image`, RSC by default |
| VI. Tested Paths | Vitest for money, cart, phone, validators, azampay client, callback processing |
| VII. Simplicity | Single app, server actions instead of a REST layer; no CMS |

Result: PASS, no violations.

## Project Structure

### Documentation (this feature)

```text
specs/001-honey-store-v1/
├── spec.md  plan.md  research.md  data-model.md  quickstart.md  tasks.md
├── contracts/azampay.md
└── checklists/requirements.md
```

### Source Code (repository root)

```text
prisma/schema.prisma, prisma/seed.ts
messages/en.json, messages/sw.json
src/
├── middleware.ts                      # next-intl locale routing
├── i18n/routing.ts, request.ts, navigation.ts
├── auth.ts, auth.config.ts
├── lib/ db.ts money.ts phone.ts cart.ts localized.ts azampay.ts payments.ts orders.ts email.ts site.ts validators.ts guards.ts
├── emails/ templates.ts             # bilingual HTML email builders
├── components/ site/ shop/ admin/ ui/
└── app/
    ├── api/auth/[...nextauth]/route.ts
    ├── api/payments/azampay/callback/route.ts
    ├── api/orders/[id]/status/route.ts
    ├── sitemap.ts robots.ts
    └── [locale]/
        ├── layout.tsx page.tsx (home)
        ├── shop/ shop/[slug]/ cart/ checkout/ checkout/status/[orderId]/
        ├── about/ wholesale/ contact/ faq/ blog/ blog/[slug]/
        ├── account/ (orders, profile) signin/
        └── admin/ (dashboard, products, orders, posts, shipping, enquiries)
tests/unit/*.test.ts, tests/e2e/*.spec.ts
```

**Structure Decision**: Single Next.js project; domain logic in `src/lib` as plain functions so it is unit-testable without the framework.

## Complexity Tracking

None.
