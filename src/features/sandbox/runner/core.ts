import { transform } from 'sucrase';
import type { TaskLanguage } from '../../../content/types';
import { expect, fn } from './expect';
import { formatLogArgs } from './format';

export interface TestResult {
  name: string;
  passed: boolean;
  error?: string;
}

export type LogLevel = 'log' | 'info' | 'warn' | 'error';

export interface LogLine {
  level: LogLevel;
  text: string;
}

export interface RunResult {
  /** `error` means the code did not compile or threw before the tests ran. */
  status: 'passed' | 'failed' | 'error';
  tests: TestResult[];
  logs: LogLine[];
  error?: string;
}

export interface RunRequest {
  language: TaskLanguage;
  code: string;
  tests: string;
}

export type SandboxModules = Record<string, unknown>;

const TEST_TIMEOUT_MS = 3000;
const MAX_LOG_LINES = 200;

const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor as new (
  ...args: string[]
) => (...values: unknown[]) => Promise<void>;

const errorText = (error: unknown) => (error instanceof Error ? `${error.name}: ${error.message}` : String(error));

export function compile(request: RunRequest): string {
  if (request.language === 'text') {
    return transform(request.tests, { transforms: ['imports'] }).code;
  }
  const program = `${request.code}\n;\n${request.tests}`;
  const transforms: ('typescript' | 'imports')[] =
    request.language === 'typescript' ? ['typescript', 'imports'] : ['imports'];
  return transform(program, { transforms, disableESTransforms: true }).code;
}

const withTimeout = <T>(promise: Promise<T>, ms: number) =>
  new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Test timed out after ${ms} ms`)), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });

/**
 * Runs the task tests against the code in the current realm. The caller isolates it: the app runs it in a
 * Web Worker it terminates on timeout, the content tests run it directly.
 */
export async function runSandbox(request: RunRequest, modules: SandboxModules): Promise<RunResult> {
  const logs: LogLine[] = [];
  const push = (level: LogLevel) => (...args: unknown[]) => {
    if (logs.length < MAX_LOG_LINES) logs.push({ level, text: formatLogArgs(args) });
  };
  const sandboxConsole = { log: push('log'), info: push('info'), warn: push('warn'), error: push('error'), debug: push('log') };

  const registered: { name: string; body: () => unknown }[] = [];
  const prefixes: string[] = [];
  const test = (name: string, body: () => unknown) => registered.push({ name: [...prefixes, name].join(' › '), body });
  const describe = (name: string, body: () => void) => {
    prefixes.push(name);
    try {
      body();
    } finally {
      prefixes.pop();
    }
  };
  const require = (id: string) => {
    if (id in modules) return modules[id];
    throw new Error(`Module "${id}" is not available in the sandbox`);
  };
  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
  const module = { exports: {} as Record<string, unknown> };

  try {
    const program = compile(request);
    const run = new AsyncFunction(
      'test', 'it', 'describe', 'expect', 'fn', 'sleep', 'source', 'require', 'module', 'exports', 'console',
      program,
    );
    await withTimeout(
      run(test, test, describe, expect, fn, sleep, request.code, require, module, module.exports, sandboxConsole),
      TEST_TIMEOUT_MS,
    );
  } catch (error) {
    return { status: 'error', tests: [], logs, error: errorText(error) };
  }

  if (registered.length === 0) {
    return { status: 'error', tests: [], logs, error: 'No tests were registered' };
  }

  const tests: TestResult[] = [];
  for (const { name, body } of registered) {
    try {
      await withTimeout(Promise.resolve().then(body), TEST_TIMEOUT_MS);
      tests.push({ name, passed: true });
    } catch (error) {
      tests.push({ name, passed: false, error: errorText(error) });
    }
  }
  return { status: tests.every((item) => item.passed) ? 'passed' : 'failed', tests, logs };
}
