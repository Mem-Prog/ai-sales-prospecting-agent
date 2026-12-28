import { experimental_createMCPClient } from '@ai-sdk/mcp';

// Opens a client to Airtable's hosted MCP server (PRD §4.2, §12.3). Caller owns the
// lifecycle: call close() in a finally block. Not exposed to the Brain.
export async function getAirtableMcp() {
  const apiKey = process.env.AIRTABLE_API_KEY;
  if (!apiKey) {
    throw new Error('AIRTABLE_API_KEY is not set. Add it to .env (see .env.example).');
  }
  if (!process.env.AIRTABLE_BASE_ID) {
    throw new Error('AIRTABLE_BASE_ID is not set. Add it to .env (see .env.example).');
  }

  return experimental_createMCPClient({
    transport: {
      type: 'http',
      url: 'https://mcp.airtable.com/mcp/',
      headers: { Authorization: `Bearer ${apiKey}` },
    },
  });
}
