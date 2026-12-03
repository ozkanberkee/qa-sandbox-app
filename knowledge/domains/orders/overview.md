# Orders — Overview

- **Purpose**: Müşteri siparişi ve satıcı karşılaması.
- **Responsibilities**: sipariş oluşturma (stok ön kontrolü, isteğe bağlı not), satıcı onayı (olay yayını), kargolama, müşteri iptali (olay yayını, stok iadesi), rol bazlı görünürlük.
- **Not Responsible For**: ödeme (yok), sipariş silme (yok), stok düşümünün/iadesinin senkron yapılması (asenkron, worker).
- **Dependencies**: `orders depends_on -> products` (status, price, stock), `orders depends_on -> outbox`.
- **Owned Entities**: Order (`entities.md`).
- **Owned Endpoints**: `/api/orders*` (`endpoints.md`); admin `/admin/orders` salt okunur (`ui/admin/merchants-orders.md`).
- **Published Events**: `OrderApproved`, `OrderCancelled` (`events.md`). **Consumed Events**: aynı ikisi (worker işleyicileri bu domain'de: `src/events/handlers.js`).
- **External Integrations**: yok.

```
ApiRoutes calls -> OrderService.{list,get,create,approve,ship,cancel}
OrderService reads -> products
OrderService writes -> orders
OrderService publishes -> OrderApproved
OrderService publishes -> OrderCancelled
Worker calls -> OrderApprovedHandler
Worker calls -> OrderCancelledHandler
OrderApprovedHandler writes -> products.stock, orders.stock_deducted
OrderCancelledHandler writes -> products.stock, orders.stock_deducted
```
