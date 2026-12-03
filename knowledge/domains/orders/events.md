# Orders — Events

## OrderApproved
- **Publisher**: `OrderService.approve` (status=approved ile aynı transaction, outbox'a yazılır).
- **Consumers**: `handlers.OrderApproved` (`src/events/handlers.js`), `scripts/worker.js` üzerinden.
- **Payload Summary**: `{orderId, productId, quantity}`.
- **Consumer davranışı**: sipariş yoksa ya da işlem anında `approved` değilse (iptal edilmiş **ya da kargoya verilmiş**) no-op; aksi halde `products.stock -= quantity`, `updated_at` güncellenir, `orders.stock_deducted = 1`. Stok kontrolü yok → `rules.md#r4-stok-düşümü`.
- **Teslim**: her olay bir kez işlenir; hata olursa `error` yazılır, retry yok (`infrastructure/messaging.md`).

## OrderCancelled
- **Publisher**: `OrderService.cancel` (status=cancelled ile aynı transaction, outbox'a yazılır).
- **Consumers**: `handlers.OrderCancelled` (`src/events/handlers.js`), `scripts/worker.js` üzerinden.
- **Payload Summary**: `{orderId, productId, quantity}`.
- **Consumer davranışı**: sipariş yoksa ya da `stock_deducted = 0` ise no-op; aksi halde `products.stock += quantity`, `updated_at` güncellenir, `orders.stock_deducted = 0`. Kural: `rules.md#iptal-stok-iadesi`.
- **Sıra**: olaylar outbox `id` sırasıyla işlenir. Onay ve iptal olayı birlikte bekliyorsa önce `OrderApproved` çalışır ve sipariş `cancelled` olduğu için no-op kalır, sonra `OrderCancelled` `stock_deducted = 0` gördüğü için no-op kalır → stok değişmez (koddan).
- **Teslim**: `OrderApproved` ile aynı.

```
OrderService publishes -> OrderApproved
OrderService publishes -> OrderCancelled
OrderApproved consumed_by -> OrderApprovedHandler
OrderCancelled consumed_by -> OrderCancelledHandler
OrderApprovedHandler writes -> Product.stock, Order.stock_deducted
OrderCancelledHandler writes -> Product.stock, Order.stock_deducted
```

## Çelişkiler
- Çelişki: `docs/requirements.md` R4 "OrderApproved işlenince stok adet kadar düşer" diyor ve kargolama için bir istisna tanımlamıyor, kod (`handlers.js:OrderApproved`) sipariş işlem anında `approved` değilse no-op → onay olayı işlenmeden kargoya verilen siparişin stoğu **hiç düşmez** (`ship` olay durumuna bakmaz, `workflows.md#sipariş-karşılama`). Canlıda doğrulandı (qa-sandbox-hub O22, 2026-12-04).
