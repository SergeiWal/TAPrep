## Strings at the type level

A template literal type is written like a JavaScript template string, but substitutes types instead of values:

```ts
type Greeting = `hello ${string}`;

const a: Greeting = 'hello world'; // ok
const b: Greeting = 'hi world';    // Error
```

You can substitute `string`, `number`, `bigint`, `boolean`, `null`, `undefined` and their literals, as well as unions of them.

## Cross products of unions

If a template contains several unions, the result is every combination:

```ts
type Size = 'sm' | 'md' | 'lg';
type Color = 'primary' | 'danger';

type ButtonClass = `btn-${Size}-${Color}`;
// 'btn-sm-primary' | 'btn-sm-danger' | 'btn-md-primary' | ... — 6 members
```

The number of members is the product of the union sizes. The compiler limits unions to a hundred thousand members, so multiplying large sets is risky.

## Intrinsic string types

Four built-in types change case. They are implemented inside the compiler (intrinsic) and cannot be written by hand:

| Type | Example |
|---|---|
| `Uppercase<'ab'>` | `'AB'` |
| `Lowercase<'AB'>` | `'ab'` |
| `Capitalize<'click'>` | `'Click'` |
| `Uncapitalize<'Click'>` | `'click'` |

Together with mapped types they give typed handler names:

```ts
type Events = { click: MouseEvent; focus: FocusEvent };

type Handlers = {
  [E in keyof Events as `on${Capitalize<E & string>}`]: (event: Events[E]) => void;
};
// { onClick: (event: MouseEvent) => void; onFocus: (event: FocusEvent) => void }
```

## Parsing strings with `infer`

In a conditional type a template acts as a pattern match:

```ts
type Route = '/users/:id/posts/:postId';

type Params<S> = S extends `${string}:${infer P}/${infer Rest}`
  ? P | Params<`/${Rest}`>
  : S extends `${string}:${infer P}`
    ? P
    : never;

type R = Params<Route>; // 'id' | 'postId'
```

Matching rules: an `infer` before a literal takes the shortest substring up to the first occurrence of that literal; the last `infer` in a pattern takes the rest of the string.

With such a type a routing function can require exactly the params that appear in the path:

```ts
declare function buildPath<S extends string>(path: S, params: Record<Params<S>, string>): string;

buildPath('/users/:id', { id: '1' });  // ok
buildPath('/users/:id', {});           // Error: property 'id' is missing
```

## Strings with numbers

`${number}` accepts the string form of any number: `'42'`, `'-1.5'`, `'1e3'`. That is handy for CSS values:

```ts
type Px = `${number}px`;
const w: Px = '120px';  // ok
const h: Px = '120';    // Error
```

## Limitations

- Types check only literals and values whose type the compiler knows. A string from the network has type `string` and must be checked at runtime before it can be narrowed to a template.
- Complex recursive parsing quickly hits depth limits and slows type checking down.

## Interview questions

- How many members does `` `${A}-${B}` `` have for unions of 3 and 4 members?
- How do you get `'onClick' | 'onFocus'` from `'click' | 'focus'`?
- How do you extract the params from a route string with `infer`?
- Can you implement `Capitalize` by hand?
