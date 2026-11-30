# Products — Validation

Kaynak: `src/domain/validate.js` + `limits.js`. Tüm hatalı alanlar birlikte döner (`[{field, rule}]`, sıra: title, sku, price, stock). Kural sırası alan içinde: required → type → min/minLength → max/maxLength → pattern.
"required" = `undefined`, `null` ya da `""`. PATCH'te alan verilmemişse (`undefined`) atlanır, `null` → `required`.

## title
- Type: string · Constraints: trim'li uzunluk ≥3, ham uzunluk ≤100 · Applies To: create (zorunlu), PATCH (opsiyonel)
- Edge: sayı → `type`; `"ab"` / `"  ab  "` / `"   "` → `minLength`; `"abc"` geçer; 100 karakter geçer; 101 → `maxLength`; 99 karakter + baş/son boşluk ile >100 ham → `maxLength` (trim'li hali sığsa bile). Create trim'leyip saklar, PATCH ham saklar.

## sku
- Type: string · Constraints: trim'li uzunluk ≥3, ham ≤32, `^[A-Z0-9-]+$`, satıcı içinde benzersiz (409) · Applies To: create
- Edge: küçük harf / boşluk / `_` → `pattern`; `"AB"` → `minLength`; 32 geçer; 33 → `maxLength`; PATCH'te gönderilirse yok sayılır.

## price
- Type: number (JSON sayı) · Constraints: `v < 0.01` → `min`; `v >= 100000` → `max` · Applies To: create (zorunlu), PATCH (opsiyonel)
- Edge: `"10"` (string) → `type`; `0`, negatif, `0.001` → `min`; `0.01` geçer; `99999.99` geçer; **`100000` → `max`** (doğrulandı); ondalık hane sayısı sınırsız (API yuvarlamaz).
- Çelişki: `docs/requirements.md` "0,01–100.000 TL (her iki sınır dahil)" ve `limits.js` yorumu "her iki sınır dahil" diyor, kod (`validate.js:price`) `>=` ile 100000'i reddediyor.

## stock
- Type: integer · Constraints: 0 ≤ v ≤ 10000 (dahil) · Applies To: create (zorunlu), PATCH (opsiyonel)
- Edge: `1.5` / `"5"` → `type`; `-1` → `min`; `0` geçer; `10000` geçer; `10001` → `max`.

## reason
- Type: string · Constraints: trim'li uzunluk ≥10, ham ≤500 · Applies To: `POST /api/products/:id/reject` (panel yolu doğrulamaz → `rules.md#r2-red-gerekçesi`)
- Edge: eksik/`""` → `required`; sayı → `type`; 9 anlamlı karakter + boşluklar → `minLength`; 10 geçer; 500 geçer; 501 ham → `maxLength`. Trim'lenip saklanır.
