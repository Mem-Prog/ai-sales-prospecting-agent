import { describe, it, expect } from 'vitest';
import { researchCompany } from '../../src/agent/research.ts';

// Scope: PRD §16.1 "Company research" — (researchCompany seed) bullets only.
// Later-stage bullets ((search wiring), (structurer + persistence)) are deliberately absent.

const HAS_KEY = !!process.env.ANTHROPIC_API_KEY;
if (!HAS_KEY) {
  console.warn('[skip] ANTHROPIC_API_KEY unset — researchCompany seed suite skipped');
}

describe.skipIf(!HAS_KEY)('researchCompany — seed (real API)', () => {
  it('is callable with a company name and returns a non-empty response', async () => {
    const response = await researchCompany('Shopify');
    expect(typeof response).toBe('string');
    expect(response.trim().length).toBeGreaterThan(0);
  }, 120_000);
});
