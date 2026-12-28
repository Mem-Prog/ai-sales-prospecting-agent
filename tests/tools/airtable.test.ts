import { describe, it, expect, afterEach, vi } from 'vitest';
import { getAirtableMcp } from '../../src/tools/airtable.ts';

// The five primitives pinned by name in PRD §12.3. Exact names only — no fuzzy
// matching. If the server renames one, this test goes red on purpose.
const PINNED_TOOLS = [
  'list_tables_for_base',
  'list_records_for_table',
  'create_records_for_table',
  'update_records_for_table',
  'delete_records_for_table',
];

const HAS_KEYS = !!process.env.AIRTABLE_API_KEY && !!process.env.AIRTABLE_BASE_ID;
if (!HAS_KEYS) {
  console.warn('[skip] AIRTABLE_API_KEY or AIRTABLE_BASE_ID unset — Airtable MCP suite skipped');
}

describe('Airtable MCP — missing env (always runs)', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('throws a clear, actionable error naming AIRTABLE_API_KEY when it is missing', async () => {
    vi.stubEnv('AIRTABLE_API_KEY', '');
    await expect(getAirtableMcp()).rejects.toThrow(/AIRTABLE_API_KEY/);
  });

  it('throws a clear, actionable error naming AIRTABLE_BASE_ID when it is missing', async () => {
    vi.stubEnv('AIRTABLE_BASE_ID', '');
    await expect(getAirtableMcp()).rejects.toThrow(/AIRTABLE_BASE_ID/);
  });
});

describe.skipIf(!HAS_KEYS)('Airtable MCP — real connector', () => {
  let client: Awaited<ReturnType<typeof getAirtableMcp>> | undefined;

  afterEach(async () => {
    await client?.close();
    client = undefined;
  });

  it('connects to the hosted Airtable MCP server using AIRTABLE_API_KEY', async () => {
    client = await getAirtableMcp();
    expect(client).toBeDefined();
  });

  it('discovers the exact tool names pinned in PRD §12.3', async () => {
    client = await getAirtableMcp();
    const tools = await client.tools();
    const names = Object.keys(tools);
    for (const name of PINNED_TOOLS) {
      expect(names).toContain(name);
    }
  });

  it('closes cleanly via close()', async () => {
    client = await getAirtableMcp();
    await expect(client.close()).resolves.toBeUndefined();
    client = undefined;
  });
});
