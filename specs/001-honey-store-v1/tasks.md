# Tasks: Honey Store v1

**Input**: Design documents from `specs/001-honey-store-v1/`
**Tests**: Unit tests required by constitution VI for money, cart, phone, validators, AzamPay client and callback.

## Phase 1: Setup

- [x] T001 Scaffold Next.js (TS, Tailwind, App Router, src dir) and install deps in package.json
- [x] T002 [P] Configure Vitest (vitest.config.ts) and Playwright (playwright.config.ts)
- [x] T003 [P] Create .env.example, README.md, .gitignore

## Phase 2: Foundational

- [x] T004 Prisma schema in prisma/schema.prisma and client singleton src/lib/db.ts
- [x] T005 [P] next-intl routing src/i18n/*, src/middleware.ts, messages/en.json, messages/sw.json
- [x] T006 [P] Money/phone/localized helpers src/lib/money.ts, phone.ts, localized.ts + tests
- [x] T007 Auth.js config src/auth.ts, route handler, guards src/lib/guards.ts
- [x] T008 Site layout: header (nav, language switcher, cart), footer src/components/site/*
- [x] T009 Seed data prisma/seed.ts (categories, products, zones, admin, posts)

## Phase 3: US1 Browse (P1) 🎯 MVP

- [x] T010 [US1] Home page src/app/[locale]/page.tsx
- [x] T011 [US1] Shop listing with category filter src/app/[locale]/shop/page.tsx
- [x] T012 [US1] Product page with variant picker + JSON-LD src/app/[locale]/shop/[slug]/page.tsx

## Phase 4: US2 Cart & AzamPay checkout (P1)

- [x] T013 [US2] Cart store src/lib/cart.ts + cart page + tests
- [x] T014 [US2] Checkout validators src/lib/validators.ts + tests
- [x] T015 [US2] Order pricing/creation src/lib/orders.ts (server-authoritative)
- [x] T016 [US2] AzamPay client src/lib/azampay.ts + tests (mocked fetch)
- [x] T017 [US2] Callback processing src/lib/payments.ts + route + idempotency tests
- [x] T018 [US2] Checkout page + server action + status page with polling

## Phase 5: US3 Admin (P1)

- [x] T019 [US3] Admin layout + dashboard metrics
- [x] T020 [US3] Product CRUD with variants and image upload
- [x] T021 [US3] Orders list/detail with status transitions
- [x] T022 [US3] Shipping zones and enquiries pages

## Phase 6: US4 Accounts (P2)

- [x] T023 [US4] Sign-in page (email link + admin credentials)
- [x] T024 [US4] Account orders, profile & saved address; guest-order linking by email

## Phase 7: US5 Emails (P2)

- [x] T025 [US5] Bilingual email templates + Resend sender src/lib/email.ts (no-op log when unconfigured)

## Phase 8: US6 Blog (P3)

- [x] T026 [US6] Blog list/article pages + admin post editor

## Phase 9: US7 Company pages & SEO (P3)

- [x] T027 [US7] About, wholesale, contact (enquiry form), FAQ pages
- [x] T028 [US7] Metadata, hreflang, sitemap.ts, robots.ts

## Phase 10: Polish

- [x] T029 Lint, typecheck, unit tests, production build
- [x] T030 Vercel deployment notes (vercel.json not needed; build script runs migrations)

## Phase 11: Converge (gaps found against spec)

- [x] T031 [US2] Cart store unit tests tests/unit/cart.test.ts (constitution VI, T013)
- [x] T032 [US7] Localized default share image src/app/[locale]/opengraph-image.tsx (FR-017)
- [x] T033 E2E smoke: product → cart → checkout, cart persistence, language switch tests/e2e/shop.spec.ts (SC-001; needs seeded DB)

## Dependencies

Setup → Foundational → US1 → US2 → US3; US4–US7 depend on Foundational only.
