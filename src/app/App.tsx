import { lazy, Suspense, useEffect } from 'react';
import { HashRouter, Route, Routes } from 'react-router';
import { Layout } from '../components/Layout';
import { ArticlePage } from '../pages/ArticlePage';
import { HomePage } from '../pages/HomePage';
import { NotFound } from '../pages/NotFound';
import { PracticePage } from '../pages/PracticePage';
import { ProgressPage } from '../pages/ProgressPage';
import { QuizPage } from '../pages/QuizPage';
import { RemindersPage } from '../pages/RemindersPage';
import { ScopePage } from '../pages/ScopePage';
import { TasksPage } from '../pages/TasksPage';
import { useAppSelector } from './hooks';

const TaskPage = lazy(() => import('../pages/TaskPage').then((module) => ({ default: module.TaskPage })));

export function App() {
  const { lang, theme } = useAppSelector((state) => state.settings);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.lang = lang;
  }, [lang, theme]);

  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="practice" element={<PracticePage />} />
          <Route path="t/:topicId" element={<ScopePage />} />
          <Route path="t/:topicId/:sectionId" element={<ScopePage />} />
          <Route path="t/:topicId/:sectionId/:articleId" element={<ArticlePage />} />
          <Route path="quiz/*" element={<QuizPage />} />
          <Route path="tasks/*" element={<TasksPage />} />
          <Route path="task/:taskKey" element={<Suspense><TaskPage /></Suspense>} />
          <Route path="progress" element={<ProgressPage />} />
          <Route path="reminders" element={<RemindersPage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
