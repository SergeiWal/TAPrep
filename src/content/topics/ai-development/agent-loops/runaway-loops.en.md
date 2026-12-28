## What a runaway loop looks like

A runaway loop is an agent that keeps acting without progress. A step budget eventually stops it, but only after it has burned the whole budget. Typical shapes:

- **Exact repetition** — the same tool with the same arguments: `read_file("config.ts")` for the tenth time, because the result is pushed out of the context or the model does not trust it.
- **Near repetition** — the same call with cosmetic differences: different key order, extra spaces, `limit: 10` vs `limit: 11`.
- **Oscillation** — A → B → A → B: edit a file, the test fails, revert, the test fails differently, edit again.
- **Futile retries** — calling a tool that returns the same error every time (`403`, "file not found") without changing anything.

The causes are usually in the harness, not the model: the observation is truncated or vague ("error"), the tool result is not in the context anymore after compaction, or the tool description does not say what to do when the result is empty.

## Detection by a canonical signature

The basic technique: turn each call into a **signature** — the tool name plus the arguments in a canonical form — and count how many times it occurs within a sliding window of recent calls.

```js
function canonicalize(value) {
  if (Array.isArray(value)) return `[${value.map(canonicalize).join(',')}]`;
  if (value && typeof value === 'object') {
    const keys = Object.keys(value).sort();
    return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalize(value[k])}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

const signature = (name, args) => `${name}:${canonicalize(args)}`;
```

Plain `JSON.stringify` is not enough: `{ a: 1, b: 2 }` and `{ b: 2, a: 1 }` give different strings, although the call is the same. Normalisation can go further — trim strings, lowercase paths, round numbers — but each step is a trade-off: too aggressive a normalisation flags legitimate calls as repeats (reading page 1 and page 2 of a search).

Why a window and not the whole history? Reading the same file at step 3 and step 40, after it was edited, is normal. Five identical calls in the last eight steps is not.

Oscillation is caught the same way: an A-B-A-B pattern means each signature repeats in the window, just with a stride of two. A complementary check is a **result hash**: if the same call returned the same result as before, the repeat brought no new information.

## What to do when a loop is detected

Hard-stopping at the first repeat is too harsh; a graded response works better:

| Level | Action |
|---|---|
| 1st repeat over the threshold | Inject a message into the context: "you already called X with these arguments, the result was …; try a different approach" |
| Continuing | Block the specific signature: the tool returns an error without running |
| Still continuing | Stop the loop with status `loop_detected` and the trace, escalate to a person |

The first level is often enough: the model simply did not notice it was repeating itself. The injected message must be specific — the call and its previous result — not a generic "don't loop".

## Prevention in the harness

- **Informative errors**: "file `src/a.ts` not found; similar files: `src/app.ts`" instead of "not found". A vague error invites a retry.
- **Idempotent tools and cached reads**: repeated reads cost nothing to the external system.
- **Short memory of what was tried**: a progress list ("tried: X, Y; did not help") pinned in the context so it survives compaction.
- **A per-tool limit**: no more than N calls to the paid search per run.
- **Progress metrics**: if the number of passing tests has not grown in K iterations, the loop is stalled, even if the calls differ.

## Interview questions

- What kinds of runaway loops do you know and what causes them?
- Why is `JSON.stringify` not suitable for a call signature?
- Why count repeats in a window instead of the whole history?
- What would you do on the first detection: stop, warn or block?
- How do tool error messages influence looping?
