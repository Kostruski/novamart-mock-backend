// Mock identity check for the NovaMart lab. Deterministic, no auth, no state.
// Never use for real traffic.

const ACCOUNTS = {
  '10000001': { postcode: '94107', customer_name: 'Jordan Rivera' },
  '10000002': { postcode: '10001', customer_name: 'Sam Patel' },
};

export default function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'method_not_allowed' });
  }

  const accountNumber = String(req.body?.account_number ?? '').trim();
  const postcode = String(req.body?.postcode ?? '').trim();
  const account = ACCOUNTS[accountNumber];

  // A failed check is still HTTP 200 on purpose, so the agent workflow
  // branches on the `success` field rather than on the status code.
  if (!account || account.postcode !== postcode) {
    return res.status(200).json({ success: false });
  }
  return res.status(200).json({
    success: true,
    customer_name: account.customer_name,
    account_number: accountNumber,
  });
}
