# Orders — Workflows

## Sipariş karşılama
- **Trigger**: müşteri `POST /api/orders`.
- **Flow**:
  1. Create → `created` (R3 ön kontrolü, stok değişmez).
  2. Satıcı approve (SPA "Onayla") → `approved` + outbox `OrderApproved`.
  3. Worker (`npm run worker [-- --once]`) → işleyici → `products.stock -= quantity`.
  4. Satıcı ship (SPA "Kargoya ver") → `shipped`.
- **External Calls**: yok.
- **Database Changes**: `orders` insert/status; `outbox` insert + `processed_at`; `products.stock`.
- **Events**: `OrderApproved` (`events.md`).
- **Failure Conditions**: 403 rol; 404 görünmez/başkasının; 409 PRODUCT_NOT_AVAILABLE / INSUFFICIENT_STOCK / ILLEGAL_TRANSITION; 422 validation. Worker'da stok yetersizliği hata üretmez (`rules.md#r4-stok-düşümü`).
- **Zamanlama**: 2. ve 3. adım arasında stok eski değerdedir; worker çalışmadan ship yapılabilir (ship stok/olay durumuna bakmaz) ve o zaman stok hiç düşmez (`events.md#çelişkiler`).

## Müşteri iptali
- **Trigger**: müşteri `POST /api/orders/:id/cancel` (yalnız API; müşteri arayüzü yok).
- **Flow**:
  1. Cancel → `created` ya da `approved` siparişte `cancelled`, `cancel_reason = CUSTOMER_REQUEST` + outbox `OrderCancelled` (tek transaction).
  2. Worker (`npm run worker -- --once`) → `OrderCancelled` işleyicisi → stok düşülmüşse `products.stock += quantity` (`rules.md#iptal-stok-iadesi`).
- **External Calls**: yok.
- **Database Changes**: `orders.status`, `cancel_reason`, `updated_at`; `outbox` insert + `processed_at`; `products.stock`, `orders.stock_deducted` (worker).
- **Events**: `OrderCancelled` (`events.md`).
- **Failure Conditions**: 403 rol (admin, merchant); 404 yok ya da başka müşterinin; 409 ILLEGAL_TRANSITION (`shipped`, `cancelled`).
- **Zamanlama**: `created` siparişte stok hiç düşmediği için iade yok. `approved` sipariş, onay olayı işlenmeden iptal edilirse iki olay da no-op kalır (`events.md#ordercancelled`).
