## Tools are an interface for a model

Anthropic calls the tool layer the **agent-computer interface (ACI)** and recommends investing as much effort in it as teams usually invest in human-computer interfaces. On their SWE-bench agent they report spending more time optimising tools than the overall prompt. A model picks a tool and fills its arguments from the name, the description and the schema alone — that text *is* the documentation, and every ambiguity in it becomes a wrong call.

## What makes a schema hard to misuse

```js
const tool = {
  name: 'tickets_search',
  description:
    'Search support tickets by text and status. Use it to find existing tickets before creating a new one. ' +
    'Returns at most `limit` tickets, newest first, each with id, title, status and updated_at. ' +
    'Does not return ticket comments; call tickets_get for those.',
  input_schema: {
    type: 'object',
    properties: {
      query: { type: 'string', description: 'Free-text search, e.g. "refund not received".' },
      status: { type: 'string', enum: ['open', 'pending', 'closed'], description: 'Filter by status. Omit to search all.' },
      limit: { type: 'integer', minimum: 1, maximum: 50, description: 'Max results, default 10.' },
    },
    required: ['query'],
    additionalProperties: false,
  },
};
```

| Technique | Why it reduces errors |
|---|---|
| Namespaced, specific names (`tickets_search`, not `search`) | Selection stays unambiguous when there are 40 tools |
| Description: what, when to use, when not, what it returns, limits | The docs call detailed descriptions by far the most important factor; aim for at least 3–4 sentences |
| `enum` for closed sets | The model cannot invent `"in-progress"` |
| `required` and `additionalProperties: false` | Missing and made-up fields are detectable |
| `minimum`/`maximum`, formats in descriptions | Out-of-range values are caught before execution |
| `input_examples` for complex inputs | Shows nested shapes and optional fields in use |
| `strict: true` | Tool inputs follow the schema |

## Poka-yoke: make mistakes impossible

Poka-yoke is a manufacturing term for designs that prevent mistakes. Anthropic's example: the model made errors with relative file paths after it changed directory, so the tool started requiring **absolute paths** — and the errors disappeared. Similar moves:

- accept a stable id (`ticket_id`) rather than a title the model must spell exactly;
- replace a free-form `sql` string with structured filters when you do not need arbitrary queries;
- make destructive operations separate tools (`files_delete`) so permissions can target them;
- use a `dry_run` flag or a two-step `plan` → `apply` for wide changes.

## Format the model can produce

The same appendix gives three rules for argument and output formats: give the model enough tokens to think before it commits; keep formats close to what appears naturally in text on the internet; avoid formatting overhead such as counting lines for a diff header or escaping code inside JSON. Writing a whole file as a JSON string requires escaping every quote and newline — a common source of broken arguments.

## How many tools

Fewer, more capable tools reduce selection ambiguity. The docs suggest consolidating related operations (one tool with an `action` parameter instead of `create_pr`, `review_pr`, `merge_pr`). Overlapping tools are the classic failure: if a human cannot say which of two tools to use, neither can the model. With hundreds of tools, load them on demand (tool search) instead of putting every schema into the window.

## Results are part of the design

What a tool returns enters the context. Return high-signal fields and stable identifiers, not opaque internal references; paginate or truncate large results and say so ("showing 10 of 2,431; refine the query"); make errors instructive ("status must be one of open, pending, closed").

## Validate anyway

Even with a good schema and `strict`, the harness should validate arguments before execution: the model can still send a value that is valid JSON but wrong for your domain, and a schema does not know your business rules. A validator that returns precise error paths (`/limit: must be <= 50`) turns a failed call into a quick self-correction.

## Interview questions

- What makes a tool description good? Rewrite "Gets data" into a useful one.
- Give two poka-yoke changes for a file-editing tool.
- Why can too many overlapping tools hurt more than a missing tool?
- Why is "write the whole file as a JSON string argument" a poor format for a model?
- If the API already supports strict schemas, why validate arguments in the harness?
