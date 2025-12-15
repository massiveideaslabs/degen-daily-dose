'use client';

import { useEffect, useState } from 'react';
import Header from '../components/Header';
import NewsFeed from '../components/NewsFeed';
import SubmissionButton from '../components/SubmissionButton';
import AdminPanel from '../components/AdminPanel';

export default function Home() {
  const [view, setView] = useState<'home' | 'admin'>('home');

  return (
    <>
      {view === 'home' && <Header />}
      
      <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-20 max-w-5xl">
        {view === 'home' ? (
          <NewsFeed />
        ) : (
          <AdminPanel onExit={() => setView('home')} />
        )}
      </main>

      {view === 'home' && <SubmissionButton />}

      <footer className="py-8 text-center border-t border-zinc-900 bg-zinc-950">
        <p className="text-zinc-600 text-xs font-mono uppercase tracking-wider mb-2">
          © {new Date().getFullYear()} Degen's Daily Dose • Not Financial Advice • DYOR
        </p>
        <button 
          onClick={() => setView('admin')}
          className="text-[10px] text-zinc-800 hover:text-zinc-600 font-mono uppercase"
        >
          Admin_Access
        </button>
      </footer>
    </>
  );
}

