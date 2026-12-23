# Exam First

**Agree with the client on what "correct" means. Then build the agent until it passes.**

## The problem

A shipping company gets price requests by message: *"Fragile vase, 4 kg, to Rivera. How much?"* Only Marta can answer. She reads each message, opens her spreadsheet and applies rules that live in her head. When Marta is away, customers wait.

## The agent

The agent does that work. It **reads the message, fills in Marta's form and answers with the price from her rules**. If something is missing, it asks. If the box contains a battery or a liquid, it sends the request to a person.

[![One app, two ways to work: chat and form](docs/screen.png)](https://lecturas-ia.vercel.app/lateam/demo/)

**[Try it in your browser](https://lecturas-ia.vercel.app/lateam/demo/)**. The form is still there: people can work by hand or ask the agent, and both use the same rules.

## Why the exam comes first

Before building, we take 20 requests that Marta already solved. She confirms each correct answer. **That is the exam.** The client keeps it, together with the agent, to check that everything still works after each change.

> Marta, the company, the cities and the prices are fictional.

## The result

| Version | Exam agreed with the client | Surprise cases | Can it go live? |
|---|---|---|---|
| v1: keywords | 14/20 | 2/7 | No |
| v2: more patterns | 19/20 | 2/7 | No |
| v3: understands "not fragile" | **20/20** | **2/7** | **No** |
| v4: reads with AI | 17/20 | **5/7** | No |

Version 3 looks perfect until someone writes "6 kg of paint" or "a 4-kilo box". **The exam stopped a release that a demo would have approved.** See the [full report](reports/latest.md).

Version 4 reads with AI. It understands "a 4-kilo box", pounds and porcelain, but sometimes it answered the customer ("I am sorry...") instead of filling in the form. Those requests went to a person: no price was invented.

Version 5 fixes that cause and is the one in the [browser demo](https://lecturas-ia.vercel.app/lateam/demo/). **It has not taken the exam yet.** It also needs new surprise cases, because these ones helped to improve it.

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

1. [The exam](exam/README.md): the 20 cases a client can read and approve.
2. The surprise cases, on the same page: 7 cases written after version 3, to check it with messages it was not built for.
3. [AGENTS.md](AGENTS.md): the rules my coding agents follow.
4. [docs/how-we-certify.md](docs/how-we-certify.md): how I certify agents, tool by tool.
5. [docs/review.md](docs/review.md): how I review what the agents produce.
6. [docs/runbook.md](docs/runbook.md): what the next engineer needs.

## Run it

The easiest way is the [screen in your browser](https://lecturas-ia.vercel.app/lateam/demo/). To run the code on your computer, download the repository, open a terminal in its folder and use Node 22.18 or later. The exam and the tests need no packages and no key.

```
npm run exam
npm test
```

The AI scores come from [recorded answers](reports/v4-recording.json), so you can repeat them without a key. One run per case; a real certification repeats each case, because AI can answer differently each time.

## What this is not

It is a small sample, not a product. Twenty-seven cases show the method; a real project needs more, taken from real messages with permission.

---

Built by [José Castillo](https://www.linkedin.com/in/jose-castillo-ruiz-15078b21a/) with Claude Code. I direct the agents, review their work and answer for the result.
