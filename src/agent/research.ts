import { generateText } from 'ai';
import { anthropic } from '@ai-sdk/anthropic';

// PRD §14.2: the model is a project constant, inlined at the call site.
// Seed stage (PRD §16.1 researchCompany seed): plain generateText, no tools,
// no system prompt, no structurer.
export async function researchCompany(companyName: string): Promise<string> {
  const { text } = await generateText({
    model: anthropic('claude-haiku-4-5'),
    prompt: `Research the company ${companyName}.`,
  });
  return text;
}
