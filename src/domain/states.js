// İzin verilen durum geçişleri. Burada olmayan her geçiş yasaktır.
const PRODUCT_TRANSITIONS = {
  draft: ['pending'],
  pending: ['approved', 'rejected'],
  rejected: ['draft'],
  approved: [],
};

const ORDER_TRANSITIONS = {
  created: ['approved', 'cancelled'], // cancelled: müşteri iptali
  approved: ['shipped', 'cancelled'], // cancelled: müşteri iptali ya da sistem (stok yetersiz)
  shipped: [],
  cancelled: [],
};

const canTransition = (table, from, to) => (table[from] || []).includes(to);

module.exports = { PRODUCT_TRANSITIONS, ORDER_TRANSITIONS, canTransition };
