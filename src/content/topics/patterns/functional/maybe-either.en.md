## Maybe: values that may be missing

Frontend data is full of holes: an optional field from the API, a user who is not logged in, an element not found by `find`. The usual answer is defensive `if (x != null)` at every step. **Maybe** puts the "might be missing" into the container, so each step is written as if the value were there.

```js
const Just = (x) => ({ map: (f) => Maybe.of(f(x)), chain: (f) => f(x), getOrElse: () => x, isNothing: false });
const Nothing = () => ({ map: () => Nothing(), chain: () => Nothing(), getOrElse: (d) => d, isNothing: true });
const Maybe = { of: (x) => (x === null || x === undefined ? Nothing() : Just(x)) };

const city = (user) =>
  Maybe.of(user)
    .map((u) => u.address)
    .map((a) => a.city)
    .map((c) => c.toUpperCase())
    .getOrElse('Unknown');

city({ address: { city: 'Riga' } }); // 'RIGA'
city({});                            // 'Unknown' — no TypeError
city(null);                          // 'Unknown'
```

`map` on `Nothing` does nothing, so the chain short-circuits at the first missing value. In the Mostly Adequate Guide's terms, `Maybe` is a functor whose shape is "present / absent".

**Optional chaining** (`user?.address?.city ?? 'Unknown'`) covers the simplest case natively, and you should use it for plain property access. Maybe earns its place when the steps are **functions** (parsing, lookups) that may fail, when you want to pass "maybe a value" around as a first-class thing, or compose steps with `chain`.

## `chain` (flatMap)

If a step itself returns a Maybe — say `findUser(id)` → Maybe — then `map` would produce `Maybe(Maybe(user))`. `chain` maps and flattens one level:

```js
const findUser = (id) => Maybe.of(users.find((u) => u.id === id));
const managerName = (id) =>
  findUser(id)
    .chain((u) => findUser(u.managerId))   // Maybe, not Maybe(Maybe)
    .map((m) => m.name)
    .getOrElse('—');
```

## Either: failures with a reason

Maybe says *that* something is missing, not *why*. **Either** has two cases: `Right(value)` for success and `Left(error)` for failure. `map` and `chain` work on `Right` and skip `Left`, which carries the first error to the end. `fold(onLeft, onRight)` handles both cases at the edge.

```js
const Right = (x) => ({ map: (f) => Right(f(x)), chain: (f) => f(x), fold: (l, r) => r(x), isLeft: false });
const Left = (e) => ({ map: () => Left(e), chain: () => Left(e), fold: (l) => l(e), isLeft: true });

const parseAge = (s) => (/^\d+$/.test(s) ? Right(Number(s)) : Left('Age must be a number'));
const checkAdult = (n) => (n >= 18 ? Right(n) : Left('Must be 18 or older'));

const validateAge = (input) => parseAge(input).chain(checkAdult);

validateAge('42').fold((e) => `Error: ${e}`, (n) => `OK ${n}`);  // 'OK 42'
validateAge('x').fold((e) => `Error: ${e}`, (n) => `OK ${n}`);   // 'Error: Age must be a number'
validateAge('12').fold((e) => `Error: ${e}`, (n) => `OK ${n}`);  // 'Error: Must be 18 or older'
```

## Either vs exceptions

| | `throw` / `try…catch` | Either |
|---|---|---|
| Visible in the signature | no | yes (`Either<Error, T>`) |
| Control flow | non-local jump | ordinary return value |
| Composition | try blocks around steps | `chain` |
| Forgetting to handle | uncaught error at runtime | the value is wrapped; you must `fold` to get it |
| Async | rejected promises | `TaskEither` / `Result` in libraries |

Exceptions are still right for truly exceptional situations (bugs, out-of-memory). Either fits **expected** failures: validation, parsing, "not found", business rule violations. TypeScript ecosystems express it as `Result<T, E>` (neverthrow), `Either` in fp-ts and Effect; discriminated unions like `{ ok: true, value } | { ok: false, error }` are the lightweight version.

Note: `chain` stops at the **first** error. For forms where you want **all** errors at once, use an applicative "Validation" that accumulates `Left`s, or simply run independent validators and collect messages.

## Interview questions

- What problem does Maybe solve, and when is optional chaining enough?
- What is the difference between `map` and `chain` on Maybe?
- How does Either carry an error through a pipeline, and what does `fold` do?
- When would you prefer Either over exceptions, and why does `chain` report only the first error?
