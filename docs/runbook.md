# Runbook

For the engineer who takes over.

## Change a price or a city

1. Edit `src/rules.ts`.
2. Ask the client for the new expected answers and update `exam/agreed.json`.
3. Run `npm test` and `npm run exam`.

## A customer got a wrong answer

1. Save the message without personal data.
2. Ask the client for the correct answer and add the case to `exam/agreed.json`. It should fail.
3. Fix the reader or the rules until every case passes.

## Change the model

Run `npm run exam -- --claude` with the new model in `src/readers/claude.ts` and compare the report with the last one. Do not switch if a critical case fails.

## Too many requests go to a person

| Reason | What to check |
|---|---|
| `reader_failed` | The key, the API status and the error shown by the exam |
| `unknown_city` | Is it a new city or a spelling the reader misses? |
| `restricted` | Is the reader too careful? Review real messages with the client |

## Limits today

- The surprise cases are visible in this repository. After someone uses them to improve a reader, write new ones.
- There is no connection to email, WhatsApp or a database.
