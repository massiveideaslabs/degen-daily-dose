import { GoogleGenAI } from "@google/genai";
import { NewsResponse, NewsItem, GroundingChunk, SourceLink } from "../types";

const DEFAULT_PROMPT_TEMPLATE = `
You are the "Head Degen" at a viral Memecoin tracking terminal called "Degen's Daily Dose".
Task: Compile a single "Daily Degen Alpha Report" summarizing the wildest Memecoin and Degen culture news for the date: {{DATE}}.

Time Context: Focus on events that occurred on {{DATE}} and the preceding 24 hours.

Target Audience: Crypto degenerates, memecoin traders, risk-takers.

Key Topics to Cover:
- Viral Memecoins (pump.fun, Solana, Base, Ethereum).
- Massive Gainers/Losers (Moonshots & Rugs).
- Crypto Twitter (CT) Drama & Influencer beefs.
- Weird new metas (e.g., animal coins, political coins, AI agents).
- Exploits, hacks, or "Rekt" news.

CONSTRAINTS:
1. VARIETY RULE: To maximize the amount of alpha provided, DO NOT mention the same coin ticker more than once in the entire post. Mention it, explain the news/move, and move on to the next ticker.
2. NAMING CONVENTION: Whenever mentioning a project or token, ALWAYS use the format: "Project Name ($TICKER)". Example: "Dogwifhat ($WIF)", "Pepe ($PEPE)", "Popcat ($POPCAT)".

MANDATORY FINAL SECTION:
- Add a section at the very bottom titled "## 💎 Hidden Gem Watch".
- Identify ONE relatively less known or low-cap coin that is showing promising on-chain activity or narrative potential today.
- Briefly explain why it is interesting (the "Alpha").
- Include a strict disclaimer: "High Risk / NFA (Not Financial Advice)".

Tone:
- High energy, slightly irreverent, slang-heavy but understandable (use terms like WAGMI, NGMI, Ape in, Jeet, Diamond Hands, Rugged, Alpha).
- BUT keep the structure clean and readable.

Output Requirements:
1. Create ONE structured article titled "Degen's Daily Dose: [Catchy Subtitle about today's chaos]".
2. The Date should be "{{DATE}}" (Format: Month Day, Year).
3. The Summary must be a detailed Markdown article (400-600 words):
   - Use "## Section Title" for section headers (e.g., "## Top Gainers", "## The Rug List", "## CT Drama").
   - Use bullet points "- " for lists.
   - Use bold "**text**" for tickers (e.g., **$WIF**, **$PEPE**).
4. Format:

---STORY---
TITLE: Degen's Daily Dose: [Insert Catchy Headline]
DATE: {{DATE}}
SUMMARY: 
[Structured markdown article]

## 💎 Hidden Gem Watch
[Details on the one selected low-cap coin]

COMPANIES: [Comma separated list of Tickers/Projects e.g. $WIF, $BONK, Pump.fun]
SOURCES: [Source Name](Source URL), [Source Name](Source URL)

IMPORTANT: 
- Use the Google Search tool to find the specific memecoin news for this date.
- Always list Source URLs.
`;

// Server-side prompt management - can be extended to use database
export const getSystemPrompt = (): string => {
  // Check environment variable first, then fall back to default
  return process.env.SYSTEM_PROMPT || DEFAULT_PROMPT_TEMPLATE;
};

export const resetSystemPrompt = () => {
  return DEFAULT_PROMPT_TEMPLATE;
};

const parseNewsResponse = (text: string, chunks: GroundingChunk[], targetDateStr: string): NewsResponse => {
  const items: NewsItem[] = [];
  
  // 1. Try splitting by separator
  let rawStories = text.split('---STORY---').filter(s => s.trim().length > 0);

  // 2. If no separator found (model ignored instruction), treat the whole text as one story
  if (rawStories.length === 0 && text.trim().length > 0) {
    rawStories = [text];
  }

  rawStories.forEach((story) => {
    // Attempt to extract structured fields
    const titleMatch = story.match(/TITLE:\s*(.+)/);
    const dateMatch = story.match(/DATE:\s*(.+)/);
    const summaryMatch = story.match(/SUMMARY:\s*([\s\S]*?)(?=(COMPANIES:|SOURCES:|$))/);
    const companiesMatch = story.match(/COMPANIES:\s*(.+)/);
    const sourcesMatch = story.match(/SOURCES:\s*(.+)/);

    // Fallback values if parsing fails
    let title = titleMatch ? titleMatch[1].trim() : `Degen's Daily Dose: ${targetDateStr}`;
    const displayDate = dateMatch ? dateMatch[1].trim() : targetDateStr;
    let summary = '';

    if (summaryMatch) {
        summary = summaryMatch[1].trim();
    } else {
        // Fallback: If no SUMMARY tag, try to strip potential metadata headers manually
        let cleaned = story;
        cleaned = cleaned.replace(/^TITLE:.*$/gm, '');
        cleaned = cleaned.replace(/^DATE:.*$/gm, '');
        cleaned = cleaned.replace(/^COMPANIES:.*$/gm, '');
        cleaned = cleaned.replace(/^SOURCES:.*$/gm, '');
        cleaned = cleaned.replace(/---STORY---/g, ''); // just in case
        summary = cleaned.trim();
    }

    // Determine companies
    const companiesStr = companiesMatch ? companiesMatch[1].trim() : '';
    const companies = companiesStr 
      ? companiesStr.split(',').map(c => c.trim()).filter(c => c !== 'None' && c !== '')
      : [];

    // Extract sources
    const sourceLinks: SourceLink[] = [];
    if (sourcesMatch) {
      const sourcesStr = sourcesMatch[1];
      const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
      let match;
      while ((match = linkRegex.exec(sourcesStr)) !== null) {
          sourceLinks.push({
              title: match[1].trim(),
              url: match[2].trim()
          });
      }
      
      // Fallback for simple format: "Source Name (http...)"
      if (sourceLinks.length === 0) {
          const simpleRegex = /([^,]+)\s*\((https?:\/\/[^)]+)\)/g;
          while ((match = simpleRegex.exec(sourcesStr)) !== null) {
              sourceLinks.push({
                  title: match[1].trim(),
                  url: match[2].trim()
              });
          }
      }
    }

    // Extract citation indices from text
    const citationIndices: number[] = [];
    const citationRegex = /\[(\d+)\]/g;
    let citMatch;
    while ((citMatch = citationRegex.exec(summary)) !== null) {
      citationIndices.push(parseInt(citMatch[1], 10) - 1);
    }

    // Ensure we don't push empty items
    if (summary.length > 0) {
        items.push({
            id: `briefing-${targetDateStr}`, // Deterministic ID based on date
            title,
            date: displayDate,
            timestamp: new Date(targetDateStr).getTime(),
            summary,
            companies,
            citationIndices,
            sourceLinks
        });
    }
  });

  return { items, groundingChunks: chunks };
};

export const fetchDailyBriefing = async (targetDateStr: string): Promise<NewsResponse> => {
  try {
    const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is not set');
    }
    
    const ai = new GoogleGenAI({ apiKey });
    
    // Get the dynamic prompt and inject the date
    const template = getSystemPrompt();
    // Replace all occurrences of {{DATE}}
    const prompt = template.replace(/{{DATE}}/g, targetDateStr);

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text || "";
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

    return parseNewsResponse(text, chunks as GroundingChunk[], targetDateStr);

  } catch (error) {
    console.error("Error fetching news:", error);
    throw error;
  }
};