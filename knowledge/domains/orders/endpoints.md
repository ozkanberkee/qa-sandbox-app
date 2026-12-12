# Orders — Endpoints

Authentication: bkz. `api/authentication.md`. Permission: `permissions.md`. Hatalar: `api/errors.md`.

## GET /api/orders
- Input: `?status`, `?hasNote`, `?minTotal`, `?page`, `?pageSize` → `system/conventions.md#liste-sayfalama`; `hasNote`: `rules.md#nota-göre-filtre`; `minTotal`: `rules.md#tutara-göre-filtre`.
- Output: `{items: Order[], page, pageSize, total}`, kapsam rol bazlı.

## GET /api/orders/:id
- Output: Order. Görünmeyen → 404 "Sipariş bulunamadı". Bkz. `permissions.md#çelişki`.

## POST /api/orders
- Input: `{productId, quantity, note?}` (`validation.md`).
- Sıra: rol≠customer 403 → validation 422 → ürün yok ya da `approved` değil → 409 RULE_VIOLATION `PRODUCT_NOT_AVAILABLE` "Ürün satışta değil" (yok olan ürün de 404 değil 409) → `quantity > stock` → 409 RULE_VIOLATION `INSUFFICIENT_STOCK` "Stok yetersiz" → 201 Order `created`.
- Business Rules: `rules.md#r3-sipariş-anında-stok`, `rules.md#not-kırpma`. Stok rezerve edilmez/düşmez.

## POST /api/orders/:id/approve
- Sıra: rol≠merchant 403 (admin dahil) → yok ya da başka satıcının → 404 → durum≠created 409 ILLEGAL_TRANSITION → 200 `approved`.
- Produces Events: `OrderApproved` (aynı transaction). Stok burada kontrol edilmez.

## POST /api/orders/:id/ship
- Sıra: 403 → 404 → durum≠approved 409 → 200 `shipped`. Olay yok.

## POST /api/orders/:id/cancel
- Input: gövde yok. `:id` → `system/conventions.md`.
- Sıra: rol≠customer 403 (admin, merchant) → sipariş yok 404 "Sipariş bulunamadı" → başka müşterinin 404 (aynı mesaj) → geçiş tablosunda `<durum> -> cancelled` yok (`shipped`, `cancelled`) → 409 ILLEGAL_TRANSITION `[{from, to: "cancelled"}]` → 200 Order `cancelled`, `cancelReason: "CUSTOMER_REQUEST"`.
- Produces Events: `OrderCancelled` (durum değişikliğiyle aynı transaction). Stok burada değişmez; iade worker'da (`rules.md#iptal-stok-iadesi`).
- Tekrar iptal (`cancelled -> cancelled`) → 409.
