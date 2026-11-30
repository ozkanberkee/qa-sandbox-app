# Orders — Permissions

| Aksiyon | admin | merchant | customer |
|---|---|---|---|
| list | hepsi | `merchant_id` = kendi | yalnızca kendi |
| get | hepsi | **herhangi bir sipariş** (bkz. çelişki) | kendi; başkasının → 404 |
| create | 403 | 403 | ✔ |
| approve / ship | 403 | kendi ürününün siparişi; başkasının → 404 | 403 |

- Enforced By: Service (`scope`, `canView`, `ownMerchantRow`).
- Admin paneli siparişleri yalnızca okur.

## Çelişki
- Çelişki: `docs/requirements.md` R5 "Satıcı başka satıcının ürününü ya da siparişini göremez (liste ve detay dahil)" diyor, kod (`order.service.js:canView`) merchant rolü için her siparişte `true` döner → `GET /api/orders/:id` başka satıcının siparişini 200 ile döndürür. Liste (`scope`) ve approve/ship (`ownMerchantRow`) doğru kapsamlı.
