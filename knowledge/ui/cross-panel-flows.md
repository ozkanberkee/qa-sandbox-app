# Cross-Panel Flows

## Ürün moderasyonu
- Trigger: Satıcı SPA → "Kaydet" (draft) → "Onaya gönder" → durum "Onayda".
- Admin → Ürün Moderasyonu: satır `data-status=pending`, "Onayda"; "Onayla" ya da "Reddet"+gerekçe.
- Satıcı SPA (yeniden yükleme/sekme değişimi sonrası): "Onaylı" ya da "Reddedildi" + `[data-testid=reject-reason]` gerekçe metni.
- Reddedilen → "Düzenle" → "Taslak", gerekçe kaybolur → tekrar gönderilebilir.
- Arada çalışan job: yok (senkron).
- Not: panelden boş gerekçeyle red mümkün → satıcıda gerekçe satırı görünmez (boş string falsy). Çelişki #3.

## Satıcı doğrulama
- Trigger: seller2 (doğrulanmamış) SPA'da "Onaya gönder" → toast hata "Doğrulanmamış satıcı ürün gönderemez".
- Admin → Satıcılar: "Doğrula" → flash "Satıcı doğrulandı".
- Satıcı SPA: aynı buton artık başarılı → "Onayda". Job yok.

## Sipariş ve stok
- Trigger: müşteri (API) `POST /api/orders` → `created`.
- Satıcı SPA → Siparişler: "Yeni" → "Onayla" → "Onaylı". Admin → Siparişler: aynı sipariş "Onaylandı".
- Job: `npm run worker -- --once` → `OrderApproved` → ürün stoğu `-quantity`.
- Satıcı SPA → Ürünlerim: `[data-testid=product-stock]` yeni değer; admin listesi "Stok" kolonu aynı.
- Satıcı "Kargoya ver" → "Kargoda" (admin: "Kargoda"). Ship worker'ı beklemez.
- Stok yetersizliğinde iptal akışı kodda yok → çelişki #4 (`domains/orders/rules.md#r4-stok-düşümü`).
- Onay olayı işlenmeden kargolanan siparişte stok hiç düşmez → çelişki #9 (`domains/orders/events.md#çelişkiler`).

## Müşteri iptali ve stok iadesi
- Trigger: müşteri (API) `POST /api/orders/:id/cancel` — `created` ya da `approved` sipariş.
- Satıcı SPA → Siparişler: satır "İptal" + `[data-testid=cancel-reason]` "Müşteri iptal etti", aksiyon yok. Admin → Siparişler: "İptal" + İptal sebebi "Müşteri iptal etti".
- Job: `npm run worker -- --once` → `OrderCancelled` → stoğu düşülmüş siparişte ürün stoğu `+quantity`.
- Satıcı SPA → Ürünlerim: `[data-testid=product-stock]` iade edilmiş değer; admin listesi "Stok" kolonu aynı.
- `shipped` sipariş iptal edilemez (409); paneller değişmez.

## Sipariş notu
- Trigger: müşteri (API) `POST /api/orders` + `note`.
- Satıcı SPA → Siparişler: satırda `[data-testid=order-note]` "Not: <not>". Admin → Siparişler: not görünmez.
- Job: yok (senkron).
