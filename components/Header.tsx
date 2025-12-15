import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="sticky top-0 z-50 w-full bg-zinc-950/90 backdrop-blur-sm border-b border-zinc-800">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between max-w-5xl">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 bg-fuchsia-500 rounded-sm animate-pulse shadow-[0_0_10px_rgba(217,70,239,0.8)]" />
          <h1 className="text-xl font-bold tracking-tighter text-white font-mono uppercase italic transform -skew-x-12">
            DEGEN'S_DAILY_DOSE
          </h1>
        </div>
        
        <div className="flex items-center gap-4 text-xs font-mono text-zinc-500">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1 border border-zinc-800 rounded-sm bg-zinc-900/50">
            <span className="w-1.5 h-1.5 rounded-full bg-fuchsia-500"></span>
            <span>PUMP_MODE: ON</span>
          </div>
          <a href="#" className="hidden sm:block hover:text-fuchsia-400 transition-colors">VAULT</a>
          <a href="#newsletter" className="px-3 py-1 bg-white text-black font-bold hover:bg-fuchsia-500 hover:text-white transition-colors uppercase">
            Subscribe
          </a>
        </div>
      </div>
    </header>
  );
};

export default Header;