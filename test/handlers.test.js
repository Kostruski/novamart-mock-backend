import { test } from 'node:test';
import assert from 'node:assert/strict';

import lookupOrder from '../api/lookup_order.js';
import verifyIdentity from '../api/verify_identity.js';
import updateShippingAddress from '../api/update_shipping_address.js';

// Small stand-in for Vercel's req/res so we can call handlers directly.
function call(handler, body, method = 'POST') {
  const res = {
    statusCode: 200,
    headers: {},
    body: undefined,
    status(code) { this.statusCode = code; return this; },
    setHeader(name, value) { this.headers[name] = value; },
    json(data) { this.body = data; return this; },
  };
  handler({ method, body }, res);
  return res;
}

test('lookup_order returns a shipped order', () => {
  const res = call(lookupOrder, { order_id: '12345' });
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.status, 'shipped');
  assert.equal(res.body.items[0].name, 'Nova Headphones X1');
});

test('lookup_order returns a processing order', () => {
  const res = call(lookupOrder, { order_id: '67890' });
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.status, 'processing');
  assert.deepEqual(res.body.items, [{ name: 'Nova Smart Speaker Mini', quantity: 2 }]);
});

test('lookup_order returns not_found with HTTP 200 for unknown orders', () => {
  const res = call(lookupOrder, { order_id: '999' });
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { status: 'not_found', order_id: '999' });
});

test('lookup_order returns 400 when order_id is missing', () => {
  const res = call(lookupOrder, {});
  assert.equal(res.statusCode, 400);
});

test('verify_identity succeeds for Jordan Rivera', () => {
  const res = call(verifyIdentity, { account_number: '10000001', postcode: '94107' });
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { success: true, customer_name: 'Jordan Rivera', account_number: '10000001' });
});

test('verify_identity succeeds for Sam Patel', () => {
  const res = call(verifyIdentity, { account_number: '10000002', postcode: '10001' });
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.customer_name, 'Sam Patel');
});

test('verify_identity fails with HTTP 200 on wrong postcode or unknown account', () => {
  for (const body of [
    { account_number: '10000001', postcode: '00000' },
    { account_number: '99999999', postcode: '94107' },
    {},
  ]) {
    const res = call(verifyIdentity, body);
    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, { success: false });
  }
});

test('update_shipping_address echoes the new address', () => {
  const res = call(updateShippingAddress, {
    account_number: '10000001',
    order_id: '67890',
    new_address: '1 Main St',
  });
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.order_id, '67890');
  assert.equal(res.body.new_address, '1 Main St');
  assert.ok(!Number.isNaN(Date.parse(res.body.updated_at)));
});

test('update_shipping_address returns 400 when fields are missing', () => {
  const res = call(updateShippingAddress, { order_id: '1' });
  assert.equal(res.statusCode, 400);
  assert.deepEqual(res.body.missing, ['account_number', 'new_address']);
});

test('all endpoints reject non-POST methods with 405', () => {
  for (const handler of [lookupOrder, verifyIdentity, updateShippingAddress]) {
    const res = call(handler, undefined, 'GET');
    assert.equal(res.statusCode, 405);
    assert.equal(res.headers.Allow, 'POST');
  }
});
