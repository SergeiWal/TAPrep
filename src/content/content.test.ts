import { runSandbox } from '../features/sandbox/runner/core';
import { sandboxModules } from '../features/sandbox/runner/modules';
import { allQuestions, allTasks, hasArticleBody, isInScope, topics } from './registry';
import type { LocalizedText, OptionText, QuestionDef } from './types';

const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const isBilingual = (text: LocalizedText | undefined) =>
  Boolean(text && text.ru.trim().length > 0 && text.en.trim().length > 0);

const isFilled = (text: OptionText) => (typeof text === 'string' ? text.trim().length > 0 : isBilingual(text));

const duplicates = (ids: string[]) => ids.filter((id, index) => ids.indexOf(id) !== index);

function questionProblems(question: QuestionDef): string[] {
  const problems: string[] = [];
  const optionIds = question.options.map((option) => option.id);
  if (!ID.test(question.id)) problems.push('id is not kebab-case');
  if (!isBilingual(question.prompt)) problems.push('prompt is not bilingual');
  if (!isBilingual(question.explanation)) problems.push('explanation is not bilingual');
  if (question.options.length < 2) problems.push('fewer than 2 options');
  if (duplicates(optionIds).length) problems.push(`duplicate option ids ${duplicates(optionIds)}`);
  if (!question.options.every((option) => isFilled(option.text))) problems.push('empty option text');
  if (!question.correct.every((id) => optionIds.includes(id))) problems.push('correct id is not an option');
  if (question.kind === 'single' && question.correct.length !== 1) problems.push('single needs exactly 1 correct');
  if (question.kind === 'multiple' && question.correct.length < 1) problems.push('multiple needs at least 1 correct');
  if (question.correct.length === question.options.length) problems.push('every option is correct');
  return problems;
}

describe.each(topics.map((topic) => [topic.id, topic] as const))('%s', (topicId, topic) => {
  it('has a well-formed structure', () => {
    const problems: string[] = [];
    if (!isBilingual(topic.title) || !isBilingual(topic.summary)) problems.push('topic title/summary');
    const sectionIds = topic.sections.map((section) => section.id);
    if (duplicates(sectionIds).length) problems.push(`duplicate section ids ${duplicates(sectionIds)}`);
    for (const section of topic.sections) {
      const at = `${topicId}/${section.id}`;
      if (!ID.test(section.id)) problems.push(`${at}: id is not kebab-case`);
      if (!isBilingual(section.title)) problems.push(`${at}: title is not bilingual`);
      if (section.summary && !isBilingual(section.summary)) problems.push(`${at}: summary is not bilingual`);
      if (section.articles.length === 0) problems.push(`${at}: no articles`);
      const articleIds = section.articles.map((article) => article.id);
      if (duplicates(articleIds).length) problems.push(`${at}: duplicate article ids ${duplicates(articleIds)}`);
      for (const article of section.articles) {
        const path = `${at}/${article.id}`;
        if (!ID.test(article.id)) problems.push(`${path}: id is not kebab-case`);
        if (!isBilingual(article.title)) problems.push(`${path}: title is not bilingual`);
        if (article.summary && !isBilingual(article.summary)) problems.push(`${path}: summary is not bilingual`);
        for (const lang of ['ru', 'en'] as const) {
          if (!hasArticleBody(path, lang)) problems.push(`${path}: missing ${article.id}.${lang}.md`);
        }
      }
    }
    expect(problems).toEqual([]);
  });

  it('has valid questions', () => {
    const entries = allQuestions.filter((entry) => isInScope(entry.path, topicId));
    const problems = entries.flatMap((entry) => questionProblems(entry.def).map((problem) => `${entry.key}: ${problem}`));
    const keys = entries.map((entry) => entry.key);
    if (duplicates(keys).length) problems.push(`duplicate question ids ${duplicates(keys)}`);
    expect(problems).toEqual([]);
  });

  const tasks = allTasks.filter((entry) => isInScope(entry.path, topicId));

  it('has valid task metadata', () => {
    const problems: string[] = [];
    const keys = tasks.map((entry) => entry.key);
    if (duplicates(keys).length) problems.push(`duplicate task ids ${duplicates(keys)}`);
    for (const { key, def } of tasks) {
      if (!ID.test(def.id)) problems.push(`${key}: id is not kebab-case`);
      if (!isBilingual(def.title) || !isBilingual(def.description)) problems.push(`${key}: title/description not bilingual`);
      if (def.hints && !def.hints.every(isBilingual)) problems.push(`${key}: hint not bilingual`);
    }
    expect(problems).toEqual([]);
  });

  it.each(tasks.map((entry) => [entry.key, entry.def] as const))('task %s: solution passes, starter fails', async (_key, def) => {
    const solved = await runSandbox({ language: def.language, code: def.solution, tests: def.tests }, sandboxModules);
    expect({ status: solved.status, error: solved.error, failed: solved.tests.filter((test) => !test.passed) }).toEqual({
      status: 'passed',
      error: undefined,
      failed: [],
    });
    const starter = await runSandbox({ language: def.language, code: def.starter, tests: def.tests }, sandboxModules);
    expect(starter.status).not.toBe('passed');
  });
});
