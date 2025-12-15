import { NextRequest, NextResponse } from 'next/server';
import { fetchDailyBriefing } from '../../../services/geminiService';
import { createArticle, getArticleBySlug } from '../../../lib/db/queries';

// Helper to get issue date based on 9AM EST cutoff
function getIssueDateInfo() {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: 'numeric',
    hour12: false,
  });
  
  const parts = formatter.formatToParts(new Date());
  const getPart = (name: string) => parts.find(p => p.type === name)?.value;
  
  let year = parseInt(getPart('year')!);
  let month = parseInt(getPart('month')!);
  let day = parseInt(getPart('day')!);
  let hour = parseInt(getPart('hour')!);

  // If it's before 9 AM EST, the "Daily Briefing" is still for yesterday
  if (hour < 9) {
    const d = new Date(year, month - 1, day);
    d.setDate(d.getDate() - 1);
    year = d.getFullYear();
    month = d.getMonth() + 1;
    day = d.getDate();
  }

  const dateObj = new Date(year, month - 1, day);
  const idStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const displayStr = dateObj.toLocaleDateString('en-US', { 
    month: 'long', 
    day: 'numeric', 
    year: 'numeric' 
  });

  return { idStr, displayStr, dateObj };
}

export async function POST(request: NextRequest) {
  try {
    // Verify this is called by cron or with secret
    const authHeader = request.headers.get('authorization');
    const cronSecret = process.env.CRON_SECRET;
    
    // Allow if called by Vercel Cron (has vercel-cron header) or with correct secret
    const isVercelCron = request.headers.get('user-agent')?.includes('vercel-cron');
    const hasValidSecret = cronSecret && authHeader === `Bearer ${cronSecret}`;
    
    if (!isVercelCron && !hasValidSecret) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { idStr, displayStr, dateObj } = getIssueDateInfo();
    const slug = idStr;

    // Check if article already exists for this date
    const existing = await getArticleBySlug(slug);
    if (existing) {
      return NextResponse.json({
        message: 'Article already exists for this date',
        article: existing,
      });
    }

    // Generate the article
    const newsResponse = await fetchDailyBriefing(displayStr);
    
    if (newsResponse.items.length === 0) {
      return NextResponse.json(
        { error: 'No article generated' },
        { status: 500 }
      );
    }

    const newsItem = newsResponse.items[0];
    
    // Create article in database
    const article = await createArticle(
      slug,
      newsItem.title,
      newsItem.date,
      dateObj,
      newsItem.summary,
      newsItem.companies,
      newsItem.sourceLinks,
      newsItem.citationIndices,
      newsResponse.groundingChunks
    );

    return NextResponse.json({
      message: 'Article generated successfully',
      article,
    });
  } catch (error) {
    console.error('Error generating article:', error);
    return NextResponse.json(
      { error: 'Failed to generate article', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

