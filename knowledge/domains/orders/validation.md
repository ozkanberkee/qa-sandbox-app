# Orders — Validation

Kaynak: `src/domain/validate.js:orderCreate`. Hatalar birlikte döner (sıra: productId, quantity).

## productId
- Type: integer (JSON sayı) · Constraints: ≥1 · Applies To: `POST /api/orders`
- Edge: eksik/`null`/`""` → `required`; `"1"` (string) / `1.5` → `type`; `0`, negatif → `min`; var olmayan id → doğrulamayı geçer, sonra 409 `PRODUCT_NOT_AVAILABLE`.

## quantity
- Type: integer · Constraints: 1 ≤ v ≤ 10 (dahil) · Applies To: `POST /api/orders`
- Edge: eksik → `required`; `"2"` / `1.5` → `type`; `0`, negatif → `min`; `1` geçer; `10` geçer; `11` → `max`. Stok ön kontrolü doğrulamadan sonra (`rules.md#r3-sipariş-anında-stok`).
