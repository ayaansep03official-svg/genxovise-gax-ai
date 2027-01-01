-- GAX public knowledge base. Store only approved, non-sensitive business information.
CREATE TABLE IF NOT EXISTS gax_knowledge_entries (
    id TEXT PRIMARY KEY,
    category TEXT NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_gax_knowledge_status_category
    ON gax_knowledge_entries(status, category);

CREATE INDEX IF NOT EXISTS idx_gax_knowledge_title
    ON gax_knowledge_entries(title);
