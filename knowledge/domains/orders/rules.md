# Orders — Rules

## r3-sipariş-anında-stok
- **Rule**: Sipariş anında `quantity ≤ product.stock` olmalı (eşitlik geçer); aksi 409 `INSUFFICIENT_STOCK`.
- **Applies To**: `POST /api/orders`. **Enforced By**: Service (`OrderService.create`).
- Not: stok rezerve edilmez → aynı stoğa karşı birden fazla sipariş oluşturulabilir.

## r4-stok-düşümü
- **Rule (doküman)**: OrderApproved işlenince stok adet kadar düşer; stok hiçbir zaman negatif olamaz; yetmiyorsa sipariş `cancelled`, `cancel_reason = INSUFFICIENT_STOCK`, stok değişmez.
- **Applies To**: `OrderApproved` işleyicisi (`src/events/handlers.js`), Order, Product.stock.
- **Enforced By (kod)**: Worker işleyicisi — yalnızca sipariş hâlâ `approved` ise `stock = stock - quantity` ve `stock_deducted = 1`; başka kontrol yok. DB'de CHECK yok.
- Çelişki: `docs/requirements.md` R4 "stok hiçbir zaman negatif olamaz … sipariş `cancelled` olur" diyor, kod (`handlers.js:OrderApproved`) stok kontrolü yapmadan düşüyor → stok **negatife** iner, sipariş `approved` kalır, `INSUFFICIENT_STOCK` iptali hiç üretilmez. Örnek akış: stok 3 → iki ayrı 2 adetlik sipariş (her biri R3'ü geçer) → ikisi de onaylanır → worker → stok −1. Canlıda doğrulandı (qa-sandbox-hub O21, 2026-12-04).
- Çelişki: `src/domain/states.js` `approved -> cancelled`'ı tanımlıyor; kod bu geçişi yalnızca müşteri iptalinde kullanıyor, stok yetersizliğinde hiç kullanmıyor (`states.md#çelişkiler`).

## iptal-stok-iadesi
- **Rule**: Müşteri iptalinde stok yalnızca daha önce düşülmüşse (`stock_deducted = 1`) ve bir kez iade edilir; iade sonrası `stock_deducted = 0`. Onay olayı henüz işlenmemiş siparişte iade yok (stok iki kez artmaz).
- **Applies To**: `POST /api/orders/:id/cancel`, `OrderCancelled` işleyicisi, Product.stock.
- **Enforced By**: Worker işleyicisi (`handlers.js:OrderCancelled`); işaret `handlers.js:OrderApproved` ve `db.js:migrate` backfill'i tarafından yazılır.
- Kaynak: `docs/requirements.md` "İptal (QA-101)". Kodla çelişmiyor (koddan; hub QA-101 A1/A2 ve C7 elle koşusuyla denendi).

## not-kırpma
- **Rule**: Sipariş notu baş/son boşluğu kırpılarak saklanır; kırpılınca boş kalan not `null` saklanır. Uzunluk sınırı kırpılmış metne uygulanır (`validation.md#note`).
- **Applies To**: `POST /api/orders`. **Enforced By**: Service (`OrderService.create`) + doğrulama (`validate.js:orderNote`).
- Kaynak: `docs/requirements.md` "Sipariş notu (QA-102)". Kodla çelişmiyor.

## nota-göre-filtre
- **Rule**: `GET /api/orders?hasNote=true` yalnızca notu olan (`note IS NOT NULL`), `hasNote=false` yalnızca notu olmayan (`note IS NULL`) siparişleri döndürür. Karşılaştırma birebir string: yalnızca `"true"` ve `"false"` filtreler; `TRUE`, `1`, boş, başka değer, parametresiz ya da tekrarlı parametre (`?hasNote=true&hasNote=false` → dizi) → filtre yok (koddan; `order.service.js:list`).
- Filtre görünürlük kapsamı (`permissions.md`) ve `status` ile `AND` ile birleşir; `total` filtrelenmiş sayıdır. Boş/yalnızca boşluk not `null` saklandığı için (`rules.md#not-kırpma`) `hasNote=false` kümesinde yer alır.
- **Applies To**: `GET /api/orders`. **Enforced By**: Service (`OrderService.list`). Admin paneli (`/admin/orders`) `hasNote` geçirmez.
- Kaynak: `docs/requirements.md` "Nota göre filtre (QA-103)". Kodla çelişmiyor (koddan; denenmedi).

## tutara-göre-filtre
- **Rule**: `GET /api/orders?minTotal=<tutar>` toplamı bu değere eşit ya da bu değerden büyük siparişleri döndürür (sınır dahil). Boş, sayı olmayan, tekrarlanan ya da verilmeyen parametre → filtre yok.
- Görünürlük kapsamı (`permissions.md`), `status` ve `hasNote` ile `AND` ile birleşir; `total` filtrelenmiş sayıdır.
- **Applies To**: `GET /api/orders`. **Enforced By**: Service (`OrderService.list`).
- Kaynak: `docs/requirements.md` "Tutara göre filtre (QA-902)" (dokümandan; denenmedi).

## toplam
- **Rule**: `total = round(price × quantity × 100) / 100`, sipariş anındaki fiyat. **Enforced By**: Service.

## görünürlük
- `permissions.md`.
