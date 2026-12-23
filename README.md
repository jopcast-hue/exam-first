# Exam First

**Agree on the exam with the client first. Then build the agent until it passes.**

A client often has a process that only one person understands. In this example, Marta is the only one who can turn a customer message into a shipping price. On day one, we take 20 requests she already solved and turn them into an exam. The agent is ready only when it passes. At the end, the client keeps the agent **and the exam**.

> Marta, the company, the cities and the prices are fictional.

## The result

| Version | Exam agreed with the client | Surprise cases | Can it go live? |
|---|---|---|---|
| v1: keywords | 14/20 | 2/7 | No |
| v2: more patterns | 19/20 | 2/7 | No |
| v3: understands "not fragile" | **20/20** | **2/7** | **No** |

Version 3 looks perfect until someone writes "6 kg of paint" or "a 4-kilo box". **The exam stopped a release that a demo would have approved.** See the [full report](reports/latest.md).

The next version reads the message with Claude. That reader is written and its error handling is tested, but **its score is not here yet because it has not been run with a real key**.

## How it works

```
message → reader → Marta's rules → reply → price check
          (AI)       (code)
```

- **The reader only reads.** It fills in a form: city, weight, size, boxes, fragile, restricted. It never sees a price.
- **The rules decide.** Prices are calculated in [code](src/rules.ts), so the same request always gets the same price.
- **The agent only states what a tool returned.** A price that did not come from the rules is [blocked](src/agent.ts).
- **When in doubt, a person answers.** An error, a restricted item or an unknown city never gets an invented price.

## A five-minute tour

1. [exam/agreed.json](exam/agreed.json): the 20 cases a client can read and approve.
2. [exam/surprise.json](exam/surprise.json): 7 cases written after version 3, to check it with messages it was not built for.
3. [AGENTS.md](AGENTS.md): the rules my coding agents follow.
4. [docs/how-we-certify.md](docs/how-we-certify.md): how I certify agents, tool by tool.
5. [docs/review.md](docs/review.md): how I review what the agents produce.
6. [docs/runbook.md](docs/runbook.md): what the next engineer needs.

## Run it

Node 22.18 or later. No packages and no key are needed for the exam and the tests.

```
npm run exam
npm test
```

To add the Claude reader, set `ANTHROPIC_API_KEY` in your environment and run `npm run exam -- --claude`. Each case runs three times, because a model can answer differently each time.

## What this is not

It is a small sample, not a product. Twenty-seven cases show the method; a real project needs more, taken from real messages with permission.

---

Built by [José Castillo](https://www.linkedin.com/in/jose-castillo-ruiz-15078b21a/) with Claude Code. I direct the agents, review their work and answer for the result.
