# Feature Specification: Honey Store v1 — Official Online Store & Company Website

**Feature Branch**: `001-honey-store-v1`
**Created**: 2026-12-02
**Status**: Draft
**Input**: "Official online store and company website for selling honey, full stack, deployed on Vercel. Payments via AzamPay, prices in TZS, English and Kiswahili, with admin dashboard, customer accounts, blog/stories and order emails."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Browse and discover honey (Priority: P1)

A visitor lands on the website (in English or Kiswahili), learns about the company, browses honey products by category, and views a product page with photos, origin, description, available sizes and prices in TZS.

**Why this priority**: Without a catalog there is nothing to sell; it is also the brand's public face.

**Independent Test**: Seed products, open `/en` and `/sw`, navigate to the shop, filter by category, open a product, switch language — content and prices display correctly.

**Acceptance Scenarios**:

1. **Given** active products exist, **When** a visitor opens the shop, **Then** they see product cards with name, image and "from" price in TZS.
2. **Given** a product has 250g/500g/1kg sizes, **When** the visitor selects a size, **Then** the price and stock availability update.
3. **Given** the visitor is on a Kiswahili page, **When** they view a product, **Then** name, description and all UI text are in Kiswahili.
4. **Given** a product is out of stock, **When** viewed, **Then** it is marked "Sold out" and cannot be added to the cart.

---

### User Story 2 - Cart and checkout with mobile money (Priority: P1)

A shopper adds items to a cart, enters contact and delivery details (region), chooses a mobile-money network, enters their phone number and confirms. They receive a payment prompt on their phone (USSD push), approve it, and see the order confirmed.

**Why this priority**: This is how the business earns money.

**Independent Test**: Add items, check out with an AzamPay sandbox number; simulate the provider callback; order shows as paid and stock is reduced.

**Acceptance Scenarios**:

1. **Given** items in the cart, **When** the shopper checks out, **Then** totals (subtotal + delivery fee for their region) are recalculated from current store prices.
2. **Given** valid details, **When** they confirm payment, **Then** an order is created as "awaiting payment" and a payment prompt is sent to their phone.
3. **Given** the provider confirms success, **When** the shopper is on the status page, **Then** it shows "Payment received" within seconds and the cart is emptied.
4. **Given** the provider reports failure or the shopper does not approve within the time limit, **Then** the status page shows a clear message and lets them retry payment.
5. **Given** the same success notification arrives twice, **Then** stock is reduced and emails sent only once.

---

### User Story 3 - Admin manages products and orders (Priority: P1)

A store administrator signs in to a protected dashboard, sees key figures (sales, pending orders, low stock), creates and edits products (bilingual text, images, sizes, prices, stock), and moves orders through statuses (processing → shipped → delivered, or cancelled).

**Why this priority**: Staff must be able to run the store without a developer.

**Independent Test**: Sign in as admin, create a product with two sizes and an image, verify it appears in the shop; mark a paid order as shipped and confirm the customer email is triggered.

**Acceptance Scenarios**:

1. **Given** a non-admin user, **When** they visit the dashboard, **Then** access is denied.
2. **Given** an admin, **When** they save a product with English and Kiswahili text, **Then** it appears in both language versions of the shop.
3. **Given** a paid order, **When** the admin marks it shipped, **Then** the customer receives a "shipped" email in their language.

---

### User Story 4 - Customer accounts (Priority: P2)

A customer signs in with an email link (no password), sees their order history and status, and saves their delivery details and preferred language. Orders placed as a guest with the same email appear in their history.

**Independent Test**: Place a guest order, sign in with that email, see the order in the account.

**Acceptance Scenarios**:

1. **Given** a signed-in customer, **When** they open "My orders", **Then** they see all their orders with status and totals.
2. **Given** a saved address, **When** they check out, **Then** their details are pre-filled.

---

### User Story 5 - Order emails (Priority: P2)

Customers receive emails (in the language they shopped in) for order confirmation on payment and for shipment. Admins receive a notification of new paid orders.

**Independent Test**: Complete a sandbox payment and confirm confirmation email is dispatched to customer and admin.

---

### User Story 6 - Blog / stories (Priority: P3)

Admins publish bilingual stories (beekeeping, recipes, health tips). Visitors read them in a blog listing and article pages.

**Independent Test**: Publish a post in the dashboard; it appears at `/en/blog` and `/sw/blog`.

---

### User Story 7 - Company website pages & discoverability (Priority: P3)

The site presents the brand: home, about/our story, "from hive to jar" process, wholesale enquiries, contact (with WhatsApp), FAQ. Pages are search-engine friendly (titles, descriptions, share images, sitemap, both languages linked).

**Independent Test**: Submit the wholesale/contact form and see it in the admin; validate sitemap and metadata.

### Edge Cases

- Stock runs out between adding to cart and payment confirmation → order still recorded; admin sees a stock warning (stock may go to zero, never negative; oversell is flagged).
- Price changed after item was added to cart → checkout shows the current price before payment.
- Phone entered as `07XX…`, `+2557XX…` or `2557XX…` → normalized to `2557XXXXXXXX`; invalid numbers rejected.
- Callback with an unknown reference or mismatched amount → rejected and logged, order unchanged.
- Payment provider unavailable → shopper sees an error and can retry; order stays "awaiting payment".
- Unpaid orders older than 24h → treated as abandoned (shown as such to admin).
- Missing Kiswahili text for a product → fall back to English rather than show empty content.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The site MUST be available in English and Kiswahili with a visible language switcher; every page exists in both.
- **FR-002**: All prices MUST be shown in Tanzanian Shillings without decimals.
- **FR-003**: Visitors MUST be able to browse products by category and view product details with size variants, price and availability.
- **FR-004**: Shoppers MUST be able to add, update and remove cart items; the cart persists across page reloads on the same device.
- **FR-005**: Checkout MUST collect name, phone, email, region, district/area, street/landmark, and mobile-money network, and work without an account (guest checkout).
- **FR-006**: The system MUST recalculate prices, delivery fee (by region) and stock from store data before creating an order.
- **FR-007**: The system MUST request payment through AzamPay mobile-money checkout and mark orders paid only after a verified provider confirmation matching reference and amount.
- **FR-008**: Payment confirmations MUST be processed idempotently.
- **FR-009**: Shoppers MUST see live payment status after confirming and be able to retry a failed payment.
- **FR-010**: Customers MUST be able to sign in via email link and view their orders, saved address and language preference.
- **FR-011**: Only administrators MUST access the dashboard; every admin action is authorized server-side.
- **FR-012**: Admins MUST manage products (bilingual text, images, category, variants with price, stock, SKU, active flag), orders (status transitions), blog posts, delivery fees by region, and view contact/wholesale enquiries.
- **FR-013**: The dashboard MUST show sales today and this month, count of paid-but-unshipped orders, and low-stock variants.
- **FR-014**: The system MUST send order confirmation and shipping emails in the order's language, and notify the admin of new paid orders.
- **FR-015**: Admins MUST be able to publish bilingual blog posts with a cover image.
- **FR-016**: The site MUST provide company pages (home, about, process, wholesale, contact, FAQ) and a contact/wholesale enquiry form.
- **FR-017**: Pages MUST include search metadata, language alternates, share images, product structured data, sitemap and robots file.

### Key Entities

- **User**: customer or admin; email, name, phone, preferred language, role.
- **Address**: saved delivery details for a user (region, district, street, phone).
- **Category**: grouping of products (e.g. raw honey, comb honey, beeswax & by-products).
- **Product**: bilingual name/description, origin region, images, active flag; has Variants.
- **Variant**: size label, price (TZS), stock, SKU.
- **Order**: number, contact details, delivery snapshot, language, status, subtotal, delivery fee, total; has Order Items and Payments.
- **Order Item**: snapshot of product name, size, unit price and quantity.
- **Payment**: provider reference, network, phone, amount, status, provider transaction id, raw notification.
- **Shipping Zone**: set of regions with a delivery fee.
- **Post**: bilingual title/excerpt/body, cover image, publish date.
- **Enquiry**: contact or wholesale message (name, email/phone, message, type).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A first-time mobile shopper can go from product page to payment prompt in under 2 minutes.
- **SC-002**: 100% of successful provider confirmations result in a paid order within 10 seconds of receipt; 0 duplicate stock decrements in tests.
- **SC-003**: 100% of customer-facing text is available in both languages at launch.
- **SC-004**: An admin can create a new product with two sizes and an image in under 3 minutes without developer help.
- **SC-005**: Pages load usable content in under 3 seconds on a mid-range phone on 3G.
- **SC-006**: All site pages appear in the sitemap with both language versions.

## Assumptions

- Brand name defaults to "Asali" (configurable); the business operates in Tanzania and ships within Tanzania only in v1.
- Mobile money via AzamPay is the only payment method in v1; bank checkout and card payments are later.
- Delivery fees are flat per region zone (e.g. Dar es Salaam, nearby regions, upcountry); no courier integration.
- No VAT calculation in v1 (prices are VAT-inclusive).
- Admin accounts are created by seeding/promoting a user; there is a single admin role.
- Reviews/ratings, discounts/coupons and inventory reservations are out of scope for v1.
