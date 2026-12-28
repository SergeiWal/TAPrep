## Where parallel calls come from

Modern model APIs let a model request several tools in one turn. In the Claude Messages API, an assistant message can hold several `tool_use` blocks; the harness runs them and returns all the `tool_result` blocks, each with its `tool_use_id`, in the next user message. Parallel use can be switched off with the `disable_parallel_tool_use` flag in `tool_choice`.

The harness chooses how to execute such a batch: one by one or concurrently. Concurrency cuts latency — five independent searches take as long as the slowest one, not the sum — but it is only safe when the calls really are independent.

## Independence and conflicts

Two calls **conflict** when they touch the same resource and at least one of them changes it:

| First call | Second call | Same resource | Can run together? |
|---|---|---|---|
| read | read | yes | Yes |
| read | write | yes | No: the read may see the old or the new state |
| write | write | yes | No: the final state depends on who finishes last |
| write | write | no | Yes |

The model writes the calls in an order that reflects its intent: "write the file, then run the tests". If the harness runs them concurrently, the tests may run against the old file — a classic race. So the order of conflicting calls must be preserved, while non-conflicting calls are free to run in parallel.

## Planning batches

A simple and correct rule: each call goes into the earliest batch that comes after every batch holding an earlier call it conflicts with.

```js
function planBatches(calls) {
  const level = [];
  calls.forEach((call, i) => {
    let lvl = 0;
    for (let j = 0; j < i; j++) {
      const other = calls[j];
      const conflict = other.resource === call.resource && (other.mode === 'write' || call.mode === 'write');
      if (conflict) lvl = Math.max(lvl, level[j] + 1);
    }
    level[i] = lvl;
  });
  const batches = [];
  calls.forEach((call, i) => (batches[level[i]] ??= []).push(call.id));
  return batches;
}
```

Batches run one after another; inside a batch the calls run with `Promise.all`. The harness needs to know the access mode of each tool: put it in the tool definition (`readOnly: true`) rather than guessing from the name. A conservative default — "unknown means write" — is safer than an optimistic one.

## Ordering of results

Calls finish in arbitrary order, and the results must still be returned in a predictable way:

- each result is bound to its call by an id (`tool_use_id`), never by position in the completion order;
- the result list is assembled in the order of the original calls, so the trace is reproducible from run to run;
- one failed call does not cancel the batch: its result is an error (`is_error: true`) and the others are returned as usual. `Promise.allSettled` fits better than `Promise.all` here.

```js
const settled = await Promise.allSettled(batch.map((call) => run(call)));
const results = batch.map((call, i) =>
  settled[i].status === 'fulfilled'
    ? { id: call.id, content: settled[i].value }
    : { id: call.id, content: String(settled[i].reason), isError: true });
```

## Other race risks

- **Shared external state**: two "independent" API calls can hit the same rate limit; add a concurrency cap.
- **Hidden dependencies**: `git checkout` and `read_file` touch the same working tree even though their parameters do not mention the same file. Model the resource at the right granularity — sometimes "the whole repository".
- **Side effects that are not idempotent**: sending an email or a payment must never run twice because of a retry inside a parallel batch.
- **Context size**: ten parallel results arrive at once and can overflow the context; truncate each result separately.

## Sequential is sometimes better

Parallelism pays off for independent reads: searching several sources, reading several files, querying several services. For chains where each step needs the previous result — find the file, read it, edit it — parallelism does not apply at all, and forcing it makes the model guess the arguments of later steps.

## Interview questions

- When are two tool calls safe to run concurrently?
- How do you preserve the order the model intended while still parallelising?
- How should the results of a parallel batch be returned to the model?
- What happens to the batch when one call fails?
- Name races that are not visible from the tool parameters.
