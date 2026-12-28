import { useCallback } from 'react';
import { useAppSelector } from '../app/hooks';
import type { Lang, OptionText } from '../content/types';
import { dictionaries, type UiKey } from './ui';

export const translate = (lang: Lang, key: UiKey, params?: Record<string, string | number>) =>
  dictionaries[lang][key].replace(/\{(\w+)\}/g, (match, name: string) => String(params?.[name] ?? match));

export const localize = (lang: Lang, text: OptionText) => (typeof text === 'string' ? text : text[lang]);

export const useLang = () => useAppSelector((state) => state.settings.lang);

export function useT() {
  const lang = useLang();
  return useCallback((key: UiKey, params?: Record<string, string | number>) => translate(lang, key, params), [lang]);
}

export function useL() {
  const lang = useLang();
  return useCallback((text: OptionText) => localize(lang, text), [lang]);
}
