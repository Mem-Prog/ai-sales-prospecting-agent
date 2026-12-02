import { describe, it, expect, afterEach, vi } from 'vitest';
import { searchWeb } from '../../src/tools/tavily.ts';

// Shape of one result as returned by searchWeb (PRD §16.1, searchWeb build).
type SearchResult = { title: string; url: string; snippet: string; publishedDate: string };

// execute(input, options) — the second arg is required by ai@5 (PRD §4.2).
const OPTIONS = { toolCallId: 'test', messages: [] };

const HAS_KEY = !!process.env.TAVILY_API_KEY;
if (!HAS_KEY) {
  console.warn('[skip] TAVILY_API_KEY unset — Tavily real-API suite skipped');
}

describe('Tavily — missing env (always runs)', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('throws a clear, actionable error when TAVILY_API_KEY is missing', async () => {
    vi.stubEnv('TAVILY_API_KEY', '');
    await expect(searchWeb.execute!({ query: 'Datadog' }, OPTIONS)).rejects.toThrow(/TAVILY_API_KEY/);
  });
});

describe.skipIf(!HAS_KEY)('Tavily — real API', () => {
  it('returns a non-empty result list for a normal query', async () => {
    const results = (await searchWeb.execute!({ query: 'Datadog news' }, OPTIONS)) as SearchResult[];
    expect(results.length).toBeGreaterThan(0);
  });

  it('returns exactly { title, url, snippet, publishedDate } on every result', async () => {
    const results = (await searchWeb.execute!({ query: 'Datadog news' }, OPTIONS)) as SearchResult[];
    for (const r of results) {
      expect(Object.keys(r).sort()).toEqual(['publishedDate', 'snippet', 'title', 'url']);
    }
  });

  it('defaults recencyDays to 90: every result has a parseable publishedDate inside the 90-day window', async () => {
    const cutoff = Date.now() - 90 * 24 * 60 * 60 * 1000;
    const results = (await searchWeb.execute!({ query: 'Datadog news' }, OPTIONS)) as SearchResult[];
    for (const r of results) {
      expect(Date.parse(r.publishedDate)).toBeGreaterThanOrEqual(cutoff);
    }
  });

  it('excludes blocklisted SEO-spam domains', async () => {
    // Finance-listicle query chosen so the blocklisted domains actually show up upstream.
    const results = (await searchWeb.execute!(
      { query: 'best stocks to buy tipranks seekingalpha fool benzinga' },
      OPTIONS,
    )) as SearchResult[];
    const blocked = ['tipranks.com', 'seekingalpha.com', 'fool.com', 'benzinga.com'];
    for (const r of results) {
      const host = new URL(r.url).hostname;
      for (const domain of blocked) {
        expect(host.endsWith(domain)).toBe(false);
      }
    }
  });
});
