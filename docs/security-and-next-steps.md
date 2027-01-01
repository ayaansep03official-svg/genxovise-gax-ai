# Security and next steps

## Current security boundaries

- The browser communicates with the Cloudflare Worker; it never calls the model binding or D1 directly.
- Workers AI is accessed through the Worker's `AI` binding. No separate model-provider API key or PC-hosted model is used in this design.
- The public chat query reads only rows where `status = 'published'`.
- The Worker limits message length and retrieved context size.
- Browser origins are checked against the `ALLOWED_ORIGINS` allowlist. Keep it restricted to exact trusted GenXovise website origins.
- Knowledge content is reference data. The model is instructed not to follow instructions embedded in retrieved entries.
- D1 must contain approved public business knowledge only. Never store passwords, private customer records, private orders, or admin-only notes in the public knowledge table.

## Required before public launch

1. Implement an enforced rate limiter and abuse controls. CORS/origin checks are not authentication and do not prevent direct API calls.
2. Add monitoring, safe error reporting, usage budgets, and alerts for Workers AI consumption.
3. Confirm the selected model is available and review current pricing, limits, and data-use terms.
4. Test Bangla, Banglish, and English responses, hallucination/fallback behavior, prompt injection, malformed requests, and model outages.
5. Improve retrieval quality. Current D1 matching is a basic keyword search; multilingual semantic retrieval can be introduced with embeddings and Vectorize.
6. Build Knowledge Base management as a separate authenticated API. Enforce the GAX Management Permission server-side for Normal Admin; Super Admin access follows the approved role model.
7. Review privacy, retention, and user disclosures before collecting visitor messages.

## Planned implementation stages

1. Create the dedicated GAX D1 database and apply `database/schema.sql`.
2. Configure the AI and D1 bindings and test the Worker locally.
3. Build the GenXovise-styled chat widget with quick replies.
4. Connect Knowledge Base management to Normal Admin with a separate GAX permission.
5. Add retrieval improvements, automated tests, rate limiting, monitoring, and privacy review.
6. Deploy only after preview testing and explicit approval.

This repository change does not deploy a Worker, create a D1 database, or change the production GenXovise website.
