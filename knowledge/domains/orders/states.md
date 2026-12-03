# Orders — States

## Order.status
- **States**: `created` → `approved` → `shipped`; `cancelled`
- **Transitions** (`src/domain/states.js` ORDER_TRANSITIONS):
  - `created -> approved` (ürünün satıcısı; OrderApproved yayınlar)
  - `approved -> shipped` (ürünün satıcısı)
  - `created -> cancelled` (siparişin müşterisi; `CUSTOMER_REQUEST`, OrderCancelled yayınlar)
  - `approved -> cancelled` (siparişin müşterisi; `CUSTOMER_REQUEST`, OrderCancelled yayınlar. Doküman R4 bu geçişi stok yetersizliğinde sistem için de tanımlar; o yol kodda yok, bkz. Çelişkiler)
- **Illegal Transitions** (API'den denenebilenler): `created -> shipped`, `shipped -> approved`, `shipped -> cancelled`, `cancelled -> approved`, `cancelled -> shipped`
- **Guards**: approve/ship: actor.role = merchant ve `order.merchant_id = actor.merchantId`. cancel: actor.role = customer ve `order.customer_id = actor.id`.
- Beklenen hata: 409 ILLEGAL_TRANSITION `[{from, to}]`.
- Etiketler panel başına: `ui/admin/index.md#etiketler`, `ui/merchant/index.md#etiketler`.

## Notlar
- Aynı duruma geçiş de yasak: `approved` siparişi tekrar onaylamak, `shipped` siparişi tekrar kargolamak, `cancelled` siparişi tekrar iptal etmek → 409.
- `shipped` ve `cancelled` terminal. `cancelled`'a ulaşan tek kod yolu müşteri iptali; `cancel_reason` bu yolda `CUSTOMER_REQUEST`, `INSUFFICIENT_STOCK` hiç yazılmaz.
- Silme ucu yok.

## Çelişkiler
- Çelişki: `docs/requirements.md` R4 "stok yetmiyorsa sipariş `cancelled` olur" diyor, kod (`handlers.js:OrderApproved`) stok yetersizliğinde siparişi iptal etmiyor; `approved -> cancelled` geçişini yalnızca müşteri iptali (`order.service.js:cancel`) kullanıyor. Bkz. `rules.md#r4-stok-düşümü`.
