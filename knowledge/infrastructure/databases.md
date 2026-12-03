# Databases

## SQLite (better-sqlite3)
- Dosya: `DB_FILE` (varsayılan `data/sandbox.db`, git-ignore). WAL modu, `foreign_keys = ON`.
- Erişim: `src/db.js` `getDb()` — process başına singleton; şema her açılışta `CREATE TABLE IF NOT EXISTS` ile kurulur, ardından `migrate()` çalışır. Migration aracı yok.
- Senkron API; transaction: `db.transaction(fn)()`.
- Sunucu ve işçi aynı dosyayı paylaşır (iki ayrı process).

## Tablolar → sahip domain
```
merchants owned_by -> merchants domain
users owned_by -> identity domain
tokens owned_by -> identity domain
products owned_by -> products domain
orders owned_by -> orders domain
outbox owned_by -> infrastructure/messaging
```
- Şema detayı: ilgili `domains/<d>/entities.md`.
- DB constraint'leri: `merchants.email` UNIQUE, `users.email` UNIQUE, `users.role` CHECK (admin|merchant|customer), `products (merchant_id, sku)` UNIQUE, FK'ler. Fiyat/stok/durum için DB CHECK **yok** → sınırlar yalnızca servis katmanında.

## Seed / sıfırlama
- `npm run seed` (`scripts/seed.js`): tüm tabloları boşaltır + `sqlite_sequence` sıfırlar (id'ler 1'den başlar), sonra örnek veriyi yükler. Dosyayı silmez.
- `DB_FILE` yolu "prod" (büyük/küçük harf duyarsız) içeriyorsa exit 1.
- Veri listesi: `system/test-profile.md#seed-verisi`.

## migrate
- `src/db.js:migrate(conn)` her açılışta (sunucu ve işçi) çalışır; `PRAGMA table_info(orders)` ile eksik kolonları idempotent ekler. Sürüm tablosu yok.
- `orders.stock_deducted` yoksa: `ALTER TABLE … INTEGER NOT NULL DEFAULT 0` + **backfill**: `status = 'approved'` olan ve outbox'ta `OrderApproved` kaydı `processed_at` dolu, `error` NULL olan (`json_extract(payload, '$.orderId')` eşleşmesi) siparişler 1 yapılır. `shipped` siparişler işaretlenmez (iptal edilemezler); olayı bekleyen `approved` siparişleri sonraki işçi koşusu işaretler.
- `orders.note` yoksa: `ALTER TABLE … TEXT`.
- Backfill yalnızca kolon ilk eklendiğinde bir kez çalışır (koddan; geçiş akışı hub QA-101 C7 elle koşusuyla denendi).
