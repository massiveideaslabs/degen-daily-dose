import React, { useState } from 'react';
import { Mail, Check, Zap } from 'lucide-react';

const Newsletter: React.FC = () => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'success'>('idle');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setStatus('success');
      setEmail('');
      // Simulation of API call
      setTimeout(() => setStatus('idle'), 3000);
    }
  };

  return (
    <div id="newsletter" className="border border-zinc-800 bg-zinc-900/20 p-8 md:p-12 relative overflow-hidden group">
        {/* Background effects */}
        <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(63,63,70,0.2)_50%,transparent_75%,transparent_100%)] bg-[length:250%_250%,100%_100%] bg-[position:-100%_0,0_0] bg-no-repeat transition-[background-position_0s] duration-0 pointer-events-none group-hover:bg-[position:200%_0,0_0] group-hover:duration-[1500ms]"></div>
        <div className="absolute -right-10 -bottom-10 opacity-5 rotate-12">
            <Mail className="w-48 h-48 text-white" />
        </div>

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="text-center md:text-left max-w-md">
                <div className="flex items-center justify-center md:justify-start gap-2 mb-2 text-fuchsia-500 font-mono text-xs font-bold uppercase tracking-widest">
                    <Zap className="w-4 h-4 fill-current" />
                    <span>Stay Ahead of the Curve</span>
                </div>
                <h3 className="text-3xl font-black text-white italic tracking-tighter mb-3">
                    JOIN THE <span className="text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-500 to-purple-600">HORDE</span>
                </h3>
                <p className="text-zinc-400 font-mono text-sm leading-relaxed">
                    Get the daily alpha, rug warnings, and degen plays delivered to your inbox before CT wakes up.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="w-full max-w-sm flex flex-col gap-3">
                <div className="relative">
                    <input 
                        type="email" 
                        placeholder="chad@solana.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-black border border-zinc-700 text-white px-4 py-3 pr-12 font-mono text-sm focus:border-fuchsia-500 outline-none transition-colors placeholder:text-zinc-700"
                        required
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-700 pointer-events-none">
                        <Mail className="w-4 h-4" />
                    </div>
                </div>
                <button 
                    type="submit" 
                    disabled={status === 'success'}
                    className={`w-full py-3 font-bold font-mono uppercase tracking-widest text-sm transition-all flex items-center justify-center gap-2 ${
                        status === 'success' 
                        ? 'bg-green-500 text-black border border-green-500' 
                        : 'bg-white hover:bg-fuchsia-500 hover:text-white text-black border border-white hover:border-fuchsia-500'
                    }`}
                >
                    {status === 'success' ? (
                        <>SUBSCRIBED <Check className="w-4 h-4" /></>
                    ) : (
                        'SUBSCRIBE NOW'
                    )}
                </button>
                <p className="text-[10px] text-center text-zinc-600 font-mono uppercase">
                    100% Signal. 0% Spam.
                </p>
            </form>
        </div>
    </div>
  );
};

export default Newsletter;