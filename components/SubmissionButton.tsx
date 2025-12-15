import React from 'react';
import { Mail, Send } from 'lucide-react';

const SubmissionButton: React.FC = () => {
  return (
    <div className="fixed bottom-6 right-6 z-40">
      <a
        href="mailto:alpha@degensdailydose.xyz?subject=Submitted%20Alpha&body=Yo%20Degen%20Team,%0A%0AHere%20is%20some%20alpha/news%20for%20the%20daily%20dose:%0A%0A"
        className="flex items-center gap-3 px-6 py-4 bg-white hover:bg-fuchsia-400 hover:text-white text-black shadow-[0_4px_0px_rgba(0,0,0,1)] border-2 border-black transition-all duration-150 active:translate-y-[4px] active:shadow-none group"
      >
        <Send className="w-4 h-4 group-hover:rotate-45 transition-transform" />
        <span className="text-sm font-mono font-bold uppercase tracking-wide">
          Submit Alpha
        </span>
      </a>
    </div>
  );
};

export default SubmissionButton;