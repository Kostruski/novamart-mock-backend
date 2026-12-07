// Mock order lookup for the NovaMart lab. Deterministic, no auth, no state.
// Never use for real traffic.

const ORDERS = {
  '12345': {
    order_id: '12345',
    status: 'shipped',
    items: [{ name: 'Nova Headphones X1', quantity: 1 }],
    customer_name: 'Jordan Rivera',
    account_number: '10000001',
    tracking_number: 'NM1234567890',
    estimated_delivery: '2026-12-10',
  },
  '67890': {
    order_id: '67890',
    status: 'processing',
    items: [{ name: 'Nova Smart Speaker Mini', quantity: 2 }],
    customer_name: 'Jordan Rivera',
    account_number: '10000001',
    tracking_number: null,
    estimated_delivery: '2026-12-14',
  },
};

export default function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'method_not_allowed' });
  }

  const orderId = req.body?.order_id;
  if (orderId === undefined || orderId === null || String(orderId).trim() === '') {
    return res.status(400).json({ error: 'order_id is required' });
  }

  const id = String(orderId).trim();
  const order = ORDERS[id];
  if (!order) {
    return res.status(200).json({ status: 'not_found', order_id: id });
  }
  return res.status(200).json(order);
}
