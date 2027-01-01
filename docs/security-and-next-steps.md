# Security and next steps

## Security boundaries

- The browser talks only to the Cloudflare Worker, never directly to the Python engine or Ollama.
- Keep `GAX_ENGINE_TOKEN` in Worker secrets and `GAX_INTERNAL_API_TOKEN` in the Python runtime environment. They must be identical, long, random, and never committed.
- Keep the Python service private or behind authenticated network access. A shared token is a starter control, not a substitute for a private network, TLS, rotation, and monitoring.
- D1 must contain only approved public business knowledge. Do not place customer records, passwords, private orders, or admin-only notes in this table.
- Add origin allowlisting, rate limiting, abuse controls, request logging without sensitive content, and usage limits before public launch.
- Admin editing must be a separate authenticated API with server-side role and permission checks. Do not expose draft entries through the public chat endpoint.

## Next implementation stages

1. Create a dedicated Cloudflare D1 database and apply `database/schema.sql`.
2. Run the Python API locally with Ollama and a compatible model.
3. Add proper retrieval, multilingual tests, refusal/fallback tests, and prompt-injection tests.
4. Build the GAX chat widget and quick replies.
5. Integrate Knowledge Base management into Normal Admin with a separate GAX permission; Super Admin access follows the approved role model.
6. Add production hosting, network security, rate limiting, monitoring, and privacy review before enabling clients.

This repository currently contains starter code only; no service has been deployed and no live database has been connected.
