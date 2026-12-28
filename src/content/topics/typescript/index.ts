import type { TopicDef } from '../../types';
import { basics } from './basics/section';
import { narrowing } from './narrowing/section';
import { generics } from './generics/section';
import { typeOperators } from './type-operators/section';
import { typeManipulation } from './type-manipulation/section';
import { utilityTypes } from './utility-types/section';
import { assignability } from './assignability/section';
import { declarationsConfig } from './declarations-config/section';

export const typescript: TopicDef = {
  id: 'typescript',
  title: { ru: 'TypeScript', en: 'TypeScript' },
  summary: {
    ru: 'Система типов: дженерики, mapped и conditional types, infer, utility types, сужение типов.',
    en: 'The type system: generics, mapped and conditional types, infer, utility types, narrowing.',
  },
  badge: 'TS',
  hue: 210,
  sections: [basics, narrowing, generics, typeOperators, typeManipulation, utilityTypes, assignability, declarationsConfig],
  quiz: [
    {
      id: 'checked-vs-trusted',
      kind: 'multiple',
      prompt: {
        ru: 'Какие конструкции компилятор **проверяет**, а не принимает на веру?',
        en: 'Which constructs does the compiler **check** rather than take on trust?',
      },
      options: [
        { id: 'a', text: '`const c = { port: 80 } satisfies Config`' },
        { id: 'b', text: '`const c: Config = { port: 80 }`' },
        { id: 'c', text: '`const c = {} as Config`' },
        { id: 'd', text: '`function isConfig(x: unknown): x is Config { return true; }`' },
      ],
      correct: ['a', 'b'],
      explanation: {
        ru: '`satisfies` и аннотация сверяют значение с типом. Утверждение `as` проверяет лишь пересечение типов, а тело предиката компилятор не сверяет с объявленным `x is Config` вовсе.',
        en: '`satisfies` and an annotation check the value against the type. An `as` assertion only checks that the types overlap, and the compiler does not check a predicate body against the declared `x is Config` at all.',
      },
      difficulty: 2,
    },
    {
      id: 'lying-generic',
      kind: 'single',
      prompt: {
        ru: 'Чем плоха сигнатура `function parse<T>(json: string): T`?',
        en: 'What is wrong with the signature `function parse<T>(json: string): T`?',
      },
      options: [
        { id: 'a', text: { ru: '`T` встречается только в результате: это скрытое утверждение `as T` без проверки', en: '`T` appears only in the result: it is a hidden `as T` assertion with no check' } },
        { id: 'b', text: { ru: 'Дженерики нельзя использовать в типе результата', en: 'Generics cannot be used in the return type' } },
        { id: 'c', text: { ru: 'Ничем: вызывающий указывает `parse<User>`, и тип становится безопасным', en: 'Nothing: the caller writes `parse<User>` and the type becomes safe' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Параметр, который встречается один раз, ничего не связывает: вызывающий выбирает любой тип, а функция его не проверяет. Честная сигнатура — `parse(json: string): unknown` плюс валидатор с предикатом или брендом.',
        en: 'A parameter that appears once links nothing: the caller picks any type and the function never checks it. The honest signature is `parse(json: string): unknown` plus a validator with a predicate or a brand.',
      },
      difficulty: 2,
    },
    {
      id: 'return-type-union',
      kind: 'single',
      prompt: {
        ru: 'Чему равен `ReturnType<(() => 1) | (() => 2)>`?',
        en: 'What is `ReturnType<(() => 1) | (() => 2)>`?',
      },
      options: [
        { id: 'a', text: '`1 | 2`' },
        { id: 'b', text: '`never`' },
        { id: 'c', text: '`1 & 2`' },
      ],
      correct: ['a'],
      explanation: {
        ru: '`ReturnType` — условный тип над голым параметром `T`, поэтому он распределяется по объединению: `ReturnType<() => 1> | ReturnType<() => 2>`.',
        en: '`ReturnType` is a conditional type over a naked parameter `T`, so it distributes over the union: `ReturnType<() => 1> | ReturnType<() => 2>`.',
      },
      difficulty: 2,
    },
    {
      id: 'values-of-const',
      kind: 'single',
      prompt: {
        ru: 'Как получить объединение значений `"r" | "w"` из `const Mode = { Read: "r", Write: "w" } as const`?',
        en: 'How do you get the union of values `"r" | "w"` from `const Mode = { Read: "r", Write: "w" } as const`?',
      },
      options: [
        { id: 'a', text: '`(typeof Mode)[keyof typeof Mode]`' },
        { id: 'b', text: '`keyof typeof Mode`' },
        { id: 'c', text: '`typeof Mode[string]`' },
        { id: 'd', text: '`Extract<typeof Mode, string>`' },
      ],
      correct: ['a'],
      explanation: {
        ru: '`typeof` переводит значение в тип, `keyof` даёт ключи, индексный доступ по ним — значения. `keyof typeof Mode` — это ключи `"Read" | "Write"`; у объекта нет индексной сигнатуры `string`; `Extract` фильтрует объединения, а не свойства.',
        en: '`typeof` turns the value into a type, `keyof` gives the keys, and indexing by them gives the values. `keyof typeof Mode` is the keys `"Read" | "Write"`; the object has no `string` index signature; `Extract` filters unions, not properties.',
      },
      difficulty: 2,
    },
    {
      id: 'exhaustive-sources',
      kind: 'multiple',
      prompt: {
        ru: 'Для какого типа параметра `s` проверка полноты `const x: never = s` в `default` сработает после разбора всех вариантов?',
        en: 'For which parameter type `s` does the exhaustiveness check `const x: never = s` in `default` work once all members are handled?',
      },
      options: [
        { id: 'a', text: { ru: 'Строковый enum', en: 'A string enum' } },
        { id: 'b', text: { ru: 'Объединение строковых литералов', en: 'A union of string literals' } },
        { id: 'c', text: { ru: 'Объединение, выведенное из объекта `as const`', en: 'A union derived from an `as const` object' } },
        { id: 'd', text: '`string`' },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Enum с литеральными членами и объединения литералов — конечные наборы, и `case` исключают их до `never`. Тип `string` бесконечен: после любых `case` в `default` остаётся `string`.',
        en: 'An enum with literal members and literal unions are finite sets, and the `case`s remove them down to `never`. `string` is infinite: after any `case`s, `default` still has `string`.',
      },
      difficulty: 2,
    },
    {
      id: 'mutable-impl',
      kind: 'single',
      prompt: {
        ru: 'Какое определение снимает `readonly` со всех свойств и сохраняет `?`?',
        en: 'Which definition removes `readonly` from every property and keeps `?`?',
      },
      options: [
        { id: 'a', text: '`type Mutable<T> = { -readonly [K in keyof T]: T[K] }`' },
        { id: 'b', text: '`type Mutable<T> = { [K in keyof T]-?: T[K] }`' },
        { id: 'c', text: '`type Mutable<T> = Omit<T, "readonly">`' },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Гомоморфный mapped type сохраняет модификаторы, а `-readonly` снимает только `readonly`. Вариант b снимает `?`, а `Omit` удаляет свойство с именем `"readonly"`, а не модификатор.',
        en: 'A homomorphic mapped type keeps modifiers, and `-readonly` removes only `readonly`. Option b removes `?`, and `Omit` removes a property named `"readonly"`, not the modifier.',
      },
      difficulty: 1,
    },
  ],
  tasks: [
    {
      id: 'typed-pipe',
      title: { ru: 'Типизированный pipe', en: 'A typed pipe' },
      description: {
        ru: 'Напишите `pipe`, который принимает от одной до четырёх функций и возвращает функцию, применяющую их слева направо. Типы задайте перегрузками, чтобы результат каждой функции был аргументом следующей:\n\n```ts\nfunction pipe<A, B>(ab: (a: A) => B): (a: A) => B;\nfunction pipe<A, B, C>(ab: (a: A) => B, bc: (b: B) => C): (a: A) => C;\n// ... до четырёх функций\n```\n\nФункции не вызываются, пока не вызвана возвращённая функция.',
        en: 'Write `pipe`, which takes one to four functions and returns a function that applies them left to right. Type it with overloads so that each function’s result is the next one’s argument:\n\n```ts\nfunction pipe<A, B>(ab: (a: A) => B): (a: A) => B;\nfunction pipe<A, B, C>(ab: (a: A) => B, bc: (b: B) => C): (a: A) => C;\n// ... up to four functions\n```\n\nThe functions are not called until the returned function is called.',
      },
      difficulty: 2,
      language: 'typescript',
      starter: `function pipe(...fns: Array<(value: any) => any>) {
  return (value: any) => fns.reduceRight((acc, fn) => fn(acc), value);
}
`,
      solution: `function pipe<A, B>(ab: (a: A) => B): (a: A) => B;
function pipe<A, B, C>(ab: (a: A) => B, bc: (b: B) => C): (a: A) => C;
function pipe<A, B, C, D>(ab: (a: A) => B, bc: (b: B) => C, cd: (c: C) => D): (a: A) => D;
function pipe<A, B, C, D, E>(
  ab: (a: A) => B,
  bc: (b: B) => C,
  cd: (c: C) => D,
  de: (d: D) => E,
): (a: A) => E;
function pipe(...fns: Array<(value: unknown) => unknown>): (value: unknown) => unknown {
  return (value) => fns.reduce((acc, fn) => fn(acc), value);
}
`,
      tests: `
test('applies functions left to right', () => {
  const run = pipe((s) => s.trim(), (s) => s.toUpperCase(), (s) => s + '!');
  expect(run('  hi ')).toBe('HI!');
});

test('order matters', () => {
  const run = pipe((n) => n + 1, (n) => n * 10);
  expect(run(1)).toBe(20);
});

test('works with one and four functions', () => {
  expect(pipe((n) => n * 2)(4)).toBe(8);
  const run = pipe((n) => n + 1, (n) => n * 2, (n) => String(n), (s) => s.length);
  expect(run(49)).toBe(3);
});

test('calls nothing until invoked', () => {
  const spy = fn((x) => x);
  const run = pipe(spy);
  expect(spy).not.toHaveBeenCalled();
  run(1);
  expect(spy).toHaveBeenCalledTimes(1);
});

test('declares typed overloads', () => {
  const overloads = source.match(/function\\s+pipe\\s*<[^>]+>\\s*\\([^;{]*\\)\\s*:\\s*\\(a:\\s*A\\)\\s*=>\\s*\\w+\\s*;/g) || [];
  expect(overloads.length).toBeGreaterThanOrEqual(3);
});
`,
      hints: [
        {
          ru: 'Реализация одна: `fns.reduce((acc, fn) => fn(acc), value)`. Типы живут только в сигнатурах перегрузок.',
          en: 'There is one implementation: `fns.reduce((acc, fn) => fn(acc), value)`. The types live only in the overload signatures.',
        },
      ],
    },
    {
      id: 'result-type',
      title: { ru: 'Тип Result и tryCatch', en: 'A Result type and tryCatch' },
      description: {
        ru: 'Объявите `type Result<T, E = Error> = { ok: true; value: T } | { ok: false; error: E }` и напишите:\n\n- `ok<T>(value: T): Result<T, never>` и `err<E>(error: E): Result<never, E>`;\n- `match<T, E, R>(result: Result<T, E>, handlers: { ok: (value: T) => R; err: (error: E) => R }): R` — выбор ветки по метке `ok`;\n- `tryCatch<F extends (...args: any[]) => any>(fn: F, ...args: Parameters<F>): Result<ReturnType<F>, unknown>` — вызывает `fn(...args)` и превращает исключение в `err`;\n- `mapResult<T, U, E>(result: Result<T, E>, fn: (value: T) => U): Result<U, E>` — преобразует только успешный результат.',
        en: 'Declare `type Result<T, E = Error> = { ok: true; value: T } | { ok: false; error: E }` and write:\n\n- `ok<T>(value: T): Result<T, never>` and `err<E>(error: E): Result<never, E>`;\n- `match<T, E, R>(result: Result<T, E>, handlers: { ok: (value: T) => R; err: (error: E) => R }): R` — picks the branch by the `ok` tag;\n- `tryCatch<F extends (...args: any[]) => any>(fn: F, ...args: Parameters<F>): Result<ReturnType<F>, unknown>` — calls `fn(...args)` and turns an exception into `err`;\n- `mapResult<T, U, E>(result: Result<T, E>, fn: (value: T) => U): Result<U, E>` — transforms only a successful result.',
      },
      difficulty: 2,
      language: 'typescript',
      starter: `function ok(value: any) {
  return { ok: true, value };
}

function err(error: any) {
  return { ok: false, error };
}

function match(result: any, handlers: any) {
  return handlers.ok(result.value);
}

function tryCatch(fn: (...args: any[]) => any, ...args: any[]) {
  return ok(fn(...args));
}

function mapResult(result: any, fn: (value: any) => any) {
  return ok(fn(result.value));
}
`,
      solution: `type Result<T, E = Error> = { ok: true; value: T } | { ok: false; error: E };

function ok<T>(value: T): Result<T, never> {
  return { ok: true, value };
}

function err<E>(error: E): Result<never, E> {
  return { ok: false, error };
}

function match<T, E, R>(result: Result<T, E>, handlers: { ok: (value: T) => R; err: (error: E) => R }): R {
  return result.ok ? handlers.ok(result.value) : handlers.err(result.error);
}

function tryCatch<F extends (...args: any[]) => any>(fn: F, ...args: Parameters<F>): Result<ReturnType<F>, unknown> {
  try {
    return ok(fn(...args));
  } catch (error) {
    return err(error);
  }
}

function mapResult<T, U, E>(result: Result<T, E>, fn: (value: T) => U): Result<U, E> {
  return result.ok ? ok(fn(result.value)) : result;
}
`,
      tests: `
test('ok and err build tagged objects', () => {
  expect(ok(1)).toEqual({ ok: true, value: 1 });
  expect(err('bad')).toEqual({ ok: false, error: 'bad' });
});

test('match picks the branch by tag', () => {
  const handlers = { ok: (v) => 'value ' + v, err: (e) => 'error ' + e };
  expect(match(ok(2), handlers)).toBe('value 2');
  expect(match(err('x'), handlers)).toBe('error x');
});

test('tryCatch passes arguments and catches exceptions', () => {
  expect(tryCatch((a, b) => a + b, 2, 3)).toEqual({ ok: true, value: 5 });
  const failed = tryCatch(JSON.parse, '{oops');
  expect(failed.ok).toBe(false);
  expect(failed.error).toBeInstanceOf(SyntaxError);
});

test('mapResult transforms only successes', () => {
  const double = fn((n) => n * 2);
  expect(mapResult(ok(4), double)).toEqual({ ok: true, value: 8 });
  const failure = err('nope');
  expect(mapResult(failure, double)).toBe(failure);
  expect(double).toHaveBeenCalledTimes(1);
});

test('types are built from a discriminated union and utility types', () => {
  expect(source).toMatch(/\\{\\s*ok:\\s*true;\\s*value:\\s*T\\s*\\}\\s*\\|\\s*\\{\\s*ok:\\s*false;\\s*error:\\s*E\\s*\\}/);
  expect(source).toMatch(/Parameters<F>/);
  expect(source).toMatch(/ReturnType<F>/);
});
`,
      hints: [
        {
          ru: 'Проверка `result.ok` сужает объединение: в ветке `true` доступен `value`, в ветке `false` — `error`.',
          en: 'Checking `result.ok` narrows the union: the `true` branch has `value`, the `false` branch has `error`.',
        },
      ],
    },
  ],
};
