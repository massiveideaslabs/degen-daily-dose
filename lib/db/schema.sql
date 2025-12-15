CREATE TABLE IF NOT EXISTS articles (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(255) UNIQUE NOT NULL,
  title TEXT NOT NULL,
  date_string VARCHAR(100) NOT NULL,
  published_at TIMESTAMP NOT NULL,
  summary TEXT NOT NULL,
  companies TEXT[],
  source_links JSONB,
  citation_indices INTEGER[],
  grounding_chunks JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_published_at ON articles(published_at DESC);
CREATE INDEX IF NOT EXISTS idx_slug ON articles(slug);

