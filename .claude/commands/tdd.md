Run the test suite with `npm test` (never `npx vitest` — see PRD §16.2).

Then report per CLAUDE.md's "TDD report style":
- Read the vitest output, not just the exit code. Skipped suites are a yellow flag, not green.
- Green as expected → one sentence, then suggest a commit.
- Red → summarize each failure (test name, assertion, likely cause) and fix before moving on.
