# How we certify agents

At Agentes IA we treat an agent like a car: it is inspected before it leaves, it gets maintenance, and warnings are not ignored. We call this the **agent workshop**.

## What we certify

We certify **one tool, in one published version of one agent**. "The agent works" is too vague. "Version 9 can register a payment" can be tested.

| Status | Meaning |
|---|---|
| **Certified** | It passed a repeatable exam from the conversation to the correct data in the database. |
| **Checked by hand** | It worked once, with evidence, but there is no repeatable case yet. |
| **Not evaluated** | Nobody has tested it. We do not promise it in a demo. |

## The cycle

1. **Write the case.** A message, the tool that should run and the data that should change.
2. **Run it in a test business.** Never in a real one.
3. **Check the data, not the words.** An agent can say "done" without doing anything.
4. **Repeat it.** A case that fails one time out of three is recorded as unstable, not as passed.
5. **Turn each failure into a case.** The same error should not come back in silence.
6. **Certify again** when the model, the prompt or the tool changes.

## The exam is only one part

| Part | The question it answers |
|---|---|
| **Certification** | Which tools passed, and in which version? |
| **Regression** | Did something that worked stop working? |
| **Limits** | What can the agent never do, and when must a person confirm? |
| **Failures** | How has it failed before, and which case covers that now? |
| **Maintenance** | What do we test again each month, or when the model changes? |
| **Cost** | How much does each agent spend? |

This repository shows the first step of that work: how to get the exam from the person who does the job.

## Two things this has caught

- **A tool that existed but was never offered to the model.** The agent could not use it, and nothing showed an error.
- **A tool that asked for an internal ID the agent could not know.** It now accepts the ticket number that the customer sees.

## What a person decides

Which cases matter, what the correct answer is, and whether a version goes live.
