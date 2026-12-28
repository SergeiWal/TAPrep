## The round trip

A model never runs code itself. With tool use (also called function calling) the model only *asks* for a call, and your application decides whether and how to run it. In the Claude Messages API one round trip looks like this:

1. The request carries `tools`: each user-defined tool has a `name`, a `description` and an `input_schema` (a JSON Schema object for its arguments).
2. The model answers with `stop_reason: "tool_use"` and one or more `tool_use` content blocks. Each block has an `id`, the tool `name` and an `input` object.
3. Your code runs every requested tool, appends the assistant response **unchanged** to the history and adds a `user` message with one `tool_result` block per `tool_use` block.
4. You call the API again with the same `tools`. If the new `stop_reason` is `tool_use` again, repeat; otherwise the turn is finished (`end_turn`, `max_tokens` and so on).

```js
const response = {
  stop_reason: 'tool_use',
  content: [
    { type: 'text', text: 'Checking the weather.' },
    { type: 'tool_use', id: 'toolu_01', name: 'get_weather', input: { location: 'Berlin' } },
  ],
};

const next = {
  role: 'user',
  content: [{ type: 'tool_result', tool_use_id: 'toolu_01', content: '15 °C, cloudy' }],
};
```

## Pairing rules

The API is strict about the shape of the history, and most "mysterious" 400 errors come from breaking it:

- every `tool_use` block needs a `tool_result` with the same `tool_use_id`, **even if the tool failed**;
- the results go into the very next `user` message — nothing may sit between the assistant `tool_use` message and the results;
- inside that user message all `tool_result` blocks come **first**; any text goes after them.

There is no separate `tool` role, as in some other APIs: results travel inside an ordinary `user` message.

## Errors are data for the model

When a tool throws, times out or receives invalid arguments, do not crash the loop and do not drop the call. Send a `tool_result` with `is_error: true` and an instructive message: what went wrong and what to try next. The model can then retry with fixed arguments or explain the problem to the user. Because the model may retry, the harness must cap retries.

```js
{ type: 'tool_result', tool_use_id: 'toolu_02', is_error: true,
  content: "Missing required 'location'. Pass a city name, e.g. 'Berlin'." }
```

## Parallel tool use and `tool_choice`

One response may contain several `tool_use` blocks — independent calls the model wants at once. The harness may run them concurrently, but must answer all of them in one user message. Setting `disable_parallel_tool_use: true` inside `tool_choice` limits the model to at most one call per turn.

`tool_choice` controls whether a call is required:

| Value | Meaning |
|---|---|
| `{"type": "auto"}` | The model decides; default when tools are present |
| `{"type": "any"}` | Must call some tool, the model picks which |
| `{"type": "tool", "name": "x"}` | Must call tool `x` |
| `{"type": "none"}` | Must not call tools |

A forced call (`any` / `tool`) starts directly with the `tool_use` block, without explanatory text. Support for forced calls varies by model — the current docs list models that reject it with a 400 — so `auto` plus a prompt instruction or `strict: true` (inputs that follow the schema) is the portable alternative.

## Client tools vs server tools

**Client tools** (your functions, plus Anthropic-schema tools such as `bash` and `text_editor`) run in your application. **Server tools** (`web_search`, `web_fetch`, `code_execution`) run on Anthropic's infrastructure; their results arrive in the same response and you do not send `tool_result` for them.

## Security note

Tool results often contain text from outside your control: web pages, emails, third-party APIs. Treat it as untrusted. Keep it inside `tool_result` blocks rather than pasting it into the system prompt, so it stays marked as data — and never let a result alone authorize a dangerous action.

## Interview questions

- Walk through one tool-use round trip: which blocks appear and in which messages?
- Why must a failed tool still get a `tool_result`, and what should its content say?
- What breaks if you put a text block before the `tool_result` blocks, or insert a message between the call and the results?
- When would you disable parallel tool use, and what risks does parallel execution add?
- How do `auto`, `any`, `tool` and `none` differ, and what is the alternative when a model does not support forced calls?
