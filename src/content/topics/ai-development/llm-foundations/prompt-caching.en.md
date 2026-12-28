## Why caching matters for agents

An agent resends almost the same prompt on every step: the same tool definitions, the same system prompt, the same growing history plus one new tool result. Without caching the model re-processes that prefix every time, and you pay full input price for it. **Prompt caching** stores the processed prefix so the next request that starts with exactly the same tokens reads it back at a fraction of the price and with lower latency.

## How a cache entry is addressed

The cache key is the **prefix** of the prompt up to a breakpoint. The prefix is assembled in a fixed order:

```
tools  →  system  →  messages
```

A breakpoint is a `cache_control` marker. You can place up to 4 explicit breakpoints on content blocks, or set a top-level `cache_control` on the request (automatic caching), which puts the breakpoint on the last cacheable block and moves it forward as the conversation grows.

```js
const request = {
  model: 'claude-…',
  tools: [/* stable tool definitions */],
  system: [
    { type: 'text', text: longInstructions, cache_control: { type: 'ephemeral' } },
  ],
  messages: history,
};
```

Hits require the segment to be **100% identical**. When looking for an entry, the system checks a limited number of positions backwards from each breakpoint (the docs state 20), so a breakpoint far after the last cached point may miss; writes happen only at breakpoints.

## Lifetime and minimum size

- The default TTL is **5 minutes**, refreshed for free on every hit. `{"type": "ephemeral", "ttl": "1h"}` gives a 1-hour entry. When mixing TTLs, longer-lived entries must come before shorter ones.
- Below a minimum length the prompt is simply not cached, with no error. The minimum depends on the model (from 512 to 4,096 tokens in the current table), so check the model page.
- An entry becomes available only after the first response starts — firing 10 identical requests in parallel does not make 9 of them hits.

## Pricing and the usage object

Prices are multipliers of the model's base input price:

| Token kind | Multiplier |
|---|---|
| Cache write, 5-minute TTL | 1.25× |
| Cache write, 1-hour TTL | 2× |
| Cache read (hit) | 0.1× by default; some newer models are cheaper (the docs list 0.05× and 0.025×) |
| Uncached input | 1× |
| Output | Output price, unaffected by caching |

The response `usage` splits the input:

- `cache_read_input_tokens` — read from the cache;
- `cache_creation_input_tokens` — written to the cache (with a `cache_creation` breakdown into `ephemeral_5m_input_tokens` and `ephemeral_1h_input_tokens`);
- `input_tokens` — tokens **after the last breakpoint**, not the total.

Total input = `cache_read_input_tokens + cache_creation_input_tokens + input_tokens`. A frequent bug is to treat `input_tokens` as the total and conclude that the prompt "got shorter".

A 1-hour write costs 2× instead of 1.25×, so it pays off only when the gap between requests regularly exceeds 5 minutes — for example an agent that waits for a human or a long-running tool.

## What invalidates the cache

Because the prefix is ordered, a change invalidates its own level and everything after it:

| Change | Invalidates |
|---|---|
| Tool definitions (name, description, schema) | tools, system and messages |
| System prompt text | system and messages |
| `tool_choice`, images added or removed | messages |
| Thinking parameters | messages (on some models more) |

Design rules follow directly: keep tool definitions and the system prompt **stable** (no timestamps or request ids in the system prompt), put volatile content at the end, append to history rather than editing old messages, and do not reorder or regenerate tool definitions between steps.

## Interview questions

- Why does putting the current date in the system prompt destroy the cache hit rate?
- What do `input_tokens`, `cache_creation_input_tokens` and `cache_read_input_tokens` mean, and how do you get the total input?
- When is a 1-hour TTL worth its higher write price?
- Which changes invalidate the whole prefix and which invalidate only the messages?
- Why do parallel identical requests not all hit the cache?
