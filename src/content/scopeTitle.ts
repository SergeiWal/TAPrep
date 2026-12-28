import type { Lang } from './types';
import { resolveScope, type ScopePath } from './registry';

/** Breadcrumb-style title parts of a scope, from the topic down. */
export function scopeTitleParts(path: ScopePath, lang: Lang): string[] {
  const scope = resolveScope(path);
  if (!scope) return [path];
  return [scope.topic, scope.section, scope.article].flatMap((item) => (item ? [item.title[lang]] : []));
}
