# novamart-mock-backend

Deterministic mock webhook backend for the NovaMart ElevenAgents lab (Part 2, Appendix A).
Runs as Vercel serverless functions (one file in `api/` per endpoint), Node.js ES modules, no dependencies.

> These endpoints have no auth, no state and no rate limiting. Never use them for real traffic.

## Endpoints (all POST, JSON body)

| Endpoint | Body | Response |
| --- | --- | --- |
| `/api/lookup_order` | `{order_id}` | order object, or HTTP 200 `{status:"not_found", order_id}`; 400 if `order_id` missing |
| `/api/verify_identity` | `{account_number, postcode}` | HTTP 200 `{success:true, customer_name, account_number}` or HTTP 200 `{success:false}` |
| `/api/update_shipping_address` | `{account_number, order_id, new_address}` | `{success:true, order_id, new_address, updated_at}`; 400 if a field is missing |
| `/api/create_handoff` | `{reason, conversation_id, customer_name?, account_number?, summary?}` | `{success:true, ticket_id, created_at, message}`; 400 if `reason` or `conversation_id` is missing |

`create_handoff` returns the full handoff text in `message` so it can be shown in a demo. The account number appears as its last 3 digits only.

Failed verification is deliberately HTTP 200 with `success:false`, so the agent workflow must branch on `success` with an expression edge.

## Test data

| Account | Postcode | Customer |
| --- | --- | --- |
| 10000001 | 94107 | Jordan Rivera |
| 10000002 | 10001 | Sam Patel |

| Order | Status |
| --- | --- |
| 12345 | shipped (Nova Headphones X1) |
| 67890 | processing (Nova Smart Speaker Mini x2) |

## Demo page

`public/index.html` is a small fictional NovaMart storefront with the ElevenLabs widget embedded (agent `agent_8601m98ns5vbffpa0qa17ktc3e2g`). It is served at the deployment root, next to the API.

## Development

```bash
npm test
```

Pushes to `main` deploy to production on Vercel; pull requests get preview deployments.
