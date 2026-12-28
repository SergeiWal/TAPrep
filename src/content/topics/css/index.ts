import type { TopicDef } from '../../types';
import { alignment } from './alignment/section';
import { boxModel } from './box-model/section';
import { cascade } from './cascade/section';
import { layout } from './layout/section';
import { positioning } from './positioning/section';
import { quality } from './quality/section';
import { responsive } from './responsive/section';
import { cssTopicQuiz, cssTopicTasks } from './topic-extras';

export const css: TopicDef = {
  id: 'css',
  title: { ru: 'CSS', en: 'CSS' },
  summary: {
    ru: 'Каскад, раскладка, выравнивание, метрики шрифта, адаптивные изображения, доступность.',
    en: 'Cascade, layout, alignment, font metrics, responsive images, accessibility.',
  },
  badge: 'CSS',
  hue: 280,
  sections: [cascade, boxModel, layout, alignment, positioning, responsive, quality],
  quiz: cssTopicQuiz,
  tasks: cssTopicTasks,
};
