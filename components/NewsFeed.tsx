'use client';

import React, { useEffect, useState } from 'react';
import { NewsItem, GroundingChunk, LoadingState } from '../types';
import NewsCard from './NewsCard';
import Newsletter from './Newsletter';
import { Loader2, AlertCircle, RefreshCw, Database, Terminal } from 'lucide-react';
import { useRouter } from 'next/navigation';

const NewsFeed: React.FC = () => {
  const [currentBriefing, setCurrentBriefing] = useState<NewsItem | null>(null);
  const [briefingChunks, setBriefingChunks] = useState<GroundingChunk[]>([]);
  const [archive, setArchive] = useState<NewsItem[]>([]);
  const [status, setStatus] = useState<LoadingState>(LoadingState.IDLE);
  const router = useRouter();

  const initFeed = async () => {
    setStatus(LoadingState.LOADING);
    
    try {
      // Fetch articles from API
      const response = await fetch('/api/articles?limit=20');
      if (!response.ok) {
        throw new Error('Failed to fetch articles');
      }
      
      const data = await response.json();
      const articles = data.articles || [];
      
      if (articles.length > 0) {
        // Set the latest article as current
        const latest = articles[0];
        setCurrentBriefing(latest);
        
        // Fetch full article with chunks for the latest
        const articleResponse = await fetch(`/api/articles/${latest.id.replace('briefing-', '')}`);
        if (articleResponse.ok) {
          const articleData = await articleResponse.json();
          setBriefingChunks(articleData.groundingChunks || []);
        }
        
        // Set archive (all articles except the first one)
        setArchive(articles.slice(1));
        setStatus(LoadingState.SUCCESS);
      } else {
        // No articles yet
        setStatus(LoadingState.SUCCESS);
      }
    } catch (error) {
      console.error(error);
      setStatus(LoadingState.ERROR);
    }
  };

  useEffect(() => {
    initFeed();
  }, []);

  if (status === LoadingState.LOADING) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-6">
        <div className="relative">
            <div className="w-16 h-16 border-4 border-zinc-800 rounded-none"></div>
            <div className="absolute top-0 left-0 w-16 h-16 border-t-4 border-fuchsia-500 rounded-none animate-spin"></div>
        </div>
        <p className="font-mono text-sm text-fuchsia-500 uppercase tracking-widest animate-pulse blink">
          [ Fetching Alpha from Chain... ]
        </p>
      </div>
    );
  }

  if (status === LoadingState.ERROR) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center text-center px-4">
        <AlertCircle className="w-12 h-12 text-red-500 mb-6" />
        <h3 className="text-xl font-bold text-white font-mono uppercase mb-2">Network Rekt</h3>
        <p className="text-zinc-500 max-w-md mb-8">
          Could not retrieve the alpha. The blockchain might be congested or the API is rugged.
        </p>
        <button 
          onClick={initFeed}
          className="flex items-center px-6 py-3 bg-fuchsia-600 hover:bg-fuchsia-500 text-white text-sm font-mono font-bold uppercase tracking-wider transition-colors"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-zinc-800">
        <div>
          <h2 className="text-4xl md:text-6xl font-black text-white tracking-tighter leading-none mb-2 italic">
            DAILY <span className="text-fuchsia-500">ALPHA</span>
          </h2>
          <p className="text-zinc-500 font-mono text-xs uppercase tracking-widest">
            Memecoins • Rugs • Moonshots • 24h Recap
          </p>
        </div>
        <div className="font-mono text-xs text-zinc-600 text-right hidden md:block">
            STATUS: DEGEN<br/>
            REFRESH: 0900 EST
        </div>
      </div>

      {/* Main Briefing */}
      {currentBriefing && (
        <NewsCard item={currentBriefing} allChunks={briefingChunks} />
      )}
      
      {/* Newsletter Signup */}
      <Newsletter />

      {/* Archive Section */}
      {archive.length > 0 && (
        <div className="pt-8">
           <div className="flex items-center gap-2 mb-8 text-zinc-500">
              <Terminal className="w-4 h-4" />
              <h3 className="text-sm font-mono uppercase tracking-wider">The Vault (History)</h3>
           </div>
           
           <div className="grid gap-4">
             {archive.map((item) => {
               const slug = item.id.replace('briefing-', '');
               return (
                <div key={item.id} className="group p-6 border border-zinc-900 bg-black hover:border-fuchsia-900/60 transition-colors cursor-pointer"
                     onClick={() => {
                        router.push(`/post/${slug}`);
                     }}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <div className="text-fuchsia-500 font-mono text-xs mb-2 flex items-center gap-2">
                        <span>{item.date}</span>
                      </div>
                      <h4 className="text-xl font-bold text-zinc-300 group-hover:text-white transition-colors italic">{item.title}</h4>
                    </div>
                    <div className="hidden md:block text-right">
                       <span className="text-zinc-600 font-mono text-xs uppercase group-hover:text-fuchsia-500 transition-colors">Access Log &rarr;</span>
                    </div>
                  </div>
                  <div className="mt-4 text-zinc-500 text-sm line-clamp-2 font-mono">
                    {item.summary.replace(/#/g, '').replace(/\*/g, '')}
                  </div>
                </div>
               );
             })}
           </div>
        </div>
      )}
    </div>
  );
};

export default NewsFeed;