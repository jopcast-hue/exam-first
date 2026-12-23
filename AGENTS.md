# Rules for coding agents

These rules apply to every agent that works in this repository.

## Before you write

1. Read `exam/agreed.json`. It says what "correct" means.
2. Say which files you will change. One agent per area at a time:

| Area | Files |
|---|---|
| Rules | `src/rules.ts`, `test/rules.test.ts` |
| Readers | `src/readers/`, `test/ai.test.ts` |
| Exam | `src/exam.ts`, `src/cli.ts`, `test/exam.test.ts` |
| Screen | `demo/template.html`, `demo/build.ts`, `test/demo.test.ts` |

## Limits

- **Never change an expected answer to make a version pass.** Only the client can change what is correct.
- **Do not open `exam/surprise.json` while you work on a reader.** If you saw it, say so. The cases must be replaced.
- Prices are calculated only in `src/rules.ts`. A model never calculates or states a price by itself.
- The form and the chat use the same rules. Never copy a rule into the screen.
- If something fails, the request goes to a person. Do not hide errors and do not guess.
- No real customer data, keys or passwords. Not in code, tests or reports.
- Never edit a recording in `reports/`. It is what the AI really answered.
- Ask before you add a dependency.

## Before you say "done"

- Run `npm run typecheck`, `npm test` and `npm run exam`. If you changed `src/` or the screen, run `npm run demo` first.
- Report the real result, including what failed or was not tested. "It should work" is not a result.
- A different agent reviews the change with `docs/review.md`. A person approves it.
