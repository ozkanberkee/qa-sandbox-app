# Identity — Roles / Permissions

Rol tabanlı; izin tablosu yok, kontroller kodda.

| Role | Purpose | Erişebildiği yüzey |
|---|---|---|
| admin | moderasyon, satıcı doğrulama, tüm verilere okuma | `/admin` paneli + `/api` |
| merchant | kendi ürünleri ve siparişleri | `/merchant` SPA + `/api` |
| customer | onaylı ürünleri görme, sipariş | yalnızca `/api` |

- Satıcı SPA'sına admin/müşteri token alabilir ama SPA reddeder ("Bu panel yalnızca satıcılar içindir"); API tarafında engel yok.
- Admin paneline yalnızca `role=admin` girebilir.
- Domain bazlı matris: `domains/merchants/endpoints.md`, `domains/products/permissions.md`, `domains/orders/permissions.md`.
