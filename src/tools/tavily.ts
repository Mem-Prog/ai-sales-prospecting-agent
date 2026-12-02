import { tool } from 'ai';
import { z } from 'zod';

// SEO-spam finance listicles that surface for any company-name query (PRD §16.1).
const BLOCKLIST = [
  'tipranks.com',
  'seekingalpha.com',
  'fool.com',
  'benzinga.com',
  'marketbeat.com',
];

const MAX_RESULTS = 5;
const DEFAULT_RECENCY_DAYS = 90;
const TAVILY_URL = 'https://api.tavily.com/search';

type SearchResult = { title: string; url: string; snippet: string; publishedDate: string };

type TavilyRawResult = {
  title?: string;
  url?: string;
  content?: string;
  published_date?: string | null;
};

const isBlocked = (url: string): boolean => {
  const host = new URL(url).hostname;
  return BLOCKLIST.some((domain) => host === domain || host.endsWith(`.${domain}`));
};

export const searchWeb = tool({
  description:
    'Search the live web for recent news about a company (funding, hiring, launches, press releases). Use it to research a prospect before scoring. Returns up to 5 results with title, url, snippet and publishedDate.',
  inputSchema: z.object({
    query: z.string(),
    recencyDays: z.number().int().positive().optional(),
  }),
  execute: async ({ query, recencyDays }): Promise<SearchResult[]> => {
    const apiKey = process.env.TAVILY_API_KEY;
    if (!apiKey) {
      throw new Error('TAVILY_API_KEY is not set. Add it to .env (see .env.example).');
    }

    const days = recencyDays ?? DEFAULT_RECENCY_DAYS;
    const response = await fetch(TAVILY_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      // topic: 'news' is required — only news searches reliably return published_date (PRD §16.1).
      body: JSON.stringify({
        query,
        topic: 'news',
        days,
        max_results: MAX_RESULTS,
      }),
    });

    if (!response.ok) {
      throw new Error(
        `Tavily request failed with HTTP ${response.status}. Check your key and usage at tavily.com.`,
      );
    }

    const body = (await response.json()) as { results?: TavilyRawResult[] };
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;

    return (body.results ?? [])
      .filter((r): r is TavilyRawResult & { url: string } => typeof r.url === 'string')
      .filter((r) => !isBlocked(r.url))
      .map((r) => ({
        title: r.title ?? '',
        url: r.url,
        snippet: r.content ?? '',
        publishedDate: r.published_date ?? '',
      }))
      .filter((r) => {
        const time = Date.parse(r.publishedDate);
        return !Number.isNaN(time) && time >= cutoff;
      });
  },
});
