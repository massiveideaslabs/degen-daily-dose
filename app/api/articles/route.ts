import { NextRequest, NextResponse } from 'next/server';
import { getAllArticles, articleRowToNewsItem } from '../../../lib/db/queries';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '10', 10);

    const { articles, total } = await getAllArticles(page, limit);
    
    const newsItems = articles.map(articleRowToNewsItem);
    
    return NextResponse.json({
      articles: newsItems,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching articles:', error);
    return NextResponse.json(
      { error: 'Failed to fetch articles' },
      { status: 500 }
    );
  }
}

