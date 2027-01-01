# GenXovise GAX AI

GAX (GenXovise AI eXpert) is the planned bilingual customer-support assistant for GenXovise Web Studio.

## Foundation status

This branch contains an initial Cloudflare-native foundation. It is not deployed and is not production-ready.

- Cloudflare Worker handles the public chat API.
- Cloudflare Workers AI runs the language model through the Worker `AI` binding.
- Cloudflare D1 stores approved, published GenXovise knowledge.
- The Worker retrieves matching published knowledge and supplies it to the model.
- No local Python service, Ollama installation, or separate model-hosting server is required.

## Architecture

```text
GenXovise website chat widget
          |
          v
Cloudflare Worker (/api/chat)
     |              |
     v              v
Cloudflare D1    Workers AI
(published KB)   (hosted model)
```

The selected starting model is `@cf/google/gemma-4-26b-a4b-it`. The model is configurable with `GAX_MODEL` in `backend/wrangler.toml`. Model availability, pricing, and limits can change; check the current Cloudflare model catalogue before production use.

## Project layout

- `backend/worker.js`: chat API, D1 retrieval, prompt boundaries, and Workers AI inference.
- `backend/wrangler.toml`: Worker, AI binding, D1 binding, and environment configuration.
- `database/schema.sql`: D1 knowledge-base schema.
- `frontend/chat-widget/`: reserved for the website chat widget.
- `docs/`: security, setup, and next-step notes.

## Requirements

- A Cloudflare account with Workers AI enabled.
- Node.js and npm.
- Wrangler CLI (used through `npx wrangler`).
- A dedicated GAX D1 database.

## Setup

1. Open a terminal in the repository and enter the Worker directory:
   `cd backend`
2. Create a D1 database for GAX:
   `npx wrangler d1 create genxovise-gax-db`
3. Copy the returned database name and ID into this directory's `wrangler.toml`.
4. Authenticate Wrangler:
   `npx wrangler login`
5. Apply the schema to the local development database:
   `npx wrangler d1 execute genxovise-gax-db --local --file=../database/schema.sql`
6. Set `ALLOWED_ORIGINS` in `wrangler.toml` to the exact GenXovise website origin(s). Do not use a wildcard for the production chat API.
7. Start the Worker locally:
   `npx wrangler dev`

Workers AI inference runs on Cloudflare infrastructure even during local development, so local testing still uses your Cloudflare account and may consume paid or free Workers AI allocation. Review current usage and pricing before repeated testing.

## API

- `GET /health` — basic Worker health check.
- `POST /api/chat` — accepts JSON: `{"message":"..." }`; returns JSON: `{"answer":"..." }`.

The chat endpoint accepts messages up to 2,000 characters. Browser requests are restricted by the `ALLOWED_ORIGINS` allowlist.

## Important limitations before launch

- No service or D1 database has been deployed or connected by this repository change.
- D1 retrieval is currently simple keyword matching, not semantic search. Vectorize/embeddings and stronger multilingual retrieval can be added later.
- Add an enforced rate limiter, abuse controls, monitoring, usage budgets, and privacy review before public launch.
- Add admin authentication and server-side permission checks before building Knowledge Base management. Public chat must only retrieve published entries.
- Validate model output and test Bangla, Banglish, English, prompt-injection attempts, empty knowledge results, and model failures.
- Configure the real website origins and D1 database ID before testing the browser integration.
- Never commit credentials, API tokens, customer private data, or local environment files.

## License

No license has been selected yet. All rights remain with the repository owner unless a license is added.
