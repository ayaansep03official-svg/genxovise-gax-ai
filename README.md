# GenXovise GAX AI

GAX (GenXovise AI eXpert) is the planned bilingual support assistant for the GenXovise Web Studio.

## Foundation status

This branch contains the initial, non-production foundation:
- Python FastAPI service for response generation.
- Ollama adapter for a locally run open-source model.
- Cloudflare Worker API example that reads published knowledge from D1 and forwards grounded context to the Python service.
- D1 schema for the GAX knowledge base.

No OpenAI API is required by this foundation. Running an open-source model still requires suitable local or hosted compute; GitHub stores source code and does not run the model.

## Architecture

```text
Website chat UI
    |
Cloudflare Worker (public API, validation, rate limiting)
    |                  |
    |                  +--> Cloudflare D1 (published knowledge)
    |
    +--> Python FastAPI service (private service-to-service token)
                 |
              Ollama
                 |
         Open-source model
```

The Worker retrieves relevant knowledge from D1 and sends only the user's message plus selected public knowledge to the Python service. The Python service does not connect directly to D1.

## Project layout

- `python/`: GAX response engine.
- `backend/`: Cloudflare Worker example.
- `database/`: D1 schema.
- `frontend/chat-widget/`: reserved for the later website widget.
- `docs/`: setup and security notes.

## Local development

Requirements: Python 3.11+, Ollama, and a model compatible with Ollama.

1. Install Ollama from its official site and start the Ollama service.
2. Pull a model, for example `ollama pull qwen2.5:3b`.
3. In `python/`, create a virtual environment and install the root requirements:
   `python -m pip install -r requirements.txt`
4. Copy `.env.example` to `python/.env` and set a long random `GAX_INTERNAL_API_TOKEN`.
5. Start the API from the repository root:
   `uvicorn python.main:app --host 127.0.0.1 --port 8000`
6. Check `http://127.0.0.1:8000/health`.

The Cloudflare Worker is a separate deployment and needs its own D1 binding and secret configuration. Do not expose the Python service directly to the public internet.

## Important limitations

- This is a foundation, not a deployed or production-ready assistant.
- Ollama on a developer PC is suitable for local testing, not reliable public production hosting.
- A deployed Worker cannot reach a developer's `localhost`; production needs a securely hosted Python/Ollama service or another private reachable runtime.
- The Worker example is a starting point. Add production rate limiting, abuse protection, monitoring, robust retrieval, and admin authentication before launch.
- Never commit API tokens, credentials, customer private data, or `.env` files.

## License

No license has been selected yet. All rights remain with the repository owner unless a license is added.
