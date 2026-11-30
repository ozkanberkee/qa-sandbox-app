# Products — Permissions

| Aksiyon | admin | merchant | customer |
|---|---|---|---|
| list | hepsi (+`merchantId` filtresi) | yalnızca kendi ürünleri | yalnızca `approved` |
| get | hepsi | kendi; başkasının → 404 | `approved`; diğer → 404 |
| create | 403 | ✔ (kendi adına) | 403 |
| update (PATCH) | 403 | kendi; başkasının → 404 | 403 |
| submit | 403 | kendi; başkasının → 404 | 403 |
| approve | ✔ | 403 | 403 |
| reject | ✔ | 403 | 403 |

- Enforced By: Service (`visibleRow`, `ownRow`, rol kontrolleri); API route'unda rol middleware'i yok.
- Müşteri `?status=draft` verirse filtre `approved` ile AND'lenir → boş liste.
- Merchant/customer `?merchantId` yok sayılır.
- Admin paneli bu matristeki admin sütununu kullanır (`ui/admin/products.md`).
