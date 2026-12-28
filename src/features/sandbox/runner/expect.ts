import { formatValue } from './format';

export class AssertionError extends Error {
  name = 'AssertionError';
}

export interface MockFn {
  (...args: unknown[]): unknown;
  calls: unknown[][];
  mock: { calls: unknown[][]; results: unknown[] };
  mockImplementation(impl: (...args: unknown[]) => unknown): MockFn;
  mockReturnValue(value: unknown): MockFn;
}

export function fn(impl?: (...args: unknown[]) => unknown): MockFn {
  let current = impl;
  const calls: unknown[][] = [];
  const results: unknown[] = [];
  const mock = function (this: unknown, ...args: unknown[]) {
    calls.push(args);
    const result = current?.apply(this, args);
    results.push(result);
    return result;
  } as MockFn;
  mock.calls = calls;
  mock.mock = { calls, results };
  mock.mockImplementation = (next) => {
    current = next;
    return mock;
  };
  mock.mockReturnValue = (value) => {
    current = () => value;
    return mock;
  };
  return mock;
}

const isMock = (value: unknown): value is MockFn =>
  typeof value === 'function' && Array.isArray((value as MockFn).calls);

export function deepEqual(a: unknown, b: unknown, strict = false): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  if (strict && Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) return false;
  if (a instanceof Date || b instanceof Date) {
    return a instanceof Date && b instanceof Date && a.getTime() === b.getTime();
  }
  if (a instanceof RegExp || b instanceof RegExp) return String(a) === String(b);
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (a instanceof Map || b instanceof Map) {
    if (!(a instanceof Map && b instanceof Map) || a.size !== b.size) return false;
    for (const [key, value] of a) {
      if (!b.has(key) || !deepEqual(value, b.get(key), strict)) return false;
    }
    return true;
  }
  if (a instanceof Set || b instanceof Set) {
    if (!(a instanceof Set && b instanceof Set) || a.size !== b.size) return false;
    for (const value of a) {
      if (![...b].some((other) => deepEqual(value, other, strict))) return false;
    }
    return true;
  }
  const keysOf = (value: object) =>
    Object.keys(value).filter((key) => strict || (value as Record<string, unknown>)[key] !== undefined);
  const aKeys = keysOf(a);
  const bKeys = keysOf(b);
  if (aKeys.length !== bKeys.length) return false;
  return aKeys.every(
    (key) =>
      Object.prototype.hasOwnProperty.call(b, key) &&
      deepEqual((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key], strict),
  );
}

/** Jest `toMatchObject`: every property of `expected` matches; extra properties of `actual` are ignored. */
export function matchesObject(actual: unknown, expected: unknown): boolean {
  if (Array.isArray(expected)) {
    return (
      Array.isArray(actual) &&
      actual.length === expected.length &&
      expected.every((item, index) => matchesObject(actual[index], item))
    );
  }
  if (typeof expected !== 'object' || expected === null || expected instanceof Date || expected instanceof RegExp) {
    return deepEqual(actual, expected);
  }
  if (typeof actual !== 'object' || actual === null) return false;
  return Object.entries(expected).every(
    ([key, value]) => key in actual && matchesObject((actual as Record<string, unknown>)[key], value),
  );
}

type Matchers = Record<string, (...args: never[]) => void>;

function makeMatchers(actual: unknown, negate: boolean): Matchers {
  const check = (pass: boolean, message: string) => {
    if (pass === negate) throw new AssertionError(negate ? `Expected not: ${message}` : `Expected: ${message}`);
  };
  const show = formatValue;

  return {
    toBe: (expected: unknown) => check(Object.is(actual, expected), `${show(actual)} to be ${show(expected)}`),
    toEqual: (expected: unknown) =>
      check(deepEqual(actual, expected), `${show(actual)} to equal ${show(expected)}`),
    toStrictEqual: (expected: unknown) =>
      check(deepEqual(actual, expected, true), `${show(actual)} to strictly equal ${show(expected)}`),
    toMatchObject: (expected: unknown) =>
      check(matchesObject(actual, expected), `${show(actual)} to match object ${show(expected)}`),
    toBeTruthy: () => check(Boolean(actual), `${show(actual)} to be truthy`),
    toBeFalsy: () => check(!actual, `${show(actual)} to be falsy`),
    toBeNull: () => check(actual === null, `${show(actual)} to be null`),
    toBeUndefined: () => check(actual === undefined, `${show(actual)} to be undefined`),
    toBeDefined: () => check(actual !== undefined, `${show(actual)} to be defined`),
    toBeNaN: () => check(Number.isNaN(actual), `${show(actual)} to be NaN`),
    toBeTypeOf: (type: string) => check(typeof actual === type, `${show(actual)} to be of type ${type}`),
    toBeInstanceOf: (ctor: new (...args: never[]) => unknown) =>
      check(actual instanceof ctor, `${show(actual)} to be an instance of ${ctor.name}`),
    toContain: (item: unknown) =>
      check(
        typeof actual === 'string'
          ? actual.includes(String(item))
          : Array.isArray(actual) || actual instanceof Set
            ? [...actual].includes(item)
            : false,
        `${show(actual)} to contain ${show(item)}`,
      ),
    toContainEqual: (item: unknown) =>
      check(
        Array.isArray(actual) && actual.some((value) => deepEqual(value, item)),
        `${show(actual)} to contain an item equal to ${show(item)}`,
      ),
    toHaveLength: (length: number) =>
      check(
        (actual as { length?: number } | null)?.length === length,
        `${show(actual)} to have length ${length}`,
      ),
    toHaveProperty: (...args: [string, unknown?]) => {
      const [path] = args;
      let current: unknown = actual;
      let found = true;
      for (const key of path.split('.')) {
        if (current !== null && current !== undefined && key in Object(current)) {
          current = (current as Record<string, unknown>)[key];
        } else {
          found = false;
          break;
        }
      }
      const pass = found && (args.length < 2 || deepEqual(current, args[1]));
      check(pass, `${show(actual)} to have property ${path}${args.length > 1 ? ` = ${show(args[1])}` : ''}`);
    },
    toMatch: (pattern: RegExp | string) =>
      check(
        typeof actual === 'string' &&
          (typeof pattern === 'string' ? actual.includes(pattern) : pattern.test(actual)),
        `${show(actual)} to match ${String(pattern)}`,
      ),
    toBeGreaterThan: (n: number) => check((actual as number) > n, `${show(actual)} > ${n}`),
    toBeGreaterThanOrEqual: (n: number) => check((actual as number) >= n, `${show(actual)} >= ${n}`),
    toBeLessThan: (n: number) => check((actual as number) < n, `${show(actual)} < ${n}`),
    toBeLessThanOrEqual: (n: number) => check((actual as number) <= n, `${show(actual)} <= ${n}`),
    toBeCloseTo: (n: number, digits = 2) =>
      check(Math.abs((actual as number) - n) < 10 ** -digits / 2, `${show(actual)} to be close to ${n}`),
    toThrow: (expected?: string | RegExp | (new (...args: never[]) => Error)) => {
      if (typeof actual !== 'function') throw new AssertionError('toThrow expects a function');
      let thrown: unknown;
      let didThrow = false;
      try {
        (actual as () => unknown)();
      } catch (error) {
        didThrow = true;
        thrown = error;
      }
      const message = thrown instanceof Error ? thrown.message : String(thrown);
      const pass =
        didThrow &&
        (expected === undefined ||
          (typeof expected === 'string' && message.includes(expected)) ||
          (expected instanceof RegExp && expected.test(message)) ||
          (typeof expected === 'function' && thrown instanceof expected));
      check(pass, `function to throw${expected ? ` ${String(expected)}` : ''}${didThrow ? `, got "${message}"` : ''}`);
    },
    toHaveBeenCalled: () => {
      if (!isMock(actual)) throw new AssertionError('toHaveBeenCalled expects fn()');
      check(actual.calls.length > 0, 'mock to have been called');
    },
    toHaveBeenCalledTimes: (times: number) => {
      if (!isMock(actual)) throw new AssertionError('toHaveBeenCalledTimes expects fn()');
      check(actual.calls.length === times, `mock to be called ${times} times, got ${actual.calls.length}`);
    },
    toHaveBeenCalledWith: (...args: unknown[]) => {
      if (!isMock(actual)) throw new AssertionError('toHaveBeenCalledWith expects fn()');
      check(
        actual.calls.some((call) => deepEqual(call, args)),
        `mock to be called with ${show(args)}, calls: ${show(actual.calls)}`,
      );
    },
  };
}

type AsyncMatchers = Record<string, (...args: never[]) => Promise<void>>;

const toAsync = (settle: () => Promise<unknown>, negate: boolean): AsyncMatchers =>
  Object.fromEntries(
    Object.keys(makeMatchers(undefined, negate)).map((name) => [
      name,
      async (...args: never[]) => {
        const value = await settle();
        // As in Jest, `toThrow` after `resolves`/`rejects` checks the settled value as the thrown error.
        const actual = name === 'toThrow' ? () => { throw value; } : value;
        makeMatchers(actual, negate)[name](...args);
      },
    ]),
  );

export function expect(actual: unknown) {
  const resolves = (negate: boolean) => toAsync(() => Promise.resolve(actual), negate);
  const rejects = (negate: boolean) =>
    toAsync(
      () =>
        Promise.resolve(actual).then(
          (value) => {
            throw new AssertionError(`Expected promise to reject, it resolved with ${formatValue(value)}`);
          },
          (error: unknown) => error,
        ),
      negate,
    );
  return {
    ...makeMatchers(actual, false),
    not: { ...makeMatchers(actual, true), resolves: resolves(true), rejects: rejects(true) },
    resolves: { ...resolves(false), not: resolves(true) },
    rejects: { ...rejects(false), not: rejects(true) },
  };
}
