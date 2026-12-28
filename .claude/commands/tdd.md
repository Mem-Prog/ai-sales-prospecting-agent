Run `npm test` — the only supported entry point (PRD §16.2). Never `npx vitest`.

Then report to the user in plain English. Read the vitest output, not just the exit code.

**If everything passed** (no failures, no skipped suites): say `All green — N tests passed, nothing else.` where N is the passing count. Nothing more.

**If anything failed**, give one sentence that picks exactly one of these categories, then stop. Do not propose a fix.

- **Expected TDD red** — the test asserts on a function, export, or shape that isn't built yet (for example a file is still an empty placeholder, or the import fails). Say so and that the work is on track.
- **Regression** — a test that passed before is now failing because of a recent code change. Name the test and the most likely culprit change (check `git log -3 --stat` and `git diff HEAD~1 -- src` to find it).
- **Test bug** — the test itself was just edited and asserts something wrong. Name the test and the assertion that looks wrong.

Also flag any suite that was skipped (`x skipped` with `x > 0`) as a yellow flag, not green.
