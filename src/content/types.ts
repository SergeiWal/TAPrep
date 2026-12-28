export type Lang = 'ru' | 'en';

export interface LocalizedText {
  ru: string;
  en: string;
}

/** A plain string is shown as is in both languages: use it for code, numbers and identifiers. */
export type OptionText = LocalizedText | string;

export interface SourceLink {
  title: string;
  url: string;
}

export interface QuestionDef {
  /** Unique within the article, section or topic that holds it. */
  id: string;
  kind: 'single' | 'multiple';
  /** Markdown. */
  prompt: LocalizedText;
  options: { id: string; text: OptionText }[];
  /** Option ids; exactly one for `single`. */
  correct: string[];
  /** Markdown, shown after the answer. */
  explanation: LocalizedText;
  difficulty?: Difficulty;
}

export type Difficulty = 1 | 2 | 3;

export type TaskLanguage = 'javascript' | 'typescript' | 'text';

export interface TaskDef {
  /** Unique within the article, section or topic that holds it. */
  id: string;
  title: LocalizedText;
  /** Markdown. */
  description: LocalizedText;
  difficulty: Difficulty;
  language: TaskLanguage;
  /** Highlighting hint for `text` tasks: dockerfile, nginx, yaml, bash, json, http, sql. */
  syntax?: string;
  starter: string;
  solution: string;
  /** Test code run by the sandbox; see AGENTS.md § Sandbox test API. */
  tests: string;
  hints?: LocalizedText[];
}

export interface ArticleDef {
  id: string;
  title: LocalizedText;
  summary?: LocalizedText;
  sources?: SourceLink[];
  quiz?: QuestionDef[];
  tasks?: TaskDef[];
}

export interface SectionDef {
  id: string;
  title: LocalizedText;
  summary?: LocalizedText;
  articles: ArticleDef[];
  /** Questions that span several articles of the section. */
  quiz?: QuestionDef[];
  tasks?: TaskDef[];
}

export interface TopicDef {
  id: string;
  title: LocalizedText;
  summary: LocalizedText;
  /** Two or three letters shown on the topic badge. */
  badge: string;
  /** Hue (0–360) of the topic accent colour. */
  hue: number;
  sections: SectionDef[];
  /** Questions that span several sections of the topic. */
  quiz?: QuestionDef[];
  tasks?: TaskDef[];
}
