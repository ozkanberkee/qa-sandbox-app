# Orders — States

## Order.status
- **States**: `created` → `approved` → `shipped`; `cancelled`
- **Transitions** (`src/domain/states.js` ORDER_TRANSITIONS):
  - `created -> approved` (ürünün satıcısı; OrderApproved yayınlar)
  - `approved -> shipped` (ürünün satıcısı)
  - `approved -> cancelled` (tabloda var, yorum: "yalnızca sistem (stok yetersiz)") — **hiçbir kod yolu kullanmıyor**
- **Illegal Transitions**: diğer hepsi; `shipped` ve `cancelled` terminal. Approve/ship ikinci kez → 409.
- **Guards**: actor.role = merchant ve `order.merchant_id = actor.merchantId`.
- `cancelled` durumuna ulaşmanın yolu yok → `cancel_reason` hep NULL. Bkz. `rules.md#r4-stok-düşümü`.
- Etiketler panel başına: `ui/admin/index.md#etiketler`, `ui/merchant/index.md#etiketler`.
