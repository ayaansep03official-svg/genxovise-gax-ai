const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "GET" && url.pathname === "/health") {
      return json({ status: "ok", service: "gax-worker" });
    }
    if (request.method !== "POST" || url.pathname !== "/api/chat") {
      return json({ error: "Not found" }, 404);
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: "Invalid JSON body" }, 400);
    }
    const message = typeof body.message === "string" ? body.message.trim() : "";
    if (!message || message.length > 2000) {
      return json({ error: "Message must be between 1 and 2000 characters." }, 400);
    }

    // Basic starter retrieval. Replace with better search/ranking before production.
    const terms = [...new Set(message.toLowerCase().split(/[^\\p{L}\\p{N}]+/u).filter((x) => x.length > 2))].slice(0, 5);
    let rows = [];
    if (terms.length) {
      const clauses = terms.map(() => "(lower(title) LIKE ? OR lower(content) LIKE ?)").join(" OR ");
      const bindings = terms.flatMap((term) => [`%${term}%`, `%${term}%`]);
      const query = `SELECT category, title, content FROM gax_knowledge_entries WHERE status = 'published' AND (${clauses}) LIMIT 6`;
      const result = await env.GAX_DB.prepare(query).bind(...bindings).all();
      rows = result.results || [];
    }

    if (!env.GAX_ENGINE_URL || !env.GAX_ENGINE_TOKEN) {
      return json({ error: "GAX AI engine is not configured yet." }, 503);
    }
    const knowledgeContext = rows
      .map((row) => `[${row.category}] ${row.title}: ${row.content}`)
      .join("\\n");

    let aiResponse;
    try {
      aiResponse = await fetch(new URL("/v1/chat", env.GAX_ENGINE_URL), {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "X-GAX-Internal-Token": env.GAX_ENGINE_TOKEN,
        },
        body: JSON.stringify({ message, knowledge_context: knowledgeContext }),
      });
    } catch {
      return json({ error: "GAX AI engine is temporarily unavailable." }, 503);
    }
    if (!aiResponse.ok) {
      return json({ error: "GAX could not generate a response right now." }, 503);
    }
    const result = await aiResponse.json();
    return json({ answer: result.answer || "I couldn't prepare an answer." });
  },
};
