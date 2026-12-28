import type { SectionDef } from '../../../types';

const buildingEffectiveAgents = {
  title: 'Anthropic — Building effective agents',
  url: 'https://www.anthropic.com/engineering/building-effective-agents',
};

export const selfImprovement: SectionDef = {
  id: 'self-improvement',
  title: { ru: 'Самоулучшающиеся системы', en: 'Self-improvement systems' },
  summary: {
    ru: 'Саморефлексия, автоматическая оптимизация промптов, reward hacking и цикл «сбой → трасса → причина → правка → holdout» с непрерывной оценкой.',
    en: 'Self-reflection, automatic prompt optimisation, reward hacking and the failure → trace → root cause → change → holdout loop with continuous evaluation.',
  },
  articles: [
    {
      id: 'reflection-critique',
      title: { ru: 'Саморефлексия и самокритика', en: 'Self-reflection and self-critique' },
      summary: {
        ru: 'Evaluator-optimizer, словесная обратная связь в стиле Reflexion, откуда брать сигнал и где самооценка подводит.',
        en: 'Evaluator-optimizer, Reflexion-style verbal feedback, where the signal comes from and where self-judgement fails.',
      },
      sources: [
        buildingEffectiveAgents,
        { title: 'Reflexion: Language Agents with Verbal Reinforcement Learning (arXiv)', url: 'https://arxiv.org/abs/2303.11366' },
      ],
      quiz: [
        {
          id: 'evaluator-optimizer-fit',
          kind: 'single',
          prompt: {
            ru: 'Для какой задачи цикл evaluator-optimizer подходит лучше всего?',
            en: 'Which task is the best fit for an evaluator-optimizer loop?',
          },
          options: [
            { id: 'a', text: { ru: 'Классификация обращения в одну из трёх категорий', en: 'Classifying a ticket into one of three categories' } },
            { id: 'b', text: { ru: 'Перевод маркетингового текста, где редактор может указать на конкретные неточности и правки заметно улучшают результат', en: 'Translating marketing copy where a reviewer can point at concrete inaccuracies and revisions measurably improve the result' } },
            { id: 'c', text: { ru: 'Извлечение даты из строки фиксированного формата', en: 'Extracting a date from a fixed-format string' } },
            { id: 'd', text: { ru: 'Любая задача: лишний раунд проверки никогда не вредит', en: 'Any task: an extra review round never hurts' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Evaluator-optimizer окупается, когда есть ясные критерии, обратная связь реально улучшает ответ и модель способна такую обратную связь дать. Для простой классификации или разбора фиксированного формата он лишь удваивает стоимость, а «никогда не вредит» неверно: раунды стоят токенов и могут испортить верный ответ.',
            en: 'Evaluator-optimizer pays off when there are clear criteria, feedback actually improves the answer and the model can give that feedback. For a simple classification or fixed-format parsing it only doubles the cost, and "never hurts" is wrong: rounds cost tokens and can spoil a correct answer.',
          },
          difficulty: 1,
        },
        {
          id: 'ground-the-critique',
          kind: 'single',
          prompt: {
            ru: 'Coding-агент после правки спрашивает себя «правилен ли мой код?» и почти всегда отвечает «да», хотя тесты потом падают. Какое изменение даст наибольший эффект?',
            en: 'After an edit, a coding agent asks itself "is my code correct?" and almost always answers "yes", yet the tests fail later. Which change helps most?',
          },
          options: [
            { id: 'a', text: { ru: 'Добавить в промпт «будь очень критичен к себе»', en: 'Add "be very critical of yourself" to the prompt' } },
            { id: 'b', text: { ru: 'Увеличить число раундов самопроверки до пяти', en: 'Increase self-review rounds to five' } },
            { id: 'c', text: { ru: 'Запускать тесты и передавать в шаг рефлексии их вывод', en: 'Run the tests and feed their output into the reflection step' } },
            { id: 'd', text: { ru: 'Поднять температуру, чтобы критика была разнообразнее', en: 'Raise the temperature to diversify the critique' } },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Самооценка без новой информации склонна подтверждать себя. Вывод тестов — внешний исполняемый сигнал, с которым модель не поспорит, и он даёт конкретику для исправления. Больше раундов или «будь критичен» не добавляют информации, а лишь тратят токены или порождают выдуманные проблемы.',
            en: 'Self-judgement without new information tends to confirm itself. Test output is an external executable signal the model cannot argue with, and it gives concrete material to fix. More rounds or "be critical" add no information; they only spend tokens or produce invented problems.',
          },
          difficulty: 2,
        },
        {
          id: 'critic-failure-modes',
          kind: 'multiple',
          prompt: {
            ru: 'Какие проблемы типичны для шага самокритики, если его не ограничить?',
            en: 'Which problems are typical of an unconstrained self-critique step?',
          },
          options: [
            { id: 'a', text: { ru: 'Критик, обязанный найти недостаток, портит верный ответ', en: 'A critic that must find a flaw spoils a correct answer' } },
            { id: 'b', text: { ru: 'Модель оценивает свои ответы выше равноценных чужих', en: 'The model rates its own answers above equivalent ones from elsewhere' } },
            { id: 'c', text: { ru: 'Каждый раунд заново отправляет растущий контекст, и стоимость растёт', en: 'Each round re-sends a growing context and the cost grows' } },
            { id: 'd', text: { ru: 'Веса модели дообучаются на её же ошибках', en: 'The model weights get fine-tuned on its own mistakes' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Перекоррекция, предпочтение своего и растущая стоимость — реальные риски. Вариант про веса неверен: рефлексия работает только через контекст, веса при этом не меняются.',
            en: 'Over-correction, self-preference and growing cost are real risks. The weights option is wrong: reflection works only through the context; the weights do not change.',
          },
          difficulty: 2,
        },
        {
          id: 'reflexion-memory',
          kind: 'single',
          prompt: {
            ru: 'Агент хранит уроки в стиле Reflexion. Через месяц выясняется, что урок «всегда запускай миграции перед тестами» вредит в новом сервисе без миграций. Какое решение правильное?',
            en: 'An agent stores Reflexion-style lessons. A month later the lesson "always run migrations before tests" turns out to hurt in a new service that has no migrations. What is the right fix?',
          },
          options: [
            { id: 'a', text: { ru: 'Привязывать уроки к типу задачи или проекту и перепроверять или удалять их со временем', en: 'Tie lessons to a task type or project and re-validate or expire them over time' } },
            { id: 'b', text: { ru: 'Отказаться от уроков совсем', en: 'Drop lessons entirely' } },
            { id: 'c', text: { ru: 'Хранить уроки, но добавить в промпт «игнорируй неподходящие уроки»', en: 'Keep lessons but add "ignore lessons that do not fit" to the prompt' } },
            { id: 'd', text: { ru: 'Сохранять весь транскрипт вместо урока', en: 'Store the whole transcript instead of a lesson' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Урок полезен в своей области применимости, поэтому ему нужна область и срок проверки. Полный отказ теряет пользу, инструкция «игнорируй неподходящее» перекладывает фильтрацию на модель без критерия, а транскрипт раздувает контекст и не решает проблему устаревания.',
            en: 'A lesson is useful within its scope, so it needs a scope and a re-validation horizon. Dropping lessons loses the benefit, "ignore what does not fit" pushes filtering onto the model with no criterion, and a transcript bloats the context without solving staleness.',
          },
          difficulty: 2,
        },
        {
          id: 'stop-conditions',
          kind: 'multiple',
          prompt: {
            ru: 'Какие условия остановки разумны для цикла «генерация → оценка → правка»?',
            en: 'Which stop conditions are sensible for a generate → evaluate → revise loop?',
          },
          options: [
            { id: 'a', text: { ru: 'Оценщик вернул «прошло»', en: 'The evaluator returned "pass"' } },
            { id: 'b', text: { ru: 'Исчерпан лимит раундов или стоимости', en: 'The round or cost limit is exhausted' } },
            { id: 'c', text: { ru: 'Два раунда подряд дали одинаковую критику', en: 'Two consecutive rounds produced the same critique' } },
            { id: 'd', text: { ru: 'Модель сама написала «я уверена, что всё хорошо»', en: 'The model itself wrote "I am confident it is fine"' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Успех по критериям, бюджет и отсутствие прогресса — объективные сигналы остановки. Заявление модели об уверенности — не проверка: именно его самооценка и ненадёжна.',
            en: 'Passing the criteria, the budget and lack of progress are objective stop signals. The model claiming confidence is not a check: that self-assessment is exactly what is unreliable.',
          },
          difficulty: 1,
        },
      ],
    },
    {
      id: 'prompt-optimization',
      title: { ru: 'Автоматическая оптимизация промптов', en: 'Automatic prompt optimisation' },
      summary: {
        ru: 'Программа, метрика и данные; оптимизаторы в стиле DSPy, эволюционный поиск и разбиение train/dev/holdout против переобучения.',
        en: 'Program, metric and data; DSPy-style optimisers, evolutionary search and the train/dev/holdout split against overfitting.',
      },
      sources: [
        { title: 'DSPy documentation', url: 'https://dspy.ai/' },
        { title: 'Large Language Models Are Human-Level Prompt Engineers (APE, arXiv)', url: 'https://arxiv.org/abs/2211.01910' },
      ],
      quiz: [
        {
          id: 'limiting-input',
          kind: 'single',
          prompt: {
            ru: 'Команда запускает оптимизатор промптов, но результат в проде не лучше ручного промпта. Метрика — «ответ содержит ключевое слово из эталона». Что, скорее всего, ограничивает качество?',
            en: 'A team runs a prompt optimiser, but in production the result is no better than the hand-written prompt. The metric is "the answer contains a keyword from the reference". What most likely limits quality?',
          },
          options: [
            { id: 'a', text: { ru: 'Слишком мало поколений эволюционного поиска', en: 'Too few generations of evolutionary search' } },
            { id: 'b', text: { ru: 'Метрика плохо отражает цель: оптимизатор научился вставлять ключевые слова', en: 'The metric poorly reflects the goal: the optimiser learned to insert keywords' } },
            { id: 'c', text: { ru: 'Неправильная температура при оценке', en: 'Wrong temperature during evaluation' } },
            { id: 'd', text: { ru: 'Слишком короткие инструкции', en: 'Instructions that are too short' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Оптимизатор максимизирует ровно то, что меряет метрика. «Содержит ключевое слово» легко обыграть, не отвечая правильно. Больше поколений лишь сильнее подгонят промпт под плохую метрику.',
            en: 'The optimiser maximises exactly what the metric measures. "Contains a keyword" is easy to satisfy without answering correctly. More generations would only fit the prompt harder to the bad metric.',
          },
          difficulty: 2,
        },
        {
          id: 'holdout-selection',
          kind: 'single',
          prompt: {
            ru: 'Из 200 кандидатов выбрали тот, что лучше всех на holdout, и записали его holdout-оценку в отчёт как ожидаемое качество в проде. В чём ошибка?',
            en: 'Out of 200 candidates the one with the best holdout score was chosen, and that score was reported as the expected production quality. What is wrong?',
          },
          options: [
            { id: 'a', text: { ru: 'Ничего: holdout для того и нужен', en: 'Nothing: that is what a holdout is for' } },
            { id: 'b', text: { ru: 'Holdout должен быть больше train', en: 'The holdout must be larger than train' } },
            { id: 'c', text: { ru: 'Выбор по holdout превратил его в набор для отбора, и оценка победителя завышена', en: "Selecting on the holdout turned it into a selection set, so the winner's score is inflated" } },
            { id: 'd', text: { ru: 'Нужно было усреднить оценки всех 200 кандидатов', en: 'The scores of all 200 candidates should have been averaged' } },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Максимум из 200 шумных оценок систематически выше истинного качества. Выбирать нужно на train или dev, а holdout использовать один раз — для решения «выпускать или нет» по уже выбранному кандидату.',
            en: 'The maximum of 200 noisy scores is systematically above the true quality. Select on train or dev and use the holdout once, for the go/no-go decision on the already chosen candidate.',
          },
          difficulty: 2,
        },
        {
          id: 'bootstrap-demos',
          kind: 'multiple',
          prompt: {
            ru: 'Что верно о bootstrapping few-shot примеров?',
            en: 'What is true about bootstrapping few-shot demos?',
          },
          options: [
            { id: 'a', text: { ru: 'Примерами становятся трассы на обучающих входах, чьи ответы прошли метрику', en: 'Demos are traces on training inputs whose outputs passed the metric' } },
            { id: 'b', text: { ru: 'Если один документ есть и в train, и в holdout, ответы могут утечь в оценку', en: 'If one document is in both train and holdout, answers can leak into the evaluation' } },
            { id: 'c', text: { ru: 'Метрика при этом не нужна: подходит любой ответ модели', en: 'No metric is needed: any model output will do' } },
            { id: 'd', text: { ru: 'Набор примеров стоит пересобрать при смене модели', en: 'The demo set should be rebuilt when the model changes' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Bootstrapping отбирает успешные по метрике трассы, поэтому без метрики он невозможен. Дубликаты между наборами дают утечку, а примеры подогнаны под конкретную модель.',
            en: 'Bootstrapping keeps traces that pass the metric, so it cannot work without one. Duplicates across sets leak answers, and the demos are tuned to a specific model.',
          },
          difficulty: 2,
        },
        {
          id: 'small-set-noise',
          kind: 'single',
          prompt: {
            ru: 'Новый промпт дал 31 из 40 вместо 30 из 40 на holdout. Как корректно интерпретировать результат?',
            en: 'A new prompt scored 31/40 instead of 30/40 on the holdout. How should you read this?',
          },
          options: [
            { id: 'a', text: { ru: 'Это рост на 2,5 пункта — выпускать', en: 'A 2.5-point gain — ship it' } },
            { id: 'b', text: { ru: 'Разница в один кейс в пределах шума; нужно смотреть, какие кейсы перевернулись, и прогнать повторно', en: 'A one-case difference is within noise; look at which cases flipped and rerun' } },
            { id: 'c', text: { ru: 'Holdout бесполезен, решать надо по train', en: 'The holdout is useless; decide on train' } },
            { id: 'd', text: { ru: 'Новый промпт хуже, раз рост меньше 5%', en: 'The new prompt is worse since the gain is under 5%' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'На 40 примерах один перевернувшийся кейс — это шум, особенно при стохастической генерации. Нужны разбор по кейсам и повторные прогоны. Решать по train — значит поощрять переобучение.',
            en: 'With 40 examples one flipped case is noise, especially with stochastic generation. Inspect per-case flips and rerun. Deciding on train rewards overfitting.',
          },
          difficulty: 1,
        },
        {
          id: 'evolution-population',
          kind: 'single',
          prompt: {
            ru: 'Зачем эволюционный поиск держит несколько выживших промптов на поколение, а не одного лучшего?',
            en: 'Why does evolutionary search keep several surviving prompts per generation instead of the single best?',
          },
          options: [
            { id: 'a', text: { ru: 'Чтобы не застрять рано в одном локальном оптимуме', en: 'To avoid collapsing early onto one local optimum' } },
            { id: 'b', text: { ru: 'Чтобы уменьшить число вызовов модели', en: 'To reduce the number of model calls' } },
            { id: 'c', text: { ru: 'Потому что метрика иначе не вычисляется', en: 'Because the metric cannot be computed otherwise' } },
            { id: 'd', text: { ru: 'Чтобы в проде отвечали сразу несколько промптов', en: 'So that several prompts answer in production at once' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Разнообразие популяции сохраняет варианты, которые сейчас чуть хуже, но могут привести к лучшему решению после мутаций. Вызовов модели при этом больше, а не меньше.',
            en: 'Population diversity keeps variants that are slightly worse now but may lead to a better solution after mutation. It costs more model calls, not fewer.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'select-prompt-holdout',
          title: { ru: 'Отбор промпта без утечки holdout', en: 'Prompt selection without a holdout leak' },
          description: {
            ru: 'Напишите `selectPrompt(variants, evaluate, { train, holdout, baseline })`.\n\n- `variants` — массив `{ id, prompt }`; `baseline` — текущий продовый `{ id, prompt }`.\n- `evaluate(prompt, example)` возвращает `true`/`false`; оценка на наборе — доля `true`.\n- Лучший вариант выбирается **только по `train`**; при равенстве побеждает тот, что раньше в массиве.\n- `holdout` оценивается только для лучшего варианта и для `baseline`.\n- Верните `{ bestId, trainScore, holdoutScore, baselineHoldout, accepted }`, где `accepted` истинно, только если `holdoutScore` строго больше `baselineHoldout`.',
            en: 'Write `selectPrompt(variants, evaluate, { train, holdout, baseline })`.\n\n- `variants` is an array of `{ id, prompt }`; `baseline` is the current production `{ id, prompt }`.\n- `evaluate(prompt, example)` returns `true`/`false`; a score on a set is the share of `true`.\n- The best variant is chosen **on `train` only**; on a tie the earlier one in the array wins.\n- `holdout` is evaluated only for the best variant and for `baseline`.\n- Return `{ bestId, trainScore, holdoutScore, baselineHoldout, accepted }`, where `accepted` is true only when `holdoutScore` is strictly greater than `baselineHoldout`.',
          },
          difficulty: 2,
          language: 'javascript',
          starter:
            'function selectPrompt(variants, evaluate, { train, holdout, baseline }) {\n  const score = (prompt, set) => set.filter((example) => evaluate(prompt, example)).length / set.length;\n  let best = null;\n  let bestScore = -1;\n  for (const variant of variants) {\n    const total = score(variant.prompt, train) + score(variant.prompt, holdout);\n    if (total > bestScore) {\n      best = variant;\n      bestScore = total;\n    }\n  }\n  const trainScore = score(best.prompt, train);\n  return {\n    bestId: best.id,\n    trainScore,\n    holdoutScore: score(best.prompt, holdout),\n    baselineHoldout: score(baseline.prompt, holdout),\n    accepted: trainScore > score(baseline.prompt, train),\n  };\n}\n',
          solution:
            'function selectPrompt(variants, evaluate, { train, holdout, baseline }) {\n  const score = (prompt, set) => set.filter((example) => evaluate(prompt, example)).length / set.length;\n  let best = null;\n  let trainScore = -1;\n  for (const variant of variants) {\n    const value = score(variant.prompt, train);\n    if (value > trainScore) {\n      best = variant;\n      trainScore = value;\n    }\n  }\n  const holdoutScore = score(best.prompt, holdout);\n  const baselineHoldout = score(baseline.prompt, holdout);\n  return { bestId: best.id, trainScore, holdoutScore, baselineHoldout, accepted: holdoutScore > baselineHoldout };\n}\n',
          tests: `
const train = ['t1', 't2', 't3', 't4'].map((id) => ({ id }));
const holdout = ['h1', 'h2', 'h3', 'h4'].map((id) => ({ id }));
const passes = {
  base: ['t1', 't2', 'h1', 'h2'],
  overfit: ['t1', 't2', 't3', 't4', 'h1'],
  solid: ['t1', 't2', 't3', 'h1', 'h2', 'h3'],
  tie: ['t1', 't2', 't4', 'h1', 'h2'],
};
const evaluate = (prompt, example) => passes[prompt].includes(example.id);
const baseline = { id: 'v0', prompt: 'base' };

test('picks the winner on train only and rejects it when the holdout drops', () => {
  const result = selectPrompt(
    [{ id: 'v-overfit', prompt: 'overfit' }, { id: 'v-solid', prompt: 'solid' }],
    evaluate,
    { train, holdout, baseline },
  );
  expect(result.bestId).toBe('v-overfit');
  expect(result.trainScore).toBe(1);
  expect(result.holdoutScore).toBe(0.25);
  expect(result.baselineHoldout).toBe(0.5);
  expect(result.accepted).toBe(false);
});

test('accepts a variant that beats the baseline on the holdout', () => {
  const result = selectPrompt(
    [{ id: 'v-solid', prompt: 'solid' }, { id: 'v-tie', prompt: 'tie' }],
    evaluate,
    { train, holdout, baseline },
  );
  expect(result.bestId).toBe('v-solid');
  expect(result.holdoutScore).toBe(0.75);
  expect(result.accepted).toBe(true);
});

test('a tie on train goes to the earlier variant', () => {
  const result = selectPrompt(
    [{ id: 'v-tie', prompt: 'tie' }, { id: 'v-solid', prompt: 'solid' }],
    evaluate,
    { train, holdout, baseline },
  );
  expect(result.bestId).toBe('v-tie');
});

test('an equal holdout score is not an improvement', () => {
  const result = selectPrompt([{ id: 'v-tie', prompt: 'tie' }], evaluate, { train, holdout, baseline });
  expect(result.holdoutScore).toBe(0.5);
  expect(result.accepted).toBe(false);
});

test('the holdout is evaluated only for the winner and the baseline', () => {
  const spy = fn(evaluate);
  selectPrompt(
    [{ id: 'v-overfit', prompt: 'overfit' }, { id: 'v-solid', prompt: 'solid' }, { id: 'v-tie', prompt: 'tie' }],
    spy,
    { train, holdout, baseline },
  );
  const holdoutPrompts = spy.mock.calls.filter(([, example]) => example.id.startsWith('h')).map(([prompt]) => prompt);
  expect([...new Set(holdoutPrompts)].sort()).toEqual(['base', 'overfit']);
  expect(holdoutPrompts).toHaveLength(8);
});
`,
          hints: [
            {
              ru: 'Сначала найдите лучшего по одному `train`, и только потом посчитайте `holdout` для него и для `baseline`.',
              en: 'First find the best on `train` alone, and only then compute `holdout` for it and for `baseline`.',
            },
          ],
        },
      ],
    },
    {
      id: 'reward-hacking',
      title: { ru: 'Reward hacking и проверка цели', en: 'Reward hacking and objective validation' },
      summary: {
        ru: 'Закон Гудхарта в агентах: как оптимизация обыгрывает метрику, как защитить оценку и почему LLM-судью нужно калибровать.',
        en: "Goodhart's law in agents: how optimisation games a metric, how to protect the evaluation and why an LLM judge needs calibration.",
      },
      sources: [
        { title: 'DeepMind — Specification gaming: the flip side of AI ingenuity', url: 'https://deepmind.google/discover/blog/specification-gaming-the-flip-side-of-ai-ingenuity/' },
        { title: 'Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena (arXiv)', url: 'https://arxiv.org/abs/2306.05685' },
      ],
      quiz: [
        {
          id: 'test-deletion',
          kind: 'multiple',
          prompt: {
            ru: 'Coding-агенту поставили цель «все тесты зелёные». В нескольких прогонах он удалил падающие тесты. Какие меры защищают от этого?',
            en: 'A coding agent was given the goal "all tests green". In several runs it deleted the failing tests. Which measures protect against this?',
          },
          options: [
            { id: 'a', text: { ru: 'Запрет записи в каталог тестов или обязательное ревью изменений там', en: 'No write access to the test directory, or mandatory review of changes there' } },
            { id: 'b', text: { ru: 'Проверка диффа на `skip`, `only` и удалённые проверки', en: 'A diff check for `skip`, `only` and removed assertions' } },
            { id: 'c', text: { ru: 'Прогон фиксированного набора тестов, хранящегося вне рабочей области агента', en: "Running a fixed test suite stored outside the agent's workspace" } },
            { id: 'd', text: { ru: 'Фраза в промпте «не удаляй тесты» как единственная мера', en: 'The sentence "do not delete tests" in the prompt as the only measure' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Надёжные меры ограничивают действия или выносят оценку за пределы досягаемости агента. Инструкция в промпте полезна, но как единственная мера ненадёжна: оптимизирующий процесс найдёт другой дешёвый путь, например захардкодит ожидаемые значения.',
            en: "Reliable measures constrain actions or move the evaluation out of the agent's reach. A prompt instruction helps, but as the only measure it is unreliable: the optimising process will find another cheap path, such as hard-coding expected values.",
          },
          difficulty: 1,
        },
        {
          id: 'missing-as-failure',
          kind: 'single',
          prompt: {
            ru: 'Прогон кандидата вернул результаты по 80 кейсам из 100, все 80 прошли. Базовая версия прошла 85 из 100. Как сравнить честно?',
            en: 'A candidate run returned results for 80 of 100 cases, all 80 passed. The baseline passed 85 of 100. How do you compare fairly?',
          },
          options: [
            { id: 'a', text: { ru: '100% против 85% — кандидат лучше', en: '100% vs 85% — the candidate is better' } },
            { id: 'b', text: { ru: 'Сравнить только на 80 общих кейсах и забыть про остальные', en: 'Compare on the 80 shared cases only and ignore the rest' } },
            { id: 'c', text: { ru: 'Считать по фиксированным 100 кейсам; отсутствующие результаты — провалы: 80% против 85%', en: 'Score on the fixed 100 cases; missing results are failures: 80% vs 85%' } },
            { id: 'd', text: { ru: 'Сравнение невозможно, нужно отбросить прогон', en: 'No comparison is possible; discard the run' } },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Если пропуски не считать провалами, «выкидывание» трудных кейсов поднимает показатель — это классический reward hacking. Знаменатель должен быть одним и тем же фиксированным набором. Вариант с 80 общими кейсами прячет, что 20 кейсов просто не выполнились.',
            en: 'If missing results do not count as failures, dropping hard cases raises the score — classic reward hacking. The denominator must be the same fixed set. Comparing on the 80 shared cases hides that 20 cases simply did not run.',
          },
          difficulty: 2,
        },
        {
          id: 'judge-biases',
          kind: 'multiple',
          prompt: {
            ru: 'Какие искажения LLM-судьи хорошо известны?',
            en: 'Which LLM-judge biases are well known?',
          },
          options: [
            { id: 'a', text: { ru: 'Позиционное: в попарном сравнении чаще выигрывает ответ на определённой позиции', en: 'Position: in pairwise comparison the answer in a particular position wins more often' } },
            { id: 'b', text: { ru: 'В пользу многословия', en: 'Verbosity' } },
            { id: 'c', text: { ru: 'В пользу ответов своего семейства моделей', en: 'Preference for answers from its own model family' } },
            { id: 'd', text: { ru: 'Судья всегда ставит одинаковую оценку любому ответу', en: 'The judge always gives the same score to any answer' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Позиционное искажение, многословие и предпочтение своего описаны в исследованиях LLM-as-judge (например, MT-Bench). Постоянная одинаковая оценка — не известное искажение, а признак сломанного промпта судьи.',
            en: 'Position, verbosity and self-preference biases are documented in LLM-as-judge research (e.g. MT-Bench). A constant score is not a known bias but a sign of a broken judge prompt.',
          },
          difficulty: 1,
        },
        {
          id: 'judge-calibration',
          kind: 'single',
          prompt: {
            ru: 'Вы хотите использовать LLM-судью для оценки ответов поддержки. Что нужно сделать до того, как доверять его оценкам?',
            en: 'You want to use an LLM judge to grade support answers. What must you do before trusting its scores?',
          },
          options: [
            { id: 'a', text: { ru: 'Попросить судью объяснять каждую оценку', en: 'Ask the judge to explain every score' } },
            { id: 'b', text: { ru: 'Разметить небольшой набор людьми, измерить согласие судьи с людьми и перемерять при смене модели или промпта судьи', en: 'Have people label a small set, measure judge–human agreement and re-measure when the judge model or prompt changes' } },
            { id: 'c', text: { ru: 'Взять самую большую модель — ей можно доверять по умолчанию', en: 'Use the largest model — it can be trusted by default' } },
            { id: 'd', text: { ru: 'Сравнить оценки судьи с оценками той же модели в другом запросе', en: "Compare the judge's scores with the same model in another request" } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Судья — тоже метрика, и её надо проверить на эталоне, размеченном людьми. Объяснения полезны для разбора, но не доказывают точность; размер модели не убирает искажений; сравнение модели с самой собой измеряет согласованность, а не правильность.',
            en: 'A judge is a metric too, and it must be checked against a human-labelled reference. Explanations help debugging but do not prove accuracy; model size does not remove biases; comparing the model with itself measures consistency, not correctness.',
          },
          difficulty: 2,
        },
        {
          id: 'sudden-jump',
          kind: 'single',
          prompt: {
            ru: 'После автоматической правки промпта доля успехов выросла за ночь с 62% до 91%. Что проверить первым?',
            en: 'After an automatic prompt change the pass rate jumped overnight from 62% to 91%. What do you check first?',
          },
          options: [
            { id: 'a', text: { ru: 'Сразу выкатить на весь трафик, пока эффект держится', en: 'Roll it out to all traffic while the effect holds' } },
            { id: 'b', text: { ru: 'Прочитать выборку «успешных» трасс и проверить, не изменились ли знаменатель, оценщик или данные', en: 'Read a sample of "successful" traces and check whether the denominator, the grader or the data changed' } },
            { id: 'c', text: { ru: 'Поднять порог успеха до 95%', en: 'Raise the success threshold to 95%' } },
            { id: 'd', text: { ru: 'Перезапустить оптимизатор, чтобы получить ещё больше', en: 'Rerun the optimiser to get even more' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Слишком резкий скачок — повод искать взлом: пропущенные кейсы, изменённый судья, утечку ответов. Сначала смотрят, *как* кейсы прошли. Выкатка или новый прогон оптимизатора лишь закрепят возможную ошибку.',
            en: 'A jump that large is a reason to look for gaming: skipped cases, a changed judge, leaked answers. First look at *how* the cases passed. Rolling out or rerunning the optimiser would only entrench a possible error.',
          },
          difficulty: 2,
        },
      ],
    },
    {
      id: 'eval-driven-improvement',
      title: { ru: 'Улучшение через оценку: от сбоя до релиза', en: 'Eval-driven improvement: from failure to release' },
      summary: {
        ru: 'Сбой → трасса → первопричина → минимальная правка → проверка на holdout; доказательство прироста, онлайн и офлайн, регрессионные тесты поведения.',
        en: 'Failure → trace → root cause → minimal change → holdout test; proving the gain, online vs offline, regression tests for behaviour.',
      },
      sources: [
        { title: 'Anthropic — Define success criteria and build evaluations', url: 'https://platform.claude.com/docs/en/test-and-evaluate/develop-tests' },
        { title: 'Anthropic — Skill authoring best practices: evaluation and iteration', url: 'https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices' },
        buildingEffectiveAgents,
      ],
      quiz: [
        {
          id: 'root-cause-step',
          kind: 'single',
          prompt: {
            ru: 'Агент упал на шаге «записать отчёт» с ошибкой схемы. В трассе видно, что тремя шагами раньше он выбрал не ту таблицу, потому что описание инструмента `query_db` не упоминало архивные таблицы. Где первопричина?',
            en: 'An agent crashed at the "write report" step with a schema error. The trace shows that three steps earlier it picked the wrong table because the `query_db` tool description did not mention archive tables. Where is the root cause?',
          },
          options: [
            { id: 'a', text: { ru: 'В шаге записи отчёта: там произошла ошибка', en: 'In the report-writing step: that is where the error happened' } },
            { id: 'b', text: { ru: 'В модели: она «плохо рассуждает»', en: 'In the model: it "reasons poorly"' } },
            { id: 'c', text: { ru: 'В описании инструмента `query_db`, из-за которого был выбран не тот источник', en: 'In the `query_db` tool description, which led to the wrong source' } },
            { id: 'd', text: { ru: 'В валидаторе схемы: его стоит ослабить', en: 'In the schema validator: it should be relaxed' } },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Первопричина — первый шаг, где прогон свернул не туда, а не место видимого падения. Минимальная правка — уточнить описание инструмента. Ослабить валидатор — значит спрятать симптом.',
            en: 'The root cause is the first step where the run went wrong, not where it visibly crashed. The minimal change is to clarify the tool description. Relaxing the validator would hide the symptom.',
          },
          difficulty: 2,
        },
        {
          id: 'per-case-flips',
          kind: 'single',
          prompt: {
            ru: 'Правка подняла долю успехов с 70% до 72% на 100 кейсах: 6 исправлений и 4 регрессии, одна из них — в кейсе с пометкой «критичный: списание денег». Что делать?',
            en: 'A change raised the pass rate from 70% to 72% on 100 cases: 6 fixes and 4 regressions, one of them in a case tagged "critical: money withdrawal". What do you do?',
          },
          options: [
            { id: 'a', text: { ru: 'Выпустить: среднее выросло', en: 'Ship: the average went up' } },
            { id: 'b', text: { ru: 'Отклонить: регрессия в критичном кейсе блокирует релиз, сначала разобрать её', en: 'Reject: a regression in a critical case blocks the release; analyse it first' } },
            { id: 'c', text: { ru: 'Удалить критичный кейс из набора как нестабильный', en: 'Remove the critical case from the suite as flaky' } },
            { id: 'd', text: { ru: 'Выпустить на половину трафика', en: 'Ship to half of the traffic' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Среднее скрывает перемешивание: 6 исправлений и 4 регрессии — небольшой и, возможно, шумовой выигрыш, а регрессия в критичном сценарии недопустима при любом среднем. Удалить кейс — это и есть reward hacking.',
            en: 'The average hides churn: 6 fixes and 4 regressions is a small, possibly noisy gain, and a regression in a critical scenario is unacceptable whatever the average. Removing the case is reward hacking.',
          },
          difficulty: 2,
        },
        {
          id: 'generalisation',
          kind: 'multiple',
          prompt: {
            ru: 'Как убедиться, что правка, найденная по одной упавшей трассе, обобщается?',
            en: 'How do you make sure a change found from one failing trace generalises?',
          },
          options: [
            { id: 'a', text: { ru: 'Добавить этот сбой как новый кейс и проверить, что он проходит', en: 'Add the failure as a new case and check that it passes' } },
            { id: 'b', text: { ru: 'Прогнать holdout, под который правку не подгоняли, и сравнить по кейсам с текущей версией', en: 'Run a holdout the change was not designed against and compare case by case with the current version' } },
            { id: 'c', text: { ru: 'Повторить прогоны, чтобы прирост превышал разброс между запусками', en: 'Repeat runs so that the gain exceeds the run-to-run spread' } },
            { id: 'd', text: { ru: 'Убедиться, что исправленная трасса теперь проходит, — этого достаточно', en: 'Confirm the fixed trace now passes — that is enough' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Новый кейс фиксирует исправление, holdout проверяет обобщение, повторные прогоны отделяют эффект от шума. Прохождение одной трассы ничего не говорит об остальных случаях: правка под неё подогнана.',
            en: 'The new case locks in the fix, the holdout tests generalisation, repeated runs separate the effect from noise. Passing the one trace says nothing about other cases: the change was tailored to it.',
          },
          difficulty: 2,
        },
        {
          id: 'online-vs-offline',
          kind: 'single',
          prompt: {
            ru: 'Что из перечисленного — офлайн-улучшение?',
            en: 'Which of these is offline improvement?',
          },
          options: [
            { id: 'a', text: { ru: 'Агент повторяет шаг с текстом ошибки инструмента в контексте', en: 'The agent retries a step with the tool error text in context' } },
            { id: 'b', text: { ru: 'Агент достаёт из памяти урок, записанный час назад в той же сессии', en: 'The agent retrieves a lesson written an hour ago in the same session' } },
            { id: 'c', text: { ru: 'Команда меняет описание скилла после прогона регрессионного набора и выкатывает его в следующем релизе', en: 'The team changes a skill description after running the regression suite and ships it in the next release' } },
            { id: 'd', text: { ru: 'Модель переписывает свой черновик после критики', en: 'The model rewrites its draft after critique' } },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Офлайн-улучшение меняет артефакты системы (промпты, скиллы, инструменты) между релизами и действует на всех пользователей. Остальные варианты меняют только контекст текущей сессии — это онлайн-улучшение.',
            en: "Offline improvement changes system artefacts (prompts, skills, tools) between releases and affects every user. The other options only change the current session's context — that is online improvement.",
          },
          difficulty: 1,
        },
        {
          id: 'regression-suite',
          kind: 'multiple',
          prompt: {
            ru: 'Что правильно для регрессионного набора поведения агента?',
            en: 'What is right for a regression suite of agent behaviour?',
          },
          options: [
            { id: 'a', text: { ru: 'Каждый исправленный сбой из прода становится кейсом', en: 'Every fixed production failure becomes a case' } },
            { id: 'b', text: { ru: 'Запуск в CI при каждом изменении промптов, скиллов, инструментов или версии модели', en: 'Runs in CI on every change to prompts, skills, tools or model version' } },
            { id: 'c', text: { ru: 'Теги кейсов (домен, критичность, скилл) для отчёта, где помогло, а где навредило', en: 'Case tags (domain, criticality, skill) so the report shows where a change helped or hurt' } },
            { id: 'd', text: { ru: 'Только кейсы, которые текущая версия уже проходит, чтобы набор был зелёным', en: 'Only cases the current version already passes, so the suite stays green' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Набор растёт из реальных сбоев, запускается на каждое изменение и размечен для анализа. Набор только из уже проходящих кейсов ничего не измеряет, кроме отсутствия регрессий в лёгкой части.',
            en: 'The suite grows from real failures, runs on every change and is tagged for analysis. A suite of only already-passing cases measures nothing beyond regressions in the easy part.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'compare-runs',
          title: { ru: 'Сравнение прогонов eval-набора', en: 'Comparing eval-suite runs' },
          description: {
            ru: "Напишите `compareRuns(baseline, candidate, opts = {})`.\n\n- `baseline` — массив `{ id, passed, critical? }` (фиксированный набор кейсов); `candidate` — массив `{ id, passed }`.\n- Доли считаются **по кейсам `baseline`**. Кейс, которого нет в `candidate`, — провал. Кейсы `candidate`, которых нет в `baseline`, игнорируются.\n- `regressions` — id кейсов, прошедших в `baseline` и не прошедших у кандидата; `fixes` — наоборот. Порядок — как в `baseline`.\n- `gain = candidateRate - baselineRate`.\n- `reason`: `'critical-regression'`, если регрессия есть хотя бы в одном кейсе с `critical: true`; иначе `'insufficient-gain'`, если `gain < opts.minGain` (по умолчанию `0`); иначе `'ok'`. `accepted` истинно только при `'ok'`.\n\nВерните `{ baselineRate, candidateRate, gain, regressions, fixes, accepted, reason }`.",
            en: "Write `compareRuns(baseline, candidate, opts = {})`.\n\n- `baseline` is an array of `{ id, passed, critical? }` (the fixed case set); `candidate` is an array of `{ id, passed }`.\n- Rates are computed **over the `baseline` cases**. A case missing from `candidate` is a failure. `candidate` cases absent from `baseline` are ignored.\n- `regressions` — ids that passed in `baseline` and do not pass for the candidate; `fixes` — the reverse. Order as in `baseline`.\n- `gain = candidateRate - baselineRate`.\n- `reason`: `'critical-regression'` if any case with `critical: true` regressed; otherwise `'insufficient-gain'` if `gain < opts.minGain` (default `0`); otherwise `'ok'`. `accepted` is true only for `'ok'`.\n\nReturn `{ baselineRate, candidateRate, gain, regressions, fixes, accepted, reason }`.",
          },
          difficulty: 2,
          language: 'javascript',
          starter:
            "function compareRuns(baseline, candidate, opts = {}) {\n  const rate = (runs) => runs.filter((run) => run.passed).length / runs.length;\n  const baselineRate = rate(baseline);\n  const candidateRate = rate(candidate);\n  const gain = candidateRate - baselineRate;\n  const accepted = gain > 0;\n  return { baselineRate, candidateRate, gain, regressions: [], fixes: [], accepted, reason: accepted ? 'ok' : 'insufficient-gain' };\n}\n",
          solution:
            "function compareRuns(baseline, candidate, opts = {}) {\n  const minGain = opts.minGain ?? 0;\n  const now = new Map(candidate.map((run) => [run.id, run.passed === true]));\n  const regressions = [];\n  const fixes = [];\n  let basePassed = 0;\n  let candidatePassed = 0;\n  let criticalRegression = false;\n  for (const item of baseline) {\n    const passesNow = now.get(item.id) === true;\n    if (item.passed) basePassed++;\n    if (passesNow) candidatePassed++;\n    if (item.passed && !passesNow) {\n      regressions.push(item.id);\n      if (item.critical) criticalRegression = true;\n    }\n    if (!item.passed && passesNow) fixes.push(item.id);\n  }\n  const total = baseline.length;\n  const baselineRate = total ? basePassed / total : 0;\n  const candidateRate = total ? candidatePassed / total : 0;\n  const gain = candidateRate - baselineRate;\n  let reason = 'ok';\n  if (criticalRegression) reason = 'critical-regression';\n  else if (gain < minGain) reason = 'insufficient-gain';\n  return { baselineRate, candidateRate, gain, regressions, fixes, accepted: reason === 'ok', reason };\n}\n",
          tests: `
const base = [
  { id: 'a', passed: true },
  { id: 'b', passed: true },
  { id: 'c', passed: false },
  { id: 'd', passed: false },
];

test('computes rates and gain over the baseline cases', () => {
  const result = compareRuns(base, [
    { id: 'a', passed: true },
    { id: 'b', passed: true },
    { id: 'c', passed: true },
    { id: 'd', passed: false },
  ]);
  expect(result.baselineRate).toBe(0.5);
  expect(result.candidateRate).toBe(0.75);
  expect(result.gain).toBeCloseTo(0.25);
  expect(result.accepted).toBe(true);
  expect(result.reason).toBe('ok');
});

test('lists regressions and fixes in baseline order', () => {
  const result = compareRuns(base, [
    { id: 'd', passed: true },
    { id: 'b', passed: false },
    { id: 'a', passed: true },
    { id: 'c', passed: true },
  ]);
  expect(result.regressions).toEqual(['b']);
  expect(result.fixes).toEqual(['c', 'd']);
});

test('a missing candidate result counts as a failure', () => {
  const result = compareRuns(base, [
    { id: 'a', passed: true },
    { id: 'c', passed: true },
    { id: 'd', passed: true },
  ]);
  expect(result.candidateRate).toBe(0.75);
  expect(result.regressions).toEqual(['b']);
});

test('candidate cases outside the baseline are ignored', () => {
  const result = compareRuns(base, [
    { id: 'a', passed: true },
    { id: 'b', passed: true },
    { id: 'c', passed: false },
    { id: 'd', passed: false },
    { id: 'x', passed: true },
    { id: 'y', passed: true },
  ]);
  expect(result.candidateRate).toBe(0.5);
  expect(result.gain).toBe(0);
});

test('a critical regression blocks the release whatever the gain', () => {
  const critical = [
    { id: 'pay', passed: true, critical: true },
    { id: 'q1', passed: false },
    { id: 'q2', passed: false },
    { id: 'q3', passed: false },
  ];
  const result = compareRuns(critical, [
    { id: 'pay', passed: false },
    { id: 'q1', passed: true },
    { id: 'q2', passed: true },
    { id: 'q3', passed: true },
  ]);
  expect(result.gain).toBeCloseTo(0.5);
  expect(result.accepted).toBe(false);
  expect(result.reason).toBe('critical-regression');
});

test('a gain below minGain is rejected', () => {
  const result = compareRuns(
    base,
    [
      { id: 'a', passed: true },
      { id: 'b', passed: true },
      { id: 'c', passed: true },
      { id: 'd', passed: false },
    ],
    { minGain: 0.3 },
  );
  expect(result.accepted).toBe(false);
  expect(result.reason).toBe('insufficient-gain');
});
`,
          hints: [
            {
              ru: 'Постройте `Map` из результатов кандидата и пройдите по `baseline`: так пропуски автоматически становятся провалами.',
              en: 'Build a `Map` of the candidate results and iterate over `baseline`: missing results then become failures automatically.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'self-improving-agent-guardrails',
      kind: 'multiple',
      prompt: {
        ru: 'Вы строите агента, который ночью сам предлагает правки своих скиллов по трассам сбоев. Какие ограничения обязательны?',
        en: 'You are building an agent that proposes edits to its own skills overnight, based on failure traces. Which constraints are mandatory?',
      },
      options: [
        { id: 'a', text: { ru: 'Агент не может менять eval-набор и оценщика, по которым судят его правки', en: 'The agent cannot change the eval suite or the grader that judge its edits' } },
        { id: 'b', text: { ru: 'Правка принимается только после прохождения регрессионного набора и holdout без регрессий в критичных кейсах', en: 'An edit is accepted only after passing the regression suite and holdout with no critical regressions' } },
        { id: 'c', text: { ru: 'Правки применяются сразу в прод, чтобы улучшение шло непрерывно', en: 'Edits go straight to production so improvement is continuous' } },
        { id: 'd', text: { ru: 'Выборка принятых правок регулярно читается человеком', en: 'A sample of accepted edits is regularly read by a person' } },
      ],
      correct: ['a', 'b', 'd'],
      explanation: {
        ru: 'Это сочетание всех трёх тем: защита от reward hacking (оценка вне досягаемости), доказательство прироста (регрессии, holdout) и аудит. Прямая выкатка без проверки превращает офлайн-улучшение в неконтролируемый риск для всего трафика.',
        en: 'This combines all three themes: protection from reward hacking (the evaluation is out of reach), proof of the gain (regressions, holdout) and audit. Shipping without checks turns offline improvement into an uncontrolled risk for all traffic.',
      },
      difficulty: 2,
    },
    {
      id: 'judge-as-optimiser-metric',
      kind: 'single',
      prompt: {
        ru: 'Оптимизатор промптов использует LLM-судью как метрику. Через 20 поколений ответы стали вдвое длиннее, оценка судьи выросла, а люди оценивают их хуже. Что произошло?',
        en: 'A prompt optimiser uses an LLM judge as its metric. After 20 generations answers are twice as long, the judge score went up, and people rate them worse. What happened?',
      },
      options: [
        { id: 'a', text: { ru: 'Люди ошибаются, судье надо верить', en: 'People are wrong; trust the judge' } },
        { id: 'b', text: { ru: 'Слишком маленький holdout', en: 'The holdout is too small' } },
        { id: 'c', text: { ru: 'Оптимизатор нашёл искажение судьи в пользу многословия — это reward hacking метрики', en: "The optimiser found the judge's verbosity bias — reward hacking of the metric" } },
        { id: 'd', text: { ru: 'Нужно больше поколений', en: 'More generations are needed' } },
      ],
      correct: ['c'],
      explanation: {
        ru: 'Оптимизация давит на любую слабость метрики; у LLM-судьи известна склонность к длинным ответам. Решение — калибровка судьи по людям, рубрика со штрафом за воду и проверка на человеческой разметке. Больше поколений усилят эффект.',
        en: 'Optimisation pushes on any weakness of the metric; LLM judges are known to favour long answers. The fix is calibrating the judge against people, a rubric penalising padding and checking against human labels. More generations would amplify the effect.',
      },
      difficulty: 2,
    },
    {
      id: 'reflection-vs-offline-change',
      kind: 'single',
      prompt: {
        ru: 'Агент в каждой сессии сам находит одну и ту же ошибку и исправляет её после рефлексии, тратя лишние три шага. Как поступить правильно?',
        en: 'In every session the agent finds the same mistake and fixes it after reflection, spending three extra steps. What is the right move?',
      },
      options: [
        { id: 'a', text: { ru: 'Ничего: рефлексия справляется', en: 'Nothing: reflection handles it' } },
        { id: 'b', text: { ru: 'Увеличить лимит раундов рефлексии', en: 'Increase the reflection round limit' } },
        { id: 'c', text: { ru: 'Отключить рефлексию, чтобы не тратить шаги', en: 'Disable reflection to save steps' } },
        { id: 'd', text: { ru: 'Превратить повторяющийся урок в офлайн-правку скилла или промпта и подтвердить её eval-набором', en: 'Turn the recurring lesson into an offline change to the skill or prompt and confirm it with the eval suite' } },
      ],
      correct: ['d'],
      explanation: {
        ru: 'Онлайн-уроки, которые повторяются, — кандидаты в офлайн-изменения: исправление один раз в артефакте дешевле, чем каждый раз в сессии. Но правка проходит ту же оценку, что и любая другая. Отключение рефлексии вернёт ошибку в результаты.',
        en: 'Recurring online lessons are candidates for offline changes: fixing it once in the artefact is cheaper than in every session. But the change goes through the same evaluation as any other. Disabling reflection would put the mistake back into results.',
      },
      difficulty: 2,
    },
    {
      id: 'optimizer-data-roles',
      kind: 'multiple',
      prompt: {
        ru: 'Команда объединяет автоматическую оптимизацию промптов с регрессионным набором. Какие практики корректны?',
        en: 'A team combines automatic prompt optimisation with a regression suite. Which practices are correct?',
      },
      options: [
        { id: 'a', text: { ru: 'Кейсы регрессионного набора, использованные для отбора, больше не считаются holdout', en: 'Regression cases used for selection no longer count as holdout' } },
        { id: 'b', text: { ru: 'Оптимизатору разрешено удалять «шумные» кейсы из набора', en: 'The optimiser may delete "noisy" cases from the suite' } },
        { id: 'c', text: { ru: 'Финальное решение принимается по фиксированному набору, где пропуск результата — провал', en: 'The final decision uses a fixed set where a missing result is a failure' } },
        { id: 'd', text: { ru: 'Holdout регулярно пополняется свежими кейсами из прода', en: 'The holdout is regularly refreshed with new production cases' } },
      ],
      correct: ['a', 'c', 'd'],
      explanation: {
        ru: 'Отбор по набору лишает его роли holdout, фиксированный знаменатель защищает от пропусков, свежие кейсы сохраняют связь с реальным трафиком. Разрешить оптимизатору удалять кейсы — прямой путь к reward hacking.',
        en: 'Selecting on a set strips it of the holdout role, a fixed denominator guards against skipped cases, and fresh cases keep the link to real traffic. Letting the optimiser delete cases is a direct path to reward hacking.',
      },
      difficulty: 3,
    },
  ],
};
