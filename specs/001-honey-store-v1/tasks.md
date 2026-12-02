# Tasks: Honey Store v1

**Input**: Design documents from `specs/001-honey-store-v1/`
**Tests**: Unit tests required by constitution VI for money, cart, phone, validators, AzamPay client and callback.

## Phase 1: Setup

- [ ] T001 Scaffold Next.js (TS, Tailwind, App Router, src dir) and install deps in package.json
- [ ] T002 [P] Configure Vitest (vitest.config.ts) and Playwright (playwright.config.ts)
- [ ] T003 [P] Create .env.example, README.md, .gitignore

## Phase 2: Foundational

- [ ] T004 Prisma schema in prisma/schema.prisma and client singleton src/lib/db.ts
- [ ] T005 [P] next-intl routing src/i18n/*, src/middleware.ts, messages/en.json, messages/sw.json
- [ ] T006 [P] Money/phone/localized helpers src/lib/money.ts, phone.ts, localized.ts + tests
- [ ] T007 Auth.js config src/auth.ts, route handler, guards src/lib/guards.ts
- [ ] T008 Site layout: header (nav, language switcher, cart), footer src/components/site/*
- [ ] T009 Seed data prisma/seed.ts (categories, products, zones, admin, posts)

## Phase 3: US1 Browse (P1) 🎯 MVP

- [ ] T010 [US1] Home page src/app/[locale]/page.tsx
- [ ] T011 [US1] Shop listing with category filter src/app/[locale]/shop/page.tsx
- [ ] T012 [US1] Product page with variant picker + JSON-LD src/app/[locale]/shop/[slug]/page.tsx

## Phase 4: US2 Cart & AzamPay checkout (P1)

- [ ] T013 [US2] Cart store src/lib/cart.ts + cart page + tests
- [ ] T014 [US2] Checkout validators src/lib/validators.ts + tests
- [ ] T015 [US2] Order pricing/creation src/lib/orders.ts (server-authoritative)
- [ ] T016 [US2] AzamPay client src/lib/azampay.ts + tests (mocked fetch)
- [ ] T017 [US2] Callback processing src/lib/payments.ts + route + idempotency tests
- [ ] T018 [US2] Checkout page + server action + status page with polling

## Phase 5: US3 Admin (P1)

- [ ] T019 [US3] Admin layout + dashboard metrics
- [ ] T020 [US3] Product CRUD with variants and image upload
- [ ] T021 [US3] Orders list/detail with status transitions
- [ ] T022 [US3] Shipping zones and enquiries pages

## Phase 6: US4 Accounts (P2)

- [ ] T023 [US4] Sign-in page (email link + admin credentials)
- [ ] T024 [US4] Account orders, profile & saved address; guest-order linking by email

## Phase 7: US5 Emails (P2)

- [ ] T025 [US5] Bilingual email templates + Resend sender src/lib/email.ts (no-op log when unconfigured)

## Phase 8: US6 Blog (P3)

- [ ] T026 [US6] Blog list/article pages + admin post editor

## Phase 9: US7 Company pages & SEO (P3)

- [ ] T027 [US7] About, wholesale, contact (enquiry form), FAQ pages
- [ ] T028 [US7] Metadata, hreflang, sitemap.ts, robots.ts

## Phase 10: Polish

- [ ] T029 Lint, typecheck, unit tests, production build
- [ ] T030 Vercel deployment notes (vercel.json not needed; build script runs migrations)

## Dependencies

Setup → Foundational → US1 → US2 → US3; US4–US7 depend on Foundational only.
