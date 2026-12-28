import { topics } from './topics';
import type { ArticleDef, Lang, QuestionDef, SectionDef, TaskDef, TopicDef } from './types';

export { topics };

/**
 * A scope is a content path: `''` for everything, `topic`, `topic/section` or `topic/section/article`.
 * Questions and tasks are keyed `<path of their owner>:<local id>`.
 */
export type ScopePath = string;

export interface ResolvedScope {
  path: ScopePath;
  topic?: TopicDef;
  section?: SectionDef;
  article?: ArticleDef;
}

export interface QuestionEntry {
  key: string;
  path: ScopePath;
  def: QuestionDef;
}

export interface TaskEntry {
  key: string;
  path: ScopePath;
  def: TaskDef;
}

export interface ArticleEntry {
  path: ScopePath;
  topic: TopicDef;
  section: SectionDef;
  article: ArticleDef;
}

const bodyLoaders = import.meta.glob<string>('./topics/**/*.md', { query: '?raw', import: 'default' });

export const bodyFileKey = (articlePath: ScopePath, lang: Lang) => `./topics/${articlePath}.${lang}.md`;

export const hasArticleBody = (articlePath: ScopePath, lang: Lang) => bodyFileKey(articlePath, lang) in bodyLoaders;

export async function loadArticleBody(articlePath: ScopePath, lang: Lang): Promise<string | null> {
  const loader = bodyLoaders[bodyFileKey(articlePath, lang)];
  return loader ? loader() : null;
}

export const questionKey = (path: ScopePath, id: string) => `${path}:${id}`;

const questions: QuestionEntry[] = [];
const tasks: TaskEntry[] = [];
const articles: ArticleEntry[] = [];

const collect = (path: ScopePath, quiz: QuestionDef[] = [], taskDefs: TaskDef[] = []) => {
  quiz.forEach((def) => questions.push({ key: questionKey(path, def.id), path, def }));
  taskDefs.forEach((def) => tasks.push({ key: questionKey(path, def.id), path, def }));
};

for (const topic of topics) {
  for (const section of topic.sections) {
    for (const article of section.articles) {
      const path = `${topic.id}/${section.id}/${article.id}`;
      articles.push({ path, topic, section, article });
      collect(path, article.quiz, article.tasks);
    }
    collect(`${topic.id}/${section.id}`, section.quiz, section.tasks);
  }
  collect(topic.id, topic.quiz, topic.tasks);
}

export const allQuestions: readonly QuestionEntry[] = questions;
export const allTasks: readonly TaskEntry[] = tasks;
export const allArticles: readonly ArticleEntry[] = articles;

const questionIndex = new Map(questions.map((entry) => [entry.key, entry]));
const taskIndex = new Map(tasks.map((entry) => [entry.key, entry]));
const articleIndex = new Map(articles.map((entry) => [entry.path, entry]));

export const getQuestion = (key: string) => questionIndex.get(key);
export const getTask = (key: string) => taskIndex.get(key);
export const getArticle = (path: ScopePath) => articleIndex.get(path);

export const isInScope = (path: ScopePath, scope: ScopePath) =>
  scope === '' || path === scope || path.startsWith(`${scope}/`);

export const questionsInScope = (scope: ScopePath) => questions.filter((entry) => isInScope(entry.path, scope));
export const tasksInScope = (scope: ScopePath) => tasks.filter((entry) => isInScope(entry.path, scope));
export const articlesInScope = (scope: ScopePath) => articles.filter((entry) => isInScope(entry.path, scope));

export function resolveScope(path: ScopePath): ResolvedScope | null {
  if (path === '') return { path };
  const [topicId, sectionId, articleId, ...rest] = path.split('/');
  if (rest.length > 0) return null;
  const topic = topics.find((item) => item.id === topicId);
  if (!topic) return null;
  if (sectionId === undefined) return { path, topic };
  const section = topic.sections.find((item) => item.id === sectionId);
  if (!section) return null;
  if (articleId === undefined) return { path, topic, section };
  const article = section.articles.find((item) => item.id === articleId);
  return article ? { path, topic, section, article } : null;
}

/** The article a question or task belongs to, or the section or topic when it is a cross-article one. */
export const ownerPathOf = (key: string): ScopePath => key.slice(0, key.lastIndexOf(':'));
