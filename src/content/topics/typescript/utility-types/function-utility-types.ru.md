## Утилиты на `infer`

Типы для функций, классов и промисов построены на `infer`:

```ts
type Parameters<T extends (...args: any) => any> = T extends (...args: infer P) => any ? P : never;
type ReturnType<T extends (...args: any) => any> = T extends (...args: any) => infer R ? R : any;
type ConstructorParameters<T extends abstract new (...args: any) => any> =
  T extends abstract new (...args: infer P) => any ? P : never;
type InstanceType<T extends abstract new (...args: any) => any> =
  T extends abstract new (...args: any) => infer R ? R : any;
```

Все они принимают **тип** функции или класса, поэтому к значению применяется `typeof`:

```ts
function createUser(name: string, age?: number) {
  return { id: crypto.randomUUID(), name, age };
}

type Args = Parameters<typeof createUser>;   // [name: string, age?: number]
type User = ReturnType<typeof createUser>;   // { id: string; name: string; age: number | undefined }
type First = Parameters<typeof createUser>[0]; // string
```

`Parameters` возвращает кортеж с метками и необязательными элементами. Его удобно использовать для обёрток, которые принимают те же аргументы, что и исходная функция:

```ts
function withLogging<F extends (...args: any[]) => any>(fn: F) {
  return (...args: Parameters<F>): ReturnType<F> => {
    console.log('call', args);
    return fn(...args);
  };
}
```

## Классы

```ts
class ApiClient {
  constructor(public baseUrl: string, public timeout = 5000) {}
}

type ClientArgs = ConstructorParameters<typeof ApiClient>; // [baseUrl: string, timeout?: number]
type Client = InstanceType<typeof ApiClient>;              // ApiClient
```

`InstanceType` нужен там, где класс приходит параметром: фабрика `create<C extends new (...args: any[]) => any>(ctor: C): InstanceType<C>`.

## `Awaited`

`Awaited<T>` повторяет, что делает `await`: рекурсивно разворачивает промисы и любые thenable-объекты.

```ts
type A = Awaited<Promise<string>>;          // string
type B = Awaited<Promise<Promise<number>>>; // number
type C = Awaited<boolean | Promise<string>>; // boolean | string

async function loadUser() { return { name: 'Ann' }; }
type Loaded = Awaited<ReturnType<typeof loadUser>>; // { name: string }
```

Связка `Awaited<ReturnType<typeof fn>>` — стандартный способ получить тип результата асинхронной функции. Самописный `T extends Promise<infer V> ? V : T` разворачивает только один уровень.

## `this` и `NoInfer`

| Тип | Что делает |
|---|---|
| `ThisParameterType<F>` | тип параметра `this` функции или `unknown` |
| `OmitThisParameter<F>` | та же функция без параметра `this` (что даёт `bind`) |
| `ThisType<T>` | маркер контекста `this` в объектных литералах (нужен `noImplicitThis`) |
| `NoInfer<T>` | исключает позицию из вывода аргументов типа (TypeScript 5.4) |

```ts
function greet(this: { name: string }, greeting: string) {
  return `${greeting}, ${this.name}`;
}

type Ctx = ThisParameterType<typeof greet>;    // { name: string }
type Plain = OmitThisParameter<typeof greet>;  // (greeting: string) => string
```

## Подводные камни

- Для **перегруженной** функции `ReturnType` и `Parameters` берут последнюю сигнатуру.
- Для дженерик-функции параметры типа заменяются ограничениями: `ReturnType<typeof identity>` для `<T>(x: T) => T` даёт `unknown`.
- `ReturnType<any>` — `any`, `ReturnType<never>` — `never`; передать не-функцию нельзя из-за ограничения.

## Что спрашивают на собеседовании

- Реализуйте `ReturnType` и `Parameters` через `infer`.
- Как получить тип результата асинхронной функции без `Promise`?
- Чем `Awaited` отличается от `T extends Promise<infer V> ? V : T`?
- Что вернёт `ReturnType` для перегруженной и для обобщённой функции?
