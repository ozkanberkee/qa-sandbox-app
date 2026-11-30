# Products — States

## Product.status
- **States**: `draft` → `pending` → `approved` | `rejected`
- **Transitions** (`src/domain/states.js` PRODUCT_TRANSITIONS):
  - `draft -> pending` (satıcı submit; guard R1)
  - `pending -> approved` (admin)
  - `pending -> rejected` (admin; guard R2)
  - `rejected -> draft` (satıcı PATCH)
  - `draft -> draft` (satıcı PATCH; tabloda yok ama `update` izin veriyor — durum değişmiyor)
- **Illegal Transitions** (doküman): yukarıdakiler dışında hepsi; örn. `approved -> pending`, `rejected -> pending`, `approved -> draft`.
- **Guards**: submit → sahibi + `merchant.verified`; approve/reject → admin; PATCH → sahibi + durum ∈ {draft, rejected}.
- Etiketler panel başına: `ui/admin/index.md#etiketler`, `ui/merchant/index.md#etiketler`.

## Çelişkiler
- Çelişki: `docs/requirements.md` "onaylı ürün tekrar onaya gönderilemez, reddedilen ürün düzenlenmeden tekrar gönderilemez" diyor, kod (`product.service.js:submit`) geçiş tablosunu kullanmıyor, yalnızca `pending`'i engelliyor → `approved -> pending` ve `rejected -> pending` **başarılı** (200; doğrulandı). Rejected → pending'de `reject_reason` silinmez.
- Kod içi tutarsızlık: `approve`/`reject` `canTransition(PRODUCT_TRANSITIONS)` kullanıyor, `submit` kullanmıyor.
- UI etkisi: satıcı SPA'sı "Onaya gönder" butonunu yalnızca `draft`'ta gösteriyor; açık yalnızca API'den tetiklenir.
