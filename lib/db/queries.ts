import { getDbPool } from './index';
import { NewsItem, GroundingChunk } from '../../types';

export interface ArticleRow {
  id: number;
  slug: string;
  title: string;
  date_string: string;
  published_at: Date;
  summary: string;
  companies: string[];
  source_links: Array<{ title: string; url: string }>;
  citation_indices: number[];
  grounding_chunks: GroundingChunk[];
  created_at: Date;
  updated_at: Date;
}

export async function createArticle(
  slug: string,
  title: string,
  dateString: string,
  publishedAt: Date,
  summary: string,
  companies: string[],
  sourceLinks: Array<{ title: string; url: string }>,
  citationIndices: number[],
  groundingChunks: GroundingChunk[]
): Promise<ArticleRow> {
  const pool = getDbPool();
  const result = await pool.query(
    `INSERT INTO articles (slug, title, date_string, published_at, summary, companies, source_links, citation_indices, grounding_chunks)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING *`,
    [slug, title, dateString, publishedAt, summary, companies, JSON.stringify(sourceLinks), citationIndices, JSON.stringify(groundingChunks)]
  );
  return result.rows[0];
}

export async function getArticleBySlug(slug: string): Promise<ArticleRow | null> {
  const pool = getDbPool();
  const result = await pool.query('SELECT * FROM articles WHERE slug = $1', [slug]);
  return result.rows[0] || null;
}

export async function getArticleById(id: number): Promise<ArticleRow | null> {
  const pool = getDbPool();
  const result = await pool.query('SELECT * FROM articles WHERE id = $1', [id]);
  return result.rows[0] || null;
}

export async function getAllArticles(page: number = 1, limit: number = 10): Promise<{ articles: ArticleRow[]; total: number }> {
  const pool = getDbPool();
  const offset = (page - 1) * limit;
  
  const countResult = await pool.query('SELECT COUNT(*) FROM articles');
  const total = parseInt(countResult.rows[0].count, 10);
  
  const result = await pool.query(
    'SELECT * FROM articles ORDER BY published_at DESC LIMIT $1 OFFSET $2',
    [limit, offset]
  );
  
  return { articles: result.rows, total };
}

export async function updateArticle(
  id: number,
  title: string,
  dateString: string,
  summary: string,
  companies: string[],
  sourceLinks: Array<{ title: string; url: string }>
): Promise<ArticleRow | null> {
  const pool = getDbPool();
  const result = await pool.query(
    `UPDATE articles 
     SET title = $1, date_string = $2, summary = $3, companies = $4, source_links = $5, updated_at = NOW()
     WHERE id = $6
     RETURNING *`,
    [title, dateString, summary, companies, JSON.stringify(sourceLinks), id]
  );
  return result.rows[0] || null;
}

export async function deleteArticle(id: number): Promise<boolean> {
  const pool = getDbPool();
  const result = await pool.query('DELETE FROM articles WHERE id = $1', [id]);
  return result.rowCount !== null && result.rowCount > 0;
}

export function articleRowToNewsItem(row: ArticleRow): NewsItem {
  // Parse source_links from JSONB if it's a string
  let sourceLinks: Array<{ title: string; url: string }> = [];
  if (row.source_links) {
    if (typeof row.source_links === 'string') {
      try {
        sourceLinks = JSON.parse(row.source_links);
      } catch (e) {
        sourceLinks = [];
      }
    } else if (Array.isArray(row.source_links)) {
      sourceLinks = row.source_links as Array<{ title: string; url: string }>;
    }
  }
  
  return {
    id: `briefing-${row.slug}`,
    title: row.title,
    date: row.date_string,
    timestamp: new Date(row.published_at).getTime(),
    summary: row.summary,
    companies: row.companies || [],
    citationIndices: row.citation_indices || [],
    sourceLinks,
  };
}

