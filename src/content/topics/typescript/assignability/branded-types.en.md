## The problem: same shape, different meaning

In a structural system `type UserId = string` and `type OrderId = string` are the same type. The compiler will not notice if you swap arguments:

```ts
function transfer(from: AccountId, to: AccountId, amount: Cents) {}
transfer(toId, fromId, 100); // a logic bug, not a type error
```

The same goes for units (seconds and milliseconds), for checked and unchecked strings (an email before and after validation), for escaped and raw HTML. You need a way to make the types incompatible without changing anything at runtime.

## A brand through an intersection

A branded type is an intersection of a base type with an object that has a tag property. No runtime value has that property, so a plain string is not assignable to the brand:

```ts
type Brand<T, B extends string> = T & { readonly __brand: B };

type UserId = Brand<string, 'UserId'>;
type OrderId = Brand<string, 'OrderId'>;

function loadOrder(id: OrderId) {}

const raw = 'o-1';
loadOrder(raw);              // Error: string is not assignable to OrderId
loadOrder(raw as OrderId);   // ok, but it is an assertion
```

`OrderId` is still a string: it can be passed where `string` is expected, and you can call `.length` and `.startsWith` on it. Brands are erased: in JavaScript it is an ordinary string.

## A validating constructor

An `as OrderId` assertion in every place guarantees nothing. The right approach is a single function that checks the value and only then hands out the brand:

```ts
type Email = Brand<string, 'Email'>;

function toEmail(value: string): Email {
  const normalized = value.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
    throw new TypeError(`Invalid email: ${value}`);
  }
  return normalized as Email;
}

function sendWelcome(to: Email) {}

sendWelcome(toEmail(form.email)); // the type guarantees the check
sendWelcome(form.email);          // Error
```

Now the `Email` type is proof that the check ran. The `as` assertion is hidden in one place, next to the validation. This technique is called "parse, don't validate": instead of a `boolean` check, the function returns a value of a more precise type.

Instead of throwing, the constructor can return a result: `{ ok: true; value: Email } | { ok: false; error: string }` or `Email | null` — more convenient for forms.

## `unique symbol`

The string tag `__brand` shows up in editor hints and could in theory collide between two libraries. Declaring the tag with a `unique symbol` is more robust:

```ts
declare const brand: unique symbol;

type Branded<T, B> = T & { readonly [brand]: B };

type Seconds = Branded<number, 'Seconds'>;
type Millis = Branded<number, 'Millis'>;
```

`declare const` creates no runtime variable: the symbol exists only for the compiler, and the property cannot be accessed by accident.

## Arithmetic and brands

Operations on a branded number return plain `number`: `seconds * 1000` is a `number`, not `Millis`. That is correct: the compiler cannot know whether an operation preserves the meaning. Converting between units goes through a function: `const toMillis = (s: Seconds) => (s * 1000) as Millis`.

## Approaches compared

| Approach | Type isolation | Runtime cost | Downside |
|---|---|---|---|
| Alias `type Id = string` | none | none | types are interchangeable |
| Brand via intersection | yes | none | needs a constructor with `as` |
| Wrapper class `class Id { constructor(readonly value: string) {} }` | yes (with `private`) | an object per value | must unwrap `.value`, harder to serialize |
| String enum | yes | an enum object | only a finite set of values |

## Interview questions

- Why do you need branded types when aliases exist?
- Why can't an unbranded value be assigned to a branded type, while the reverse works?
- Where in the code should the `as Brand` assertion live, and why only there?
- What does `unique symbol` give compared with a string tag?
