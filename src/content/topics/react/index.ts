import type { TopicDef } from '../../types';
import { concurrent } from './concurrent/section';
import { contextMemo } from './context-memo/section';
import { fiber } from './fiber/section';
import { hooks } from './hooks/section';
import { patterns } from './patterns/section';
import { react19 } from './react-19/section';
import { rendering } from './rendering/section';
import { reactTopicQuiz, reactTopicTasks } from './topic-extras';

export const react: TopicDef = {
  id: 'react',
  title: { ru: 'React Advanced', en: 'React Advanced' },
  summary: {
    ru: 'Рендеринг, reconciliation, Fiber, хуки изнутри, конкурентный режим, производительность.',
    en: 'Rendering, reconciliation, Fiber, hooks internals, concurrent features, performance.',
  },
  badge: 'Re',
  hue: 190,
  sections: [rendering, fiber, hooks, contextMemo, concurrent, react19, patterns],
  quiz: reactTopicQuiz,
  tasks: reactTopicTasks,
};
