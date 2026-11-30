# qa-sandbox-app — Knowledge Index

Küçük pazaryeri: satıcı ürün ekler → admin onaylar → müşteri sipariş verir → satıcı onaylar/kargolar.
Kaynak gereksinim: `docs/requirements.md` (R1–R5). Bu KB kodla karşılaştırılarak yazıldı (2026-11-30, commit 27a7ee1).

## Domains
- identity — kullanıcı, rol, token, admin oturumu → `domains/identity/`
- merchants — satıcı kaydı ve doğrulama → `domains/merchants/`
- products — katalog, moderasyon state machine → `domains/products/`
- orders — sipariş, OrderApproved olayı, stok düşümü → `domains/orders/`

## System
- Mimari: `system/architecture.md` · Terimler: `system/glossary.md`
- Ortak konvansiyonlar (sayfalama, `:id` param, DTO): `system/conventions.md`
- Test profili + seed verisi: `system/test-profile.md`

## Infrastructure
- SQLite: `infrastructure/databases.md` · Outbox/işçi: `infrastructure/messaging.md`
- Yok: cache, dosya depolama, dış entegrasyon, API versiyonlama.

## API
- Kimlik doğrulama: `api/authentication.md` · Hata zarfı: `api/errors.md`

## UI (iki panel, farklı teknoloji)
- Admin (SSR, EJS+jQuery): `ui/admin/index.md`
- Satıcı (SPA, `/api` kullanır): `ui/merchant/index.md`
- Paneller arası akışlar: `ui/cross-panel-flows.md`

## Decisions
- `decisions/adr-0001-outbox-worker.md` · `decisions/adr-0002-two-panels.md` (koddan çıkarıldı, repo'da ADR yok)

## Açık çelişkiler
1. Fiyat üst sınırı 100.000 dahil mi → `domains/products/validation.md#price`
2. Onaya gönderme geçiş tablosunu atlıyor (approved/rejected → pending) → `domains/products/states.md#çelişkiler`
3. Panelden red gerekçesi doğrulanmıyor (R2) → `domains/products/rules.md#r2-red-gerekçesi`
4. Stok negatife düşebiliyor, INSUFFICIENT_STOCK iptali yok (R4) → `domains/orders/rules.md#r4-stok-düşümü`
5. Satıcı başka satıcının sipariş detayını görebiliyor (R5) → `domains/orders/permissions.md#çelişki`
6. Her hata zarf biçiminde değil (geçersiz JSON, ondalık sayfalama) → `api/errors.md#çelişkiler`
