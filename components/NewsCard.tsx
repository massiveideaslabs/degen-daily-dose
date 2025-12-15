import React from 'react';
import { NewsItem, GroundingChunk } from '../types';
import { ArrowUpRight, Copy, Flame } from 'lucide-react';

interface NewsCardProps {
  item: NewsItem;
  allChunks: GroundingChunk[];
}

const NewsCard: React.FC<NewsCardProps> = ({ item, allChunks }) => {
  
  // Advanced renderer for Markdown-like content (Headers, Lists, Bold, Citations)
  const renderFormattedContent = (text: string) => {
    // Split text by lines to handle block formatting
    const lines = text.split('\n');
    
    return lines.map((line, lineIndex) => {
      const trimmedLine = line.trim();
      
      if (!trimmedLine) {
        return <div key={lineIndex} className="h-4" />; // Spacer for empty lines
      }

      // Handle Headers (##)
      if (trimmedLine.startsWith('## ')) {
        const titleContent = trimmedLine.replace(/^##\s+/, '');
        // Check if this is the Hidden Gem section for special styling
        const isHiddenGem = titleContent.toLowerCase().includes('hidden gem') || titleContent.includes('💎');

        return (
          <h3 key={lineIndex} className={`text-xl font-bold mt-8 mb-3 font-mono uppercase tracking-tight border-l-4 pl-3 ${
            isHiddenGem 
              ? 'text-yellow-400 border-yellow-500 shadow-[0_0_15px_rgba(250,204,21,0.15)]' 
              : 'text-fuchsia-400 border-fuchsia-600'
          }`}>
            {renderInlineFormatting(titleContent)}
          </h3>
        );
      }
      
      // Handle Lists (-)
      if (trimmedLine.startsWith('- ')) {
        return (
          <li key={lineIndex} className="ml-4 pl-2 text-zinc-300 mb-2 list-none relative before:content-['>'] before:absolute before:-left-5 before:text-fuchsia-600 before:font-bold">
             {renderInlineFormatting(trimmedLine.replace(/^-\s+/, ''))}
          </li>
        );
      }

      // Default Paragraph
      return (
        <p key={lineIndex} className="mb-2 text-zinc-400 leading-relaxed font-normal">
          {renderInlineFormatting(trimmedLine)}
        </p>
      );
    });
  };

  // Helper to handle inline bolding (**text**) and citations ([n])
  const renderInlineFormatting = (text: string) => {
    // 1. Split by bold markers
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    
    return parts.map((part, index) => {
      // Check if it's a bold section
      if (part.startsWith('**') && part.endsWith('**')) {
        const content = part.slice(2, -2);
        // Highlight tickers in bold fuchsia/white
        return <strong key={index} className="text-white bg-fuchsia-500/10 px-1 rounded-sm border border-fuchsia-500/20">{renderCitations(content)}</strong>;
      }
      return <span key={index}>{renderCitations(part)}</span>;
    });
  };

  // Helper to handle citations [n] inside any text block
  const renderCitations = (text: string) => {
    const parts = text.split(/(\[\d+\])/);
    return parts.map((part, i) => {
      const match = part.match(/\[(\d+)\]/);
      if (match) {
        const chunkIndex = parseInt(match[1], 10) - 1;
        const chunk = allChunks[chunkIndex];
        if (chunk && chunk.web?.uri) {
          return (
            <a
              key={i}
              href={chunk.web.uri}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center text-zinc-500 hover:text-fuchsia-400 font-mono text-[10px] align-top transition-colors mx-0.5 border-b border-transparent hover:border-fuchsia-400"
              title={chunk.web.title}
            >
              [{match[1]}]
            </a>
          );
        }
      }
      return part;
    });
  };

  const hasExplicitSources = item.sourceLinks && item.sourceLinks.length > 0;
  const relevantChunks = allChunks.filter((_, idx) => item.summary.includes(`[${idx + 1}]`));

  return (
    <article className="group relative bg-black border border-zinc-800 hover:border-fuchsia-900/50 transition-colors duration-300 overflow-hidden shadow-[0_0_0_1px_rgba(255,255,255,0.05)]">
      {/* Decorative gradient blob */}
      <div className="absolute -top-20 -right-20 w-64 h-64 bg-fuchsia-600/10 rounded-full blur-[100px] pointer-events-none group-hover:bg-fuchsia-600/20 transition-all duration-700"></div>

      <div className="p-6 sm:p-10 relative z-10">
        {/* Meta Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 font-mono text-xs text-zinc-500 uppercase tracking-wide">
          <div className="flex items-center gap-3">
            <span className="text-fuchsia-400 font-bold flex items-center gap-1">
                <Flame className="w-3 h-3" />
                {item.date}
            </span>
            <span className="w-px h-3 bg-zinc-800"></span>
            <span>PURE_ALPHA</span>
            <span className="w-px h-3 bg-zinc-800"></span>
            <span>ID: {item.id.slice(-6)}</span>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {item.companies.map((company, i) => (
              <a
                key={i}
                href={`https://dexscreener.com/search?q=${encodeURIComponent(company)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2 py-0.5 border border-zinc-800 hover:border-fuchsia-500 hover:text-fuchsia-300 hover:bg-fuchsia-950/30 transition-all rounded-sm cursor-pointer"
              >
                {company}
              </a>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="mb-10 max-w-none">
          <h2 className="text-3xl sm:text-5xl font-black text-white mb-8 leading-tight tracking-tighter italic">
            {item.title}
          </h2>
          <div className="text-base sm:text-lg">
            {renderFormattedContent(item.summary)}
          </div>
        </div>

        {/* Footer / Sources */}
        <div className="pt-8 border-t border-zinc-900 flex flex-col sm:flex-row gap-6 items-start sm:items-center justify-between">
          <div className="flex flex-col gap-3 w-full">
            <span className="text-[10px] font-mono uppercase text-zinc-600 tracking-wider">Source Material</span>
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              {hasExplicitSources ? (
                 item.sourceLinks.map((link, idx) => (
                   <a
                     key={idx}
                     href={link.url}
                     target="_blank"
                     rel="noopener noreferrer"
                     className="group/link flex items-center text-sm font-medium text-zinc-400 hover:text-fuchsia-400 transition-colors"
                   >
                     {link.title}
                     <ArrowUpRight className="w-3 h-3 ml-1 opacity-50 group-hover/link:opacity-100 transition-opacity" />
                   </a>
                 ))
               ) : relevantChunks.length > 0 ? (
                 relevantChunks.map((chunk, idx) => (
                   <a
                     key={idx}
                     href={chunk.web?.uri}
                     target="_blank"
                     rel="noopener noreferrer"
                     className="group/link flex items-center text-sm font-medium text-zinc-400 hover:text-fuchsia-400 transition-colors"
                   >
                     {chunk.web?.title || "Source Link"}
                     <ArrowUpRight className="w-3 h-3 ml-1 opacity-50 group-hover/link:opacity-100 transition-opacity" />
                   </a>
                 ))
               ) : (
                 <span className="text-xs text-zinc-700 font-mono">TRUST_ME_BRO</span>
               )}
            </div>
          </div>
          
          <button 
            onClick={() => {
                if (navigator.share) {
                    navigator.share({
                        title: item.title,
                        text: item.summary,
                        url: window.location.href
                    }).catch(console.error);
                }
            }}
            className="flex items-center gap-2 text-xs font-mono uppercase text-zinc-500 hover:text-white hover:bg-fuchsia-600 transition-all px-4 py-2 bg-zinc-900 border border-zinc-800 hover:border-fuchsia-500 rounded-sm whitespace-nowrap"
          >
            <Copy className="w-3 h-3" />
            Shill This
          </button>
        </div>
      </div>
    </article>
  );
};

export default NewsCard;