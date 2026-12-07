// Mock shipping address update for the NovaMart lab. Nothing is stored;
// the new address is just echoed back. Never use for real traffic.

const REQUIRED = ['account_number', 'order_id', 'new_address'];

export default function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'method_not_allowed' });
  }

  const body = req.body ?? {};
  const missing = REQUIRED.filter(
    (field) => body[field] === undefined || body[field] === null || String(body[field]).trim() === ''
  );
  if (missing.length > 0) {
    return res.status(400).json({ error: 'missing_fields', missing });
  }

  return res.status(200).json({
    success: true,
    order_id: String(body.order_id).trim(),
    new_address: String(body.new_address).trim(),
    updated_at: new Date().toISOString(),
  });
}
