const { getDb } = require('../db');

/** Olay tipi → işleyici. Her işleyici kendi transaction'ı içinde çalışır. */
const handlers = {
  /** Sipariş onaylandı: stok sipariş adedi kadar düşer. */
  OrderApproved({ orderId, productId, quantity }) {
    const db = getDb();
    const order = db.prepare('SELECT status FROM orders WHERE id = ?').get(orderId);
    if (!order || order.status !== 'approved') return; // iptal edilmiş / bilinmeyen sipariş: no-op
    db.prepare("UPDATE products SET stock = stock - ?, updated_at = datetime('now') WHERE id = ?").run(quantity, productId);
    db.prepare('UPDATE orders SET stock_deducted = 1 WHERE id = ?').run(orderId);
  },

  /** Sipariş iptal edildi: stok düşülmüşse iade edilir. */
  OrderCancelled({ orderId, productId, quantity }) {
    const db = getDb();
    const order = db.prepare('SELECT stock_deducted FROM orders WHERE id = ?').get(orderId);
    if (!order || !order.stock_deducted) return;
    db.prepare("UPDATE products SET stock = stock + ?, updated_at = datetime('now') WHERE id = ?").run(quantity, productId);
    db.prepare('UPDATE orders SET stock_deducted = 0 WHERE id = ?').run(orderId);
  },
};

module.exports = handlers;
