import { javascript } from '@codemirror/lang-javascript';
import CodeMirror from '@uiw/react-codemirror';
import { useMemo } from 'react';
import { useAppSelector } from '../app/hooks';
import type { TaskLanguage } from '../content/types';

interface Props {
  value: string;
  language: TaskLanguage;
  onChange?: (value: string) => void;
  readOnly?: boolean;
  minHeight?: string;
}

export function CodeEditor({ value, language, onChange, readOnly = false, minHeight = '260px' }: Props) {
  const theme = useAppSelector((state) => state.settings.theme);
  const extensions = useMemo(
    () => (language === 'text' ? [] : [javascript({ typescript: language === 'typescript' })]),
    [language],
  );
  return (
    <CodeMirror
      value={value}
      onChange={onChange}
      extensions={extensions}
      theme={theme}
      readOnly={readOnly}
      editable={!readOnly}
      minHeight={minHeight}
      basicSetup={{ foldGutter: false, highlightActiveLine: !readOnly }}
      style={{ fontSize: 14, border: '1px solid var(--border)', borderRadius: 6, overflow: 'hidden' }}
    />
  );
}
