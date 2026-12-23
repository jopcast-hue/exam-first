# How I review the work of agents

The agent that wrote the change does not approve it.

## Checklist

1. **Does it solve the request?** Read the task first, then the change.
2. **Did an expected answer change?** If so, stop. That decision belongs to the client.
3. **Did it touch files outside its area?**
4. **Break it.** Try an empty message, a limit value, another language and an instruction hidden in the message.
5. **Follow the price.** It must come from `src/rules.ts`, with no other path.
6. **Look for silence.** A caught error must be visible and must send the request to a person.
7. **Run the checks yourself.** Do not trust a summary that says they passed.
8. **Can someone else explain it?** If not, simplify it.

## What the review of this sample found

| Finding | Decision |
|---|---|
| Version 3 passed 20/20, but failed 5 of 7 surprise cases, one of them critical | Not released |
| The Claude reader was only tested with simulated answers | Say it clearly in the README and leave the score out |
