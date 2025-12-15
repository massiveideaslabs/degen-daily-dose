import { NextRequest, NextResponse } from 'next/server';
import { getArticleBySlug, articleRowToNewsItem } from '../../../../lib/db/queries';

export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const article = await getArticleBySlug(params.slug);
    
    if (!article) {
      return NextResponse.json(
        { error: 'Article not found' },
        { status: 404 }
      );
    }

    const newsItem = articleRowToNewsItem(article);
    
    // Parse grounding chunks from JSONB
    let groundingChunks: any[] = [];
    if (article.grounding_chunks) {
      if (typeof article.grounding_chunks === 'string') {
        try {
          groundingChunks = JSON.parse(article.grounding_chunks);
        } catch (e) {
          groundingChunks = [];
        }
      } else if (Array.isArray(article.grounding_chunks)) {
        groundingChunks = article.grounding_chunks;
      }
    }
    
    // Include grounding chunks for rendering citations
    return NextResponse.json({
      ...newsItem,
      groundingChunks,
    });
  } catch (error) {
    console.error('Error fetching article:', error);
    return NextResponse.json(
      { error: 'Failed to fetch article' },
      { status: 500 }
    );
  }
}

