import { NextRequest, NextResponse } from 'next/server';
import { createArticle, updateArticle, deleteArticle, getArticleById, getArticleBySlug } from '../../../lib/db/queries';
import { NewsItem } from '../../../types';

// Simple password check - in production, use proper authentication
function isAuthenticated(request: NextRequest): boolean {
  const authHeader = request.headers.get('authorization');
  const adminPassword = process.env.ADMIN_PASSWORD || 'pumpitup';
  return authHeader === `Bearer ${adminPassword}`;
}

export async function POST(request: NextRequest) {
  try {
    if (!isAuthenticated(request)) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { action, article } = body;

    if (action === 'create') {
      const { title, date, summary, companies, sourceLinks } = article;
      // Parse date string to create slug
      const dateMatch = date.match(/(\w+)\s+(\d+),\s+(\d+)/);
      let dateObj: Date;
      let slug: string;
      
      if (dateMatch) {
        const [, monthStr, day, year] = dateMatch;
        const monthMap: { [key: string]: number } = {
          'January': 0, 'February': 1, 'March': 2, 'April': 3,
          'May': 4, 'June': 5, 'July': 6, 'August': 7,
          'September': 8, 'October': 9, 'November': 10, 'December': 11
        };
        dateObj = new Date(parseInt(year), monthMap[monthStr], parseInt(day));
        slug = `${year}-${String(monthMap[monthStr] + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      } else {
        dateObj = new Date();
        slug = dateObj.toISOString().split('T')[0];
      }
      
      const newArticle = await createArticle(
        slug,
        title,
        date,
        dateObj,
        summary,
        companies || [],
        sourceLinks || [],
        [],
        []
      );

      return NextResponse.json({ article: newArticle });
    }

    if (action === 'update') {
      const { id, slug, title, date, summary, companies, sourceLinks } = article;
      
      // Support both id (number) and slug (string) for lookup
      let articleToUpdate;
      if (id) {
        articleToUpdate = await getArticleById(id);
      } else if (slug) {
        articleToUpdate = await getArticleBySlug(slug);
      }
      
      if (!articleToUpdate) {
        return NextResponse.json(
          { error: 'Article not found' },
          { status: 404 }
        );
      }

      const updated = await updateArticle(
        articleToUpdate.id,
        title,
        date,
        summary,
        companies || [],
        sourceLinks || []
      );

      if (!updated) {
        return NextResponse.json(
          { error: 'Failed to update article' },
          { status: 500 }
        );
      }

      return NextResponse.json({ article: updated });
    }

    if (action === 'delete') {
      const { id, slug } = article;
      
      // Support both id and slug for deletion
      let articleToDelete;
      if (id) {
        articleToDelete = await getArticleById(id);
      } else if (slug) {
        articleToDelete = await getArticleBySlug(slug);
      }
      
      if (!articleToDelete) {
        return NextResponse.json(
          { error: 'Article not found' },
          { status: 404 }
        );
      }

      const deleted = await deleteArticle(articleToDelete.id);

      if (!deleted) {
        return NextResponse.json(
          { error: 'Failed to delete article' },
          { status: 500 }
        );
      }

      return NextResponse.json({ success: true });
    }

    return NextResponse.json(
      { error: 'Invalid action' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Error in admin route:', error);
    return NextResponse.json(
      { error: 'Failed to process request', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

