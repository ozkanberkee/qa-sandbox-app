# Orders — Validation

Kaynak: `src/domain/validate.js:orderCreate`. Hatalar birlikte döner (sıra: productId, quantity, note). "required" = `undefined`, `null`, `""`.

## productId
- Type: integer (JSON sayı) · Constraints: 1 ≤ v ≤ `Number.MAX_SAFE_INTEGER` · Applies To: `POST /api/orders`
- Edge: verilmemiş / `null` / `""` → `required`; `"1"` (string) / `1.5` → `type`; `0`, negatif → `min`; `2^53` (9007199254740992) → `max` (doğrulandı); var olmayan id → doğrulamayı geçer, sonra 409 `PRODUCT_NOT_AVAILABLE` (doğrulandı).

## quantity
- Type: integer · Constraints: 1 ≤ v ≤ 10 (dahil) · Applies To: `POST /api/orders`
- Edge: verilmemiş / `null` / `""` → `required`; `"2"` / `1.5` → `type`; `0`, negatif → `min`; `1` geçer; `10` geçer (doğrulandı); `11` → `max`. Stok ön kontrolü doğrulamadan sonra (`rules.md#r3-sipariş-anında-stok`).

## note
- Type: string, isteğe bağlı · Constraints: kırpılmış uzunluk ≤ 200 (`limits.orderNote.max`, `>` ile karşılaştırılır → 200 dahil) · Applies To: `POST /api/orders`
- Edge (koddan; hub QA-102 senaryolarıyla denendi): verilmemiş / `null` → geçer, `null` saklanır; `""` ve yalnızca boşluk → geçer, `null` saklanır; sayı / boolean / nesne / dizi → `type`; 200 karakter geçer; 201 → `maxLength` (422 VALIDATION_FAILED, `field: note`); baş/son boşluklu 200 karakter (ör. 2+200+2) → geçer, kırpılmış 200 karakter saklanır. `required` kuralı yok.
- Saklama: `rules.md#not-kırpma`.
