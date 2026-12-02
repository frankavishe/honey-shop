# Data Model: Honey Store v1

See `prisma/schema.prisma` (source of truth).

| Entity | Key fields | Notes |
|---|---|---|
| User | id, email (unique), name, phone, locale, role `CUSTOMER\|ADMIN` | Auth.js adapter tables: Account, Session, VerificationToken |
| Address | userId, fullName, phone, region, district, street | one default per user |
| Category | slug, nameEn, nameSw, sortOrder | |
| Product | slug, categoryId, nameEn/Sw, descriptionEn/Sw, origin, images String[], featured, isActive | |
| ProductVariant | productId, label (250g), sku unique, priceTzs Int, stock Int | |
| Order | number unique (ASL-YYMMDD-XXXX), userId?, email, phone, fullName, region, district, street, notes, locale, status, subtotalTzs, shippingTzs, totalTzs, paidAt, shippedAt | |
| OrderItem | orderId, variantId?, productName, variantLabel, unitPriceTzs, quantity | snapshot |
| Payment | orderId, externalId unique, provider (MNO), msisdn, amountTzs, status `INITIATED\|SUCCESS\|FAILED`, transactionId, raw Json | |
| ShippingZone | name, regions String[], feeTzs, isDefault | |
| Post | slug, titleEn/Sw, excerptEn/Sw, bodyEn/Sw (markdown), coverImage, publishedAt? | |
| Enquiry | type `CONTACT\|WHOLESALE`, name, email, phone, company, message, handled | |

## Order state machine

`PENDING → PAID → PROCESSING → SHIPPED → DELIVERED`; `PENDING|PAID|PROCESSING → CANCELLED`.
Only the payment callback moves `PENDING → PAID`.
