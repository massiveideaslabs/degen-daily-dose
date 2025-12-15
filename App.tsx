import React, { useState } from 'react';
import Header from './components/Header';
import NewsFeed from './components/NewsFeed';
import SubmissionButton from './components/SubmissionButton';
import AdminPanel from './components/AdminPanel';

const App: React.FC = () => {
  const [view, setView] = useState<'home' | 'admin'>('home');

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 selection:bg-fuchsia-500 selection:text-white">
      {/* Subtle grid background pattern */}
      <div className="fixed inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none z-0"></div>
      
      <div className="relative z-10 flex flex-col min-h-screen">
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
      </div>
    </div>
  );
};

export default App;