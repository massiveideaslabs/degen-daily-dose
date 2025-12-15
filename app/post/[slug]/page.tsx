'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Header from '../../../../components/Header';
import NewsCard from '../../../../components/NewsCard';
import { NewsItem, GroundingChunk } from '../../../../types';
import { Loader2, AlertCircle } from 'lucide-react';

export default function PostPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [article, setArticle] = useState<NewsItem | null>(null);
  const [chunks, setChunks] = useState<GroundingChunk[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchArticle() {
      try {
        const response = await fetch(`/api/articles/${slug}`);
        if (!response.ok) {
          throw new Error('Article not found');
        }
        const data = await response.json();
        setArticle(data);
        setChunks(data.groundingChunks || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load article');
      } finally {
        setLoading(false);
      }
    }

    if (slug) {
      fetchArticle();
    }
  }, [slug]);

  if (loading) {
    return (
      <>
        <Header />
        <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-6">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-zinc-800 rounded-none"></div>
            <div className="absolute top-0 left-0 w-16 h-16 border-t-4 border-fuchsia-500 rounded-none animate-spin"></div>
          </div>
          <p className="font-mono text-sm text-fuchsia-500 uppercase tracking-widest animate-pulse">
            [ Loading Alpha... ]
          </p>
        </div>
      </>
    );
  }

  if (error || !article) {
    return (
      <>
        <Header />
        <div className="min-h-[50vh] flex flex-col items-center justify-center text-center px-4">
          <AlertCircle className="w-12 h-12 text-red-500 mb-6" />
          <h3 className="text-xl font-bold text-white font-mono uppercase mb-2">Article Not Found</h3>
          <p className="text-zinc-500 max-w-md mb-8">
            {error || 'The article you\'re looking for doesn\'t exist.'}
          </p>
          <a 
            href="/"
            className="px-6 py-3 bg-fuchsia-600 hover:bg-fuchsia-500 text-white text-sm font-mono font-bold uppercase tracking-wider transition-colors"
          >
            Back to Feed
          </a>
        </div>
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-20 max-w-5xl">
        <NewsCard item={article} allChunks={chunks} />
      </main>
    </>
  );
}

