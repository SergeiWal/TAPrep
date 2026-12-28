import { runSandbox } from './core';
import { sandboxModules } from './modules';

const run = (code: string, tests: string, language: 'javascript' | 'typescript' | 'text' = 'javascript') =>
  runSandbox({ language, code, tests }, sandboxModules);

describe('runSandbox', () => {
  it('reports passing and failing tests separately', async () => {
    const result = await run('const add = (a, b) => a + b;', `
      test('adds', () => expect(add(1, 2)).toBe(3));
      test('wrong', () => expect(add(1, 2)).toBe(4));
    `);
    expect(result.status).toBe('failed');
    expect(result.tests.map((test) => test.passed)).toEqual([true, false]);
    expect(result.tests[1].error).toContain('to be 4');
  });

  it('strips TypeScript types and resolves sandbox imports', async () => {
    const result = await run(
      "import { of, map, firstValueFrom } from 'rxjs';\nexport const double = (n: number): Promise<number> => firstValueFrom(of(n).pipe(map((x) => x * 2)));",
      "test('doubles', async () => expect(await double(21)).toBe(42));",
      'typescript',
    );
    expect(result).toMatchObject({ status: 'passed' });
  });

  it('gives text tasks the raw source', async () => {
    const result = await run('FROM node:24-alpine', "test('base image', () => expect(source).toMatch(/^FROM node/));", 'text');
    expect(result.status).toBe('passed');
  });

  it('returns an error when the code throws before the tests', async () => {
    const result = await run('throw new Error("boom")', "test('never', () => {});");
    expect(result).toMatchObject({ status: 'error', error: 'Error: boom' });
  });

  it('captures console output', async () => {
    const result = await run("console.log('hi', { a: 1 });", "test('ok', () => {});");
    expect(result.logs).toEqual([{ level: 'log', text: 'hi {a: 1}' }]);
  });

  it('supports not, resolves, rejects and mock functions', async () => {
    const result = await run('', `
      test('matchers', async () => {
        expect([1, { a: 2 }]).toEqual([1, { a: 2 }]);
        expect(1).not.toBe(2);
        await expect(Promise.resolve(3)).resolves.toBe(3);
        await expect(Promise.reject(new Error('x'))).rejects.toBeInstanceOf(Error);
        await expect(Promise.reject(new RangeError('out of range'))).rejects.toThrow(/range/);
        await expect(Promise.reject(new RangeError('x'))).rejects.not.toThrow(TypeError);
        const spy = fn((x) => x * 2);
        spy(2);
        expect(spy).toHaveBeenCalledWith(2);
        expect(() => { throw new TypeError('bad'); }).toThrow(TypeError);
        expect({ a: 1, b: { c: [1, 2], d: 'x' } }).toMatchObject({ b: { c: [1, 2] } });
        expect({ a: 1 }).not.toMatchObject({ a: 1, b: 2 });
      });
    `);
    expect(result.tests[0]).toEqual({ name: 'matchers', passed: true });
  });
});
