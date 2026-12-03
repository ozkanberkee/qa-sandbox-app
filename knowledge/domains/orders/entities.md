# Orders — Entities

## Order (`orders`)
- **Purpose**: tek ürün, tek kalemli müşteri siparişi.
- **Fields**: `id`, `customer_id` (users.id), `product_id`, `merchant_id` (üründen kopyalanır), `quantity`, `total` (REAL), `status` (varsayılan `created`), `cancel_reason` (`CUSTOMER_REQUEST` | `INSUFFICIENT_STOCK` | NULL), `stock_deducted` (INTEGER 0/1, varsayılan 0; iç alan), `note` (TEXT, NULL olabilir), `created_at`, `updated_at`.
- **DTO**: `{id, customerId, productId, merchantId, quantity, total, status, cancelReason, note, createdAt, updatedAt}`. `stock_deducted` DTO'da yok.
- **Relationships**: `Order belongs_to -> User(customer)`; `Order belongs_to -> Product`; `Order belongs_to -> Merchant` (denormalize, kapsam filtresi için).
- **Business Constraints**: `total = round(price × quantity × 100) / 100` sipariş anındaki fiyatla, sonradan değişmez. `stock_deducted = 1` ⇔ bu siparişin stoğu düşülmüş ve henüz iade edilmemiş (`rules.md#iptal-stok-iadesi`). Kurallar `rules.md`, durumlar `states.md`.
- **Persistence**: SQLite; silme ucu yok, iptal durum değişikliğidir. Eski veritabanlarına kolonlar açılışta eklenir (`infrastructure/databases.md#migrate`). Index yalnızca PK.
