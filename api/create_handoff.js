// Mock human handoff for the NovaMart lab. Nothing is stored; the handoff
// is just formatted and echoed back so it can be shown in a demo.
// Never use for real traffic.

const REQUIRED = ['reason', 'conversation_id'];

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

  const reason = String(body.reason).trim();
  const conversationId = String(body.conversation_id).trim();
  const customerName = String(body.customer_name ?? '').trim() || 'unknown';
  const accountNumber = String(body.account_number ?? '').trim();
  const summary = String(body.summary ?? '').trim() || 'none';

  // The same conversation always gets the same ticket id, so the mock stays deterministic.
  const ticketId = `HO-${conversationId.slice(-6).toUpperCase()}`;
  const createdAt = new Date().toISOString();
  // Staff only need the last digits to find the account, so the full number is never echoed.
  const account = accountNumber ? `account ending ${accountNumber.slice(-3)}` : 'not verified';

  const message = [
    `NovaMart handoff ${ticketId}`,
    `Reason: ${reason}`,
    `Customer: ${customerName} (${account})`,
    `Summary: ${summary}`,
    `Conversation: ${conversationId}`,
    `Created: ${createdAt}`,
  ].join('\n');

  return res.status(200).json({
    success: true,
    ticket_id: ticketId,
    created_at: createdAt,
    message,
  });
}
