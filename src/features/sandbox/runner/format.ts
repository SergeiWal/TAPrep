const MAX_LENGTH = 300;

export function formatValue(value: unknown): string {
  const seen = new WeakSet<object>();
  const walk = (item: unknown, depth: number): string => {
    if (typeof item === 'string') return JSON.stringify(item);
    if (typeof item === 'bigint') return `${item}n`;
    if (typeof item === 'function') return `[Function ${item.name || 'anonymous'}]`;
    if (typeof item === 'symbol') return item.toString();
    if (item === undefined) return 'undefined';
    if (typeof item !== 'object' || item === null) return String(item);
    if (seen.has(item)) return '[Circular]';
    if (depth > 4) return Array.isArray(item) ? '[Array]' : '[Object]';
    seen.add(item);
    if (item instanceof Error) return `${item.name}: ${item.message}`;
    if (item instanceof Date) return `Date(${Number.isNaN(item.getTime()) ? 'Invalid' : item.toISOString()})`;
    if (item instanceof RegExp) return String(item);
    if (item instanceof Map) {
      return `Map(${item.size}) {${[...item].map(([k, v]) => `${walk(k, depth + 1)} => ${walk(v, depth + 1)}`).join(', ')}}`;
    }
    if (item instanceof Set) return `Set(${item.size}) {${[...item].map((v) => walk(v, depth + 1)).join(', ')}}`;
    if (Array.isArray(item)) return `[${item.map((v) => walk(v, depth + 1)).join(', ')}]`;
    const name = item.constructor && item.constructor !== Object ? `${item.constructor.name} ` : '';
    const entries = Object.entries(item).map(([k, v]) => `${k}: ${walk(v, depth + 1)}`);
    return `${name}{${entries.join(', ')}}`;
  };
  const text = walk(value, 0);
  return text.length > MAX_LENGTH ? `${text.slice(0, MAX_LENGTH)}…` : text;
}

export const formatLogArgs = (args: unknown[]) =>
  args.map((arg) => (typeof arg === 'string' ? arg : formatValue(arg))).join(' ');
