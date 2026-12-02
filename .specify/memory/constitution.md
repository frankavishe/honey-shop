<!--
Sync Impact Report
- Version change: template → 1.0.0
- Added principles: I. Money Integrity (TZS), II. Bilingual First, III. Server-Authoritative Commerce,
  IV. Verified Payment State, V. Mobile-First & Accessible, VI. Tested Critical Paths, VII. Simplicity
- Added sections: Technology & Deployment Constraints, Development Workflow
- Templates requiring updates: none (templates read the constitution at runtime) ✅
- Follow-up TODOs: none
-->

# Asali Honey Store Constitution

## Core Principles

### I. Money Integrity (TZS)
All monetary values are stored and computed as **integer Tanzanian Shillings (TZS)** — never floats,
never decimal fractions. Prices are formatted only at the presentation edge. Order line items snapshot
the price and name at purchase time so historical orders never change when the catalog does.

### II. Bilingual First (English + Kiswahili)
Every customer-facing string MUST exist in both `messages/en.json` and `messages/sw.json`. Every
customer-facing content field (product names/descriptions, blog posts, emails) has an English and a
Kiswahili variant. A feature is not done until it reads correctly in both languages. Routes are
locale-prefixed (`/en`, `/sw`) with `hreflang` alternates.

### III. Server-Authoritative Commerce
The client cart is a convenience only. Prices, stock, shipping fees and totals are recomputed and
validated on the server from the database (with schema validation) before an order is created.
Every admin mutation re-checks the caller's role on the server, regardless of UI or middleware guards.

### IV. Verified Payment State (NON-NEGOTIABLE)
An order becomes `PAID` only through a verified payment-provider callback (AzamPay) whose reference
and amount match the stored payment record. Callback handling is idempotent: repeated or late
callbacks never double-decrement stock or re-send emails. Raw callback payloads are retained for audit.
Secrets never reach the browser.

### V. Mobile-First & Accessible
Most customers shop on mobile phones over variable networks. Pages are designed mobile-first,
server-rendered, image-optimized, and meet WCAG 2.1 AA (contrast, keyboard navigation, labels).

### VI. Tested Critical Paths
Money formatting, cart/total calculation, input validation, the payment client and the callback
handler MUST have automated tests. Checkout and admin product management are covered by end-to-end
smoke tests before release.

### VII. Simplicity
Use the platform (Next.js App Router, Server Components, Server Actions) before adding libraries.
No microservices, no premature abstractions; one deployable app on Vercel.

## Technology & Deployment Constraints

- Next.js (App Router, TypeScript strict), Tailwind CSS, Prisma ORM on PostgreSQL (Neon), Auth.js,
  next-intl, Zod, Resend for email, Vercel Blob for uploaded images.
- Payments: AzamPay mobile-money checkout (M-Pesa, Mixx by Yas/Tigo, Airtel Money, HaloPesa, AzamPesa).
  Sandbox in development/preview, production credentials only in the Production environment.
- Deployed on Vercel; configuration exclusively via environment variables documented in `.env.example`.
- Personal data (phone, email, addresses) is used only for fulfilment and account features.

## Development Workflow

- Spec-driven: each feature flows `/speckit-specify` → `/speckit-clarify` (optional) → `/speckit-plan`
  → `/speckit-tasks` → `/speckit-implement`, with artifacts in `specs/NNN-feature/`.
- Quality gates before merge: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.
- Database changes go through Prisma migrations; never edit production data by hand.

## Governance

This constitution supersedes other practices. Plans MUST include a Constitution Check; any violation
needs a written justification in the plan's Complexity Tracking. Amendments require updating this file
with a version bump (semantic versioning) and a Sync Impact Report.

**Version**: 1.0.0 | **Ratified**: 2026-12-02 | **Last Amended**: 2026-12-02
