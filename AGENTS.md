# TA Prep — content authoring contract

A React app (Vite, React 19, Redux Toolkit, redux-observable/RxJS, CSS Modules) for technical assessment preparation.
Content lives in `src/content/topics/`; everything else is the app.

```bash
export PATH=$HOME/.nvm/versions/node/v24.13.1/bin:$PATH   # Node 24
npm run dev                                   # http://localhost:5173
npx vitest run src/content -t <topicId>       # validate one topic (structure, questions, every task)
npm test                                      # all tests
npx tsc --noEmit                              # typecheck
```

## Layout

```
src/content/topics/<topicId>/index.ts                     topic: imports its sections in order
src/content/topics/<topicId>/<sectionId>/section.ts       export const <camelCaseSectionId>: SectionDef
src/content/topics/<topicId>/<sectionId>/<articleId>.ru.md
src/content/topics/<topicId>/<sectionId>/<articleId>.en.md
```

- Types: `src/content/types.ts`. Reference section: `src/content/topics/javascript/scope-closures/` — copy its shape.
- The page renders the article title; a body starts with `## ` sections, never `#`.
- An article body is found by path: the `.md` file name must equal the article `id`.
- Ids are kebab-case (`event-loop`), unique among siblings. Question and task ids are unique within their owner
  (article, section or topic); the app keys them `<owner path>:<id>`.

## Levels

The app builds tests and task lists for an article, a section, a topic and everything, by collecting what is
declared at that level and below. So:

- article `quiz`/`tasks` — about that article only;
- section `quiz`/`tasks` — questions and tasks that combine several articles of the section;
- topic `quiz`/`tasks` (in `index.ts`) — ones that combine several sections.

## Writing

- Both languages are complete and natural. Russian is written as Russian prose, not a transliteration; established
  technical terms stay in English (`event loop`, `closure` may be introduced as «замыкание (closure)»).
- An article explains the mechanism, shows code, compares alternatives in a table where it helps, and ends with
  `## Что спрашивают на собеседовании` / `## Interview questions`.
- `sources` link the official documentation the article is based on.

## Questions (`QuestionDef`)

- ✅ One unambiguous correct reading; plausible distractors; code snippets in fenced blocks inside `prompt`.
- ✅ `explanation` says why the answer is right and why the tempting wrong option is wrong.
- ✅ Mix `single` and `multiple`; `single` has exactly one `correct` id, `multiple` at least one and not all.
- ✅ Option text that is code or a number is a plain string (`'`3 3 3`'`); prose is `{ ru, en }`.
- ❌ "All of the above", trick wording, questions whose answer depends on an unstated version or runtime.

## Tasks (`TaskDef`) and the sandbox

The sandbox runs `starter`/the user's code plus `tests` in a Web Worker: no DOM, no Node APIs (`fs`, `http`,
`Buffer`, `process`), 3 s per test, 10 s per run.

- `language: 'javascript' | 'typescript'` — code and tests run in one scope: tests call the functions the code declares.
  TypeScript types are stripped, not checked: test behaviour at runtime, and check required constructs through
  `source` (e.g. `expect(source).toMatch(/infer\s+\w+/)`) when the task is about a type-level technique.
- `language: 'text'` with `syntax` (`dockerfile`, `nginx`, `yaml`, `bash`, `json`, `http`, `css`, `sql`) — only the
  tests run; they inspect the raw text in `source` with regular expressions.

Test API available as globals:

| Name | Meaning |
|---|---|
| `test(name, fn)` / `it` | register a test; `fn` may be async |
| `describe(name, fn)` | group names |
| `expect(value)` | `toBe`, `toEqual`, `toStrictEqual`, `toMatchObject`, `toBeTruthy`, `toBeFalsy`, `toBeNull`, `toBeUndefined`, `toBeDefined`, `toBeNaN`, `toBeTypeOf`, `toBeInstanceOf`, `toContain`, `toContainEqual`, `toHaveLength`, `toHaveProperty(path, value?)`, `toMatch`, `toBeGreaterThan(OrEqual)`, `toBeLessThan(OrEqual)`, `toBeCloseTo`, `toThrow(string \| RegExp \| ErrorClass)`, `toHaveBeenCalled`, `toHaveBeenCalledTimes`, `toHaveBeenCalledWith`; `.not`, `.resolves`, `.rejects` |
| `fn(impl?)` | mock function: `.calls`, `.mock.calls`, `.mockImplementation`, `.mockReturnValue` |
| `sleep(ms)` | promise timer |
| `source` | the user's code as text |
| `console` | captured and shown to the user |

`import` works for `rxjs`, `rxjs/operators`, `rxjs/testing` (`TestScheduler` for marble tests), `@reduxjs/toolkit`,
`redux`, `reselect` (all three map to Redux Toolkit) and `redux-observable`.

- ✅ `solution` passes every test; `starter` fails at least one (the content test enforces both).
- ✅ Tests are deterministic and fast: `sleep` at most ~100 ms, no randomness without a seed.
- ✅ The description states the exact function name and signature the tests call.
- ✅ Starter, solution and tests are TS template literals or strings: escape `` ` `` as `` \` `` and `${` as `\${`
  inside template literals.
- ✅ The starter returns or throws quickly. The content test runs it in the Vitest process, where a synchronous endless
  loop or an infinite spread cannot be interrupted, and an unhandled rejection fails the run.
- ❌ Tests that only check that a function exists; a starter that already passes.
