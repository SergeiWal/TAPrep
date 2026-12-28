import type { SectionDef } from '../../../types';

const buildingAgents = { title: 'Anthropic — Building effective agents', url: 'https://www.anthropic.com/engineering/building-effective-agents' };
const parallelToolUse = { title: 'Claude Docs — Parallel tool use', url: 'https://platform.claude.com/docs/en/agents-and-tools/tool-use/parallel-tool-use' };

export const agentLoops: SectionDef = {
  id: 'agent-loops',
  title: { ru: 'Агентные циклы', en: 'Agent loops' },
  summary: {
    ru: 'Цикл think — act — observe, ReAct и plan — execute — reflect, бюджеты и условия остановки, зацикливание, параллельные вызовы и самокоррекция.',
    en: 'The think–act–observe loop, ReAct and plan–execute–reflect, budgets and stop conditions, runaway loops, parallel calls and self-correction.',
  },
  articles: [
    {
      id: 'react-vs-plan-execute',
      title: { ru: 'ReAct и plan — execute — reflect', en: 'ReAct vs plan–execute–reflect' },
      summary: {
        ru: 'Как устроен цикл агента и когда пошаговое рассуждение выигрывает у явного плана.',
        en: 'How the agent loop works and when step-by-step reasoning beats an explicit plan.',
      },
      sources: [buildingAgents, { title: 'ReAct: Synergizing Reasoning and Acting in Language Models (arXiv)', url: 'https://arxiv.org/abs/2210.03629' }],
      quiz: [
        {
          id: 'debug-unknown-codebase',
          kind: 'single',
          prompt: {
            ru: 'Агент чинит падающий тест в незнакомом репозитории. Где искать причину — неизвестно, каждый прочитанный файл меняет гипотезу. Какая схема цикла подходит лучше?',
            en: 'An agent fixes a failing test in an unfamiliar repository. Where the cause is is unknown, and every file it reads changes the hypothesis. Which loop scheme fits better?',
          },
          options: [
            { id: 'a', text: { ru: 'Plan — execute: составить полный план из 10 шагов и выполнить его без пересмотра', en: 'Plan–execute: write a full 10-step plan and run it without revisiting' } },
            { id: 'b', text: { ru: 'ReAct: решать следующий шаг по результату предыдущего', en: 'ReAct: decide the next step from the result of the previous one' } },
            { id: 'c', text: { ru: 'Один вызов модели без инструментов', en: 'A single model call without tools' } },
            { id: 'd', text: { ru: 'Параллельно выполнить все возможные чтения файлов', en: 'Run every possible file read in parallel' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Когда каждый шаг приносит информацию, меняющую курс, нужна адаптивность ReAct. Заранее составленный план устареет после первого же наблюдения, а «прочитать всё» переполнит контекст.',
            en: 'When each step brings information that changes course, ReAct adaptivity is needed. A plan written up front goes stale after the first observation, and "read everything" overflows the context.',
          },
          difficulty: 1,
        },
        {
          id: 'migration-approval',
          kind: 'single',
          prompt: {
            ru: 'Агент переименовывает поле в 40 сервисах. Ошибка дорогая, команда хочет видеть, что будет сделано, до изменений. Что выбрать?',
            en: 'An agent renames a field across 40 services. A mistake is expensive, and the team wants to see what will be done before any change. What do you choose?',
          },
          options: [
            { id: 'a', text: { ru: 'ReAct без плана: агент сам разберётся по ходу', en: 'ReAct without a plan: the agent figures it out on the way' } },
            { id: 'b', text: { ru: 'Попросить модель в конце написать отчёт о сделанном', en: 'Ask the model to write a report of what it did at the end' } },
            { id: 'c', text: { ru: 'Явный план, утверждение человеком, затем выполнение с рефлексией после каждой вехи', en: 'An explicit plan, human approval, then execution with reflection after each milestone' } },
            { id: 'd', text: { ru: 'Увеличить максимальное число шагов', en: 'Raise the maximum number of steps' } },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Явный план — артефакт, который можно проверить и утвердить до изменений; рефлексия на вехах ловит отклонения. Отчёт в конце приходит слишком поздно, а лимит шагов не даёт прозрачности.',
            en: 'An explicit plan is an artifact that can be reviewed and approved before changes; reflection at milestones catches deviations. A report at the end comes too late, and a step limit gives no transparency.',
          },
          difficulty: 1,
        },
        {
          id: 'react-weaknesses',
          kind: 'multiple',
          prompt: { ru: 'Какие проблемы типичны для чистого ReAct в длинной сессии?', en: 'Which problems are typical for pure ReAct in a long session?' },
          options: [
            { id: 'a', text: { ru: 'Глобальная цель выпадает из фокуса', en: 'The global goal drifts out of focus' } },
            { id: 'b', text: { ru: 'Вызов модели на каждый шаг, много токенов', en: 'A model call per step, many tokens' } },
            { id: 'c', text: { ru: 'Склонность повторять одно и то же действие', en: 'A tendency to repeat the same action' } },
            { id: 'd', text: { ru: 'Невозможность реагировать на неожиданный результат инструмента', en: 'Inability to react to an unexpected tool result' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'ReAct решает каждый шаг заново, поэтому дорог, теряет длинную цель и легко зацикливается. Реакция на неожиданное, наоборот, его сильная сторона.',
            en: 'ReAct re-decides every step, so it is expensive, loses a long goal and loops easily. Reacting to the unexpected is, on the contrary, its strength.',
          },
          difficulty: 2,
        },
        {
          id: 'ground-truth',
          kind: 'single',
          prompt: { ru: 'Что в цикле агента служит «ground truth» для оценки прогресса?', en: 'What serves as "ground truth" for judging progress in an agent loop?' },
          options: [
            { id: 'a', text: { ru: 'Уверенность модели в своём ответе', en: 'The model’s confidence in its answer' } },
            { id: 'b', text: { ru: 'Результаты инструментов и выполнения кода, полученные от среды', en: 'Tool and code execution results obtained from the environment' } },
            { id: 'c', text: { ru: 'Системный промпт', en: 'The system prompt' } },
            { id: 'd', text: { ru: 'Длина рассуждения на шаге', en: 'The length of the reasoning at a step' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Агент оценивает прогресс по тому, что вернула среда: вывод тестов, ответ API, содержимое файла. Самооценка модели может ошибаться в любую сторону.',
            en: 'An agent judges progress by what the environment returned: test output, an API response, file contents. The model’s self-assessment can be wrong in either direction.',
          },
          difficulty: 1,
        },
        {
          id: 'hybrid-design',
          kind: 'single',
          prompt: {
            ru: 'Вы проектируете агента для работы с кодом. Какая комбинация схем обычно оказывается самой практичной?',
            en: 'You design a coding agent. Which combination of schemes usually turns out most practical?',
          },
          options: [
            { id: 'a', text: { ru: 'Сначала исследование и план без изменений, затем пошаговое выполнение с перепланированием после вех', en: 'First explore and plan without changes, then execute step by step and re-plan after milestones' } },
            { id: 'b', text: { ru: 'Только план: исполнитель никогда не возвращается к модели-планировщику', en: 'Plan only: the executor never returns to the planner model' } },
            { id: 'c', text: { ru: 'Только ReAct с лимитом в 3 шага', en: 'ReAct only, with a 3-step limit' } },
            { id: 'd', text: { ru: 'Рефлексия после каждого вызова инструмента отдельной большой моделью', en: 'Reflection by a separate large model after every tool call' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Гибрид берёт прозрачность плана и адаптивность ReAct — так устроен plan mode в Claude Code. План без возврата не адаптируется, а рефлексия после каждого вызова удваивает стоимость без пропорциональной пользы.',
            en: 'A hybrid takes the transparency of a plan and the adaptivity of ReAct — that is how plan mode in Claude Code works. A plan with no way back does not adapt, and reflection after every call doubles the cost without proportional benefit.',
          },
          difficulty: 2,
        },
      ],
    },
    {
      id: 'termination-budgets',
      title: { ru: 'Условия остановки и бюджеты', en: 'Termination conditions and budgets' },
      summary: {
        ru: 'Критерии успеха, бюджеты шагов, токенов, времени и денег, жёсткий дедлайн и аккуратный частичный результат.',
        en: 'Success criteria, step, token, time and money budgets, a hard deadline and a graceful partial result.',
      },
      sources: [buildingAgents, { title: 'Claude Docs — Tool runner', url: 'https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-runner' }],
      quiz: [
        {
          id: 'deadline-overrun',
          kind: 'single',
          prompt: {
            ru: 'Исследовательский агент должен ответить за 60 с. Лимит — 10 шагов по 6 с, но прогоны иногда идут 90 с: один поиск висит 40 с. Как исправить?',
            en: 'A research agent must answer within 60 s. The limit is 10 steps of 6 s, but runs sometimes take 90 s: one search hangs for 40 s. How do you fix it?',
          },
          options: [
            { id: 'a', text: { ru: 'Уменьшить число шагов до 5', en: 'Cut the number of steps to 5' } },
            { id: 'b', text: { ru: 'Абсолютный дедлайн, проверка до каждого шага и таймаут инструмента не больше оставшегося времени', en: 'An absolute deadline, a check before each step and a tool timeout no larger than the time left' } },
            { id: 'c', text: { ru: 'Попросить модель в промпте отвечать быстрее', en: 'Ask the model in the prompt to answer faster' } },
            { id: 'd', text: { ru: 'Проверять время только после финального ответа', en: 'Check the time only after the final answer' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Лимит «на шаг» не ограничивает прогон, а один зависший вызов его пробивает. Абсолютный дедлайн и таймаут по оставшемуся времени гарантируют предел. Меньше шагов не помогает против одного медленного вызова.',
            en: 'A per-step limit does not bound the run, and one hanging call breaks through it. An absolute deadline and a timeout from the remaining time guarantee the bound. Fewer steps do not help against one slow call.',
          },
          difficulty: 2,
        },
        {
          id: 'budget-stop-return',
          kind: 'multiple',
          prompt: { ru: 'Что должен вернуть цикл, остановленный по бюджету?', en: 'What should a loop stopped by a budget return?' },
          options: [
            { id: 'a', text: { ru: 'Причину остановки (`max_steps`, `deadline`, …)', en: 'The stop reason (`max_steps`, `deadline`, …)' } },
            { id: 'b', text: { ru: 'Собранные наблюдения или черновик', en: 'The gathered observations or a draft' } },
            { id: 'c', text: { ru: 'Пустую строку, чтобы не показывать неполный результат', en: 'An empty string so that an incomplete result is not shown' } },
            { id: 'd', text: { ru: 'По возможности — итог из уже собранного со списком непроверенного', en: 'When possible, a summary of what was gathered with a list of what is unverified' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Причина и собранные данные позволяют вызывающему решить, что делать дальше. Пустая строка неотличима от «ничего не нашлось» — это худший вариант.',
            en: 'The reason and the gathered data let the caller decide what to do next. An empty string is indistinguishable from "nothing found" — the worst option.',
          },
          difficulty: 1,
        },
        {
          id: 'token-check-placement',
          kind: 'single',
          prompt: {
            ru: 'Где в цикле проверять бюджет токенов, если инструменты дорогие (платный поиск)?',
            en: 'Where in the loop do you check the token budget when tools are expensive (paid search)?',
          },
          options: [
            { id: 'a', text: { ru: 'Только в самом конце прогона', en: 'Only at the very end of the run' } },
            { id: 'b', text: { ru: 'После вызова модели, когда известен `usage`, и до запуска инструмента', en: 'After the model call, when `usage` is known, and before starting the tool' } },
            { id: 'c', text: { ru: 'Только до вызова модели, оценив будущий `usage` по длине промпта', en: 'Only before the model call, estimating future `usage` from the prompt length' } },
            { id: 'd', text: { ru: 'Внутри инструмента', en: 'Inside the tool' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Фактический расход известен только из ответа модели; проверив его до запуска инструмента, харнесс не платит за поиск, который уже за бюджетом. Проверка в конце ничего не ограничивает.',
            en: 'Actual usage is known only from the model response; checking it before starting the tool keeps the harness from paying for a search that is already over budget. A check at the end bounds nothing.',
          },
          difficulty: 2,
        },
        {
          id: 'success-criteria',
          kind: 'single',
          prompt: {
            ru: 'Агент генерирует миграцию БД. Какой критерий успеха надёжнее всего?',
            en: 'An agent generates a database migration. Which success criterion is the most reliable?',
          },
          options: [
            { id: 'a', text: { ru: 'Модель ответила «готово»', en: 'The model answered "done"' } },
            { id: 'b', text: { ru: 'Отдельная модель прочитала миграцию и одобрила её', en: 'A separate model read the migration and approved it' } },
            { id: 'c', text: { ru: 'Миграция применилась на тестовой БД и интеграционные тесты прошли', en: 'The migration applied to a test database and integration tests passed' } },
            { id: 'd', text: { ru: 'Миграция короче 100 строк', en: 'The migration is under 100 lines' } },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Критерий, проверяемый кодом против реальной среды, объективен. Мнение модели — своей или чужой — может ошибаться; длина файла не говорит о корректности.',
            en: 'A criterion checked by code against a real environment is objective. A model’s opinion — its own or another’s — can be wrong; file length says nothing about correctness.',
          },
          difficulty: 1,
        },
        {
          id: 'steps-left',
          kind: 'single',
          prompt: {
            ru: 'Зачем передавать модели на каждом шаге `stepsLeft` — оставшийся бюджет?',
            en: 'Why pass the model `stepsLeft` — the remaining budget — at every step?',
          },
          options: [
            { id: 'a', text: { ru: 'Чтобы она могла распределить работу: собирать широко в начале и вовремя перейти к ответу', en: 'So it can pace the work: gather broadly early and switch to the answer in time' } },
            { id: 'b', text: { ru: 'Это заменяет проверку бюджета в харнессе', en: 'It replaces the budget check in the harness' } },
            { id: 'c', text: { ru: 'Это уменьшает число токенов на шаг', en: 'It reduces the number of tokens per step' } },
            { id: 'd', text: { ru: 'API модели требует этот параметр', en: 'The model API requires this parameter' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Знание бюджета помогает модели планировать, но не заменяет жёсткую проверку: модель может его проигнорировать. Харнесс всё равно останавливает цикл сам.',
            en: 'Knowing the budget helps the model plan but does not replace the hard check: the model can ignore it. The harness still stops the loop itself.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'run-loop-budgets',
          title: { ru: 'Цикл агента с бюджетами', en: 'Agent loop with budgets' },
          description: {
            ru: 'Напишите `async function runLoop(model, tools, opts)`.\n\n- `model(state)` — функция (может быть async), `state = { step, observations }`, где `step` — число уже сделанных шагов, `observations` — копия списка наблюдений. Возвращает `{ type: \'tool\', name, args, tokens }` или `{ type: \'final\', answer, tokens }`.\n- `tools` — объект `{ [name]: (args) => result }` (может быть async).\n- `opts = { maxSteps, maxTokens = Infinity, deadline = Infinity, now = () => 0 }`.\n\nПорядок на каждой итерации: если `now() >= deadline` — остановка `\'deadline\'`; если сделано `maxSteps` шагов — `\'max_steps\'`; вызвать модель, увеличить `steps` на 1 и `tokens` на `reply.tokens`; если ответ финальный — `\'done\'`; если `tokens > maxTokens` — `\'token_budget\'` (инструмент не запускать); иначе выполнить инструмент и добавить наблюдение `{ name, result }`. Неизвестный инструмент даёт наблюдение `{ name, error: \'unknown tool: <name>\' }`, исключение инструмента — `{ name, error: <message> }`; цикл продолжается.\n\nВозвращает `{ status, steps, tokens, observations }`, а при `\'done\'` ещё и `answer`.',
            en: 'Write `async function runLoop(model, tools, opts)`.\n\n- `model(state)` is a function (may be async), `state = { step, observations }`, where `step` is the number of steps already taken and `observations` is a copy of the observation list. It returns `{ type: \'tool\', name, args, tokens }` or `{ type: \'final\', answer, tokens }`.\n- `tools` is an object `{ [name]: (args) => result }` (may be async).\n- `opts = { maxSteps, maxTokens = Infinity, deadline = Infinity, now = () => 0 }`.\n\nOrder in each iteration: if `now() >= deadline`, stop with `\'deadline\'`; if `maxSteps` steps are done, `\'max_steps\'`; call the model, increase `steps` by 1 and `tokens` by `reply.tokens`; if the reply is final, `\'done\'`; if `tokens > maxTokens`, `\'token_budget\'` (do not run the tool); otherwise run the tool and push the observation `{ name, result }`. An unknown tool gives the observation `{ name, error: \'unknown tool: <name>\' }`, a tool exception gives `{ name, error: <message> }`; the loop continues.\n\nReturn `{ status, steps, tokens, observations }`, plus `answer` for `\'done\'`.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: `async function runLoop(model, tools, opts) {
  const observations = [];
  for (let step = 0; step < opts.maxSteps; step++) {
    const reply = await model({ step, observations });
    if (reply.type === 'final') {
      return { status: 'done', answer: reply.answer, steps: step + 1, tokens: 0, observations };
    }
    observations.push({ name: reply.name, result: await tools[reply.name](reply.args) });
  }
  return { status: 'max_steps', steps: opts.maxSteps, tokens: 0, observations };
}
`,
          solution: `async function runLoop(model, tools, opts) {
  const { maxSteps, maxTokens = Infinity, deadline = Infinity, now = () => 0 } = opts;
  const observations = [];
  let steps = 0;
  let tokens = 0;
  const stop = (status, extra) => ({ status, steps, tokens, observations, ...extra });

  while (true) {
    if (now() >= deadline) return stop('deadline');
    if (steps >= maxSteps) return stop('max_steps');
    const reply = await model({ step: steps, observations: observations.slice() });
    steps += 1;
    tokens += reply.tokens || 0;
    if (reply.type === 'final') return stop('done', { answer: reply.answer });
    if (tokens > maxTokens) return stop('token_budget');
    const tool = tools[reply.name];
    if (!tool) {
      observations.push({ name: reply.name, error: 'unknown tool: ' + reply.name });
      continue;
    }
    try {
      observations.push({ name: reply.name, result: await tool(reply.args) });
    } catch (error) {
      observations.push({ name: reply.name, error: error.message });
    }
  }
}
`,
          tests: `
function scripted(replies) {
  let i = 0;
  return fn(() => replies[Math.min(i++, replies.length - 1)]);
}

test('finishes with the final answer', async () => {
  const model = scripted([
    { type: 'tool', name: 'search', args: { q: 'x' }, tokens: 10 },
    { type: 'final', answer: '42', tokens: 5 },
  ]);
  const result = await runLoop(model, { search: ({ q }) => 'found ' + q }, { maxSteps: 5 });
  expect(result).toEqual({ status: 'done', answer: '42', steps: 2, tokens: 15, observations: [{ name: 'search', result: 'found x' }] });
  expect(model.calls[1][0]).toEqual({ step: 1, observations: [{ name: 'search', result: 'found x' }] });
});

test('stops at max steps with the partial result', async () => {
  const model = scripted([{ type: 'tool', name: 'search', args: {}, tokens: 1 }]);
  const result = await runLoop(model, { search: () => 'r' }, { maxSteps: 3 });
  expect(result.status).toBe('max_steps');
  expect(result.steps).toBe(3);
  expect(result.tokens).toBe(3);
  expect(result.observations).toHaveLength(3);
  expect(result.answer).toBeUndefined();
});

test('stops on the token budget without running the tool', async () => {
  const search = fn(() => 'r');
  const model = scripted([{ type: 'tool', name: 'search', args: {}, tokens: 40 }]);
  const result = await runLoop(model, { search }, { maxSteps: 10, maxTokens: 100 });
  expect(result.status).toBe('token_budget');
  expect(result.steps).toBe(3);
  expect(result.tokens).toBe(120);
  expect(search).toHaveBeenCalledTimes(2);
});

test('stops at the deadline checked before each step', async () => {
  let t = 0;
  const now = () => t;
  const slow = () => { t += 400; return 'r'; };
  const model = scripted([{ type: 'tool', name: 'slow', args: {}, tokens: 1 }]);
  const result = await runLoop(model, { slow }, { maxSteps: 10, deadline: 1000, now });
  expect(result.status).toBe('deadline');
  expect(result.steps).toBe(3);
  expect(model).toHaveBeenCalledTimes(3);
});

test('unknown tools and tool errors become observations', async () => {
  const model = scripted([
    { type: 'tool', name: 'nope', args: {}, tokens: 1 },
    { type: 'tool', name: 'boom', args: {}, tokens: 1 },
    { type: 'final', answer: 'ok', tokens: 1 },
  ]);
  const boom = () => { throw new Error('exploded'); };
  const result = await runLoop(model, { boom }, { maxSteps: 5 });
  expect(result.status).toBe('done');
  expect(result.observations).toEqual([
    { name: 'nope', error: 'unknown tool: nope' },
    { name: 'boom', error: 'exploded' },
  ]);
});
`,
          hints: [
            {
              ru: 'Держите счётчики `steps` и `tokens` вне цикла и соберите возврат одной функцией `stop(status, extra)`.',
              en: 'Keep `steps` and `tokens` counters outside the loop and build the return value with one `stop(status, extra)` helper.',
            },
          ],
        },
      ],
    },
    {
      id: 'runaway-loops',
      title: { ru: 'Зацикливание агента', en: 'Runaway loops' },
      summary: {
        ru: 'Повторы и осцилляции, обнаружение по канонической сигнатуре вызова в скользящем окне, ступенчатая реакция.',
        en: 'Repeats and oscillation, detection by a canonical call signature in a sliding window, a graded response.',
      },
      sources: [buildingAgents, { title: 'Anthropic — Writing effective tools for agents', url: 'https://www.anthropic.com/engineering/writing-tools-for-agents' }],
      quiz: [
        {
          id: 'key-order',
          kind: 'single',
          prompt: {
            ru: 'Детектор повторов строит сигнатуру как `name + JSON.stringify(args)`. Агент 8 раз вызвал `search` с одними и теми же по смыслу аргументами, а детектор не сработал. Вероятная причина?',
            en: 'A repeat detector builds the signature as `name + JSON.stringify(args)`. The agent called `search` 8 times with arguments that mean the same, and the detector did not fire. The likely cause?',
          },
          options: [
            { id: 'a', text: { ru: 'Модель меняла порядок ключей в объекте аргументов', en: 'The model changed the key order in the arguments object' } },
            { id: 'b', text: { ru: '`JSON.stringify` не поддерживает строки', en: '`JSON.stringify` does not support strings' } },
            { id: 'c', text: { ru: 'Окно было слишком большим', en: 'The window was too large' } },
            { id: 'd', text: { ru: 'Модель вызывала инструменты параллельно', en: 'The model called tools in parallel' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`JSON.stringify` сохраняет порядок ключей, поэтому `{q, limit}` и `{limit, q}` дают разные строки. Нужна каноническая форма с сортировкой ключей. Большое окно, наоборот, ловит повторы легче.',
            en: '`JSON.stringify` keeps key order, so `{q, limit}` and `{limit, q}` produce different strings. A canonical form with sorted keys is needed. A larger window, if anything, catches repeats more easily.',
          },
          difficulty: 2,
        },
        {
          id: 'window-why',
          kind: 'single',
          prompt: {
            ru: 'Агент прочитал `config.ts` на шаге 3, отредактировал его на шаге 20 и прочитал снова на шаге 40. Детектор, считающий повторы по всей истории с порогом 2, остановил прогон. Что исправить?',
            en: 'An agent read `config.ts` at step 3, edited it at step 20 and read it again at step 40. A detector counting repeats over the whole history with a threshold of 2 stopped the run. What do you fix?',
          },
          options: [
            { id: 'a', text: { ru: 'Отключить детектор для чтения файлов', en: 'Disable the detector for file reads' } },
            { id: 'b', text: { ru: 'Считать повторы в скользящем окне последних вызовов', en: 'Count repeats in a sliding window of recent calls' } },
            { id: 'c', text: { ru: 'Поднять порог до 100', en: 'Raise the threshold to 100' } },
            { id: 'd', text: { ru: 'Запретить агенту перечитывать файлы', en: 'Forbid the agent to re-read files' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Повтор через десятки шагов после правки — нормальная работа. Окно отличает «пять раз подряд» от «дважды за сессию». Отключение детектора или порог 100 пропустят настоящее зацикливание на чтении.',
            en: 'A repeat dozens of steps later, after an edit, is normal work. A window tells "five times in a row" from "twice per session". Disabling the detector or a threshold of 100 would miss real looping on reads.',
          },
          difficulty: 2,
        },
        {
          id: 'first-response',
          kind: 'single',
          prompt: { ru: 'Детектор впервые сработал. Какая реакция обычно лучше всего?', en: 'The detector fires for the first time. Which response usually works best?' },
          options: [
            { id: 'a', text: { ru: 'Сразу остановить прогон с ошибкой', en: 'Stop the run with an error immediately' } },
            { id: 'b', text: { ru: 'Молча вернуть закэшированный результат', en: 'Silently return the cached result' } },
            { id: 'c', text: { ru: 'Добавить в контекст сообщение: какой вызов повторяется, что он вернул, и предложить другой подход', en: 'Inject a message: which call repeats, what it returned, and suggest a different approach' } },
            { id: 'd', text: { ru: 'Перезапустить агента с нуля', en: 'Restart the agent from scratch' } },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Часто модель просто не заметила повтор; конкретное сообщение возвращает её в русло дёшево. Блокировка сигнатуры и остановка — следующие ступени, если повторы продолжаются.',
            en: 'Often the model simply did not notice the repeat; a specific message steers it back cheaply. Blocking the signature and stopping are the next levels if repeats continue.',
          },
          difficulty: 1,
        },
        {
          id: 'loop-causes',
          kind: 'multiple',
          prompt: { ru: 'Какие свойства харнесса провоцируют зацикливание?', en: 'Which harness properties provoke looping?' },
          options: [
            { id: 'a', text: { ru: 'Расплывчатые ошибки вроде «error» без деталей', en: 'Vague errors like "error" without details' } },
            { id: 'b', text: { ru: 'Результат инструмента пропадает из контекста после компакции', en: 'A tool result disappears from the context after compaction' } },
            { id: 'c', text: { ru: 'Описание инструмента не говорит, что делать при пустом результате', en: 'The tool description does not say what to do on an empty result' } },
            { id: 'd', text: { ru: 'Инструменты возвращают стабильные идентификаторы', en: 'Tools return stable identifiers' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Без информации модель повторяет попытку, а потерянный результат заставляет её запрашивать снова. Стабильные идентификаторы, наоборот, помогают ссылаться на уже полученное.',
            en: 'Without information the model retries, and a lost result makes it ask again. Stable identifiers, on the contrary, help refer to what was already obtained.',
          },
          difficulty: 2,
        },
        {
          id: 'oscillation',
          kind: 'single',
          prompt: {
            ru: 'Агент чередует «правка A» и «откат A», каждый раз с немного разными аргументами, поэтому детектор точных повторов молчит. Какой сигнал надёжнее всего покажет, что цикл встал?',
            en: 'An agent alternates "edit A" and "revert A", each time with slightly different arguments, so the exact-repeat detector is silent. Which signal most reliably shows the loop has stalled?',
          },
          options: [
            { id: 'a', text: { ru: 'Число токенов в последнем ответе', en: 'The token count of the last reply' } },
            { id: 'b', text: { ru: 'Метрика прогресса (число проходящих тестов) не растёт K итераций', en: 'A progress metric (number of passing tests) has not grown for K iterations' } },
            { id: 'c', text: { ru: 'Модель пишет слово «снова»', en: 'The model writes the word "again"' } },
            { id: 'd', text: { ru: 'Время шага превышает среднее', en: 'Step time exceeds the average' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Осцилляция — движение без прогресса, и её прямо ловит метрика прогресса, даже когда вызовы каждый раз чуть различаются. Токены и время шага с прогрессом не связаны.',
            en: 'Oscillation is motion without progress, and a progress metric catches it directly even when the calls differ slightly every time. Tokens and step time are unrelated to progress.',
          },
          difficulty: 3,
        },
      ],
      tasks: [
        {
          id: 'loop-detector',
          title: { ru: 'Детектор повторных вызовов', en: 'Repeated-call detector' },
          description: {
            ru: 'Напишите две функции.\n\n`canonicalize(value)` — строка, одинаковая для структурно равных значений независимо от порядка ключей в объектах (на любой вложенности); порядок элементов массивов значим, `\'1\'` и `1` различаются.\n\n`createLoopDetector({ maxRepeats, window })` возвращает объект с методом `record(name, args)`. Сигнатура вызова — `name + \':\' + canonicalize(args)`. `record` добавляет сигнатуру в окно последних `window` вызовов (более старые выпадают) и возвращает `{ signature, count, repeated }`, где `count` — сколько раз эта сигнатура встречается в окне вместе с текущим вызовом, а `repeated = count >= maxRepeats`.',
            en: 'Write two functions.\n\n`canonicalize(value)` returns a string that is the same for structurally equal values regardless of object key order (at any depth); array element order matters, and `\'1\'` differs from `1`.\n\n`createLoopDetector({ maxRepeats, window })` returns an object with a `record(name, args)` method. A call signature is `name + \':\' + canonicalize(args)`. `record` adds the signature to the window of the last `window` calls (older ones fall out) and returns `{ signature, count, repeated }`, where `count` is how many times this signature occurs in the window including the current call, and `repeated = count >= maxRepeats`.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: `function canonicalize(value) {
  return JSON.stringify(value);
}

function createLoopDetector({ maxRepeats }) {
  const seen = {};
  return {
    record(name, args) {
      const signature = name + ':' + canonicalize(args);
      seen[signature] = (seen[signature] || 0) + 1;
      return { signature, count: seen[signature], repeated: seen[signature] >= maxRepeats };
    },
  };
}
`,
          solution: `function canonicalize(value) {
  if (Array.isArray(value)) return '[' + value.map(canonicalize).join(',') + ']';
  if (value !== null && typeof value === 'object') {
    const keys = Object.keys(value).sort();
    return '{' + keys.map((key) => JSON.stringify(key) + ':' + canonicalize(value[key])).join(',') + '}';
  }
  return JSON.stringify(value);
}

function createLoopDetector({ maxRepeats, window }) {
  const recent = [];
  return {
    record(name, args) {
      const signature = name + ':' + canonicalize(args);
      recent.push(signature);
      if (recent.length > window) recent.shift();
      const count = recent.filter((item) => item === signature).length;
      return { signature, count, repeated: count >= maxRepeats };
    },
  };
}
`,
          tests: `
test('canonical form ignores key order at any depth', () => {
  const a = { b: 1, a: { d: 2, c: [3, { f: 1, e: 2 }] } };
  const b = { a: { c: [3, { e: 2, f: 1 }], d: 2 }, b: 1 };
  expect(canonicalize(a)).toBe(canonicalize(b));
});

test('array order and value types matter', () => {
  expect(canonicalize({ ids: [1, 2] })).not.toBe(canonicalize({ ids: [2, 1] }));
  expect(canonicalize({ a: '1' })).not.toBe(canonicalize({ a: 1 }));
});

test('flags a call at the threshold', () => {
  const detector = createLoopDetector({ maxRepeats: 3, window: 10 });
  expect(detector.record('read', { path: 'a' }).repeated).toBe(false);
  expect(detector.record('read', { path: 'a' }).repeated).toBe(false);
  const third = detector.record('read', { path: 'a' });
  expect(third.count).toBe(3);
  expect(third.repeated).toBe(true);
});

test('the same call with reordered keys counts as a repeat', () => {
  const detector = createLoopDetector({ maxRepeats: 2, window: 5 });
  detector.record('search', { q: 'x', limit: 5 });
  expect(detector.record('search', { limit: 5, q: 'x' })).toEqual({
    signature: 'search:' + canonicalize({ q: 'x', limit: 5 }),
    count: 2,
    repeated: true,
  });
});

test('old calls fall out of the window', () => {
  const detector = createLoopDetector({ maxRepeats: 2, window: 3 });
  detector.record('a', {});
  detector.record('b', {});
  detector.record('c', {});
  const result = detector.record('a', {});
  expect(result.count).toBe(1);
  expect(result.repeated).toBe(false);
});

test('different tools with the same args are different calls', () => {
  const detector = createLoopDetector({ maxRepeats: 2, window: 5 });
  detector.record('read', { path: 'a' });
  expect(detector.record('delete', { path: 'a' }).repeated).toBe(false);
});
`,
          hints: [
            {
              ru: 'Для объекта отсортируйте `Object.keys` и рекурсивно канонизируйте значения; окно — массив, из которого удаляется первый элемент при переполнении.',
              en: 'For an object, sort `Object.keys` and canonicalize values recursively; the window is an array whose first element is removed on overflow.',
            },
          ],
        },
      ],
    },
    {
      id: 'parallel-tool-calls',
      title: { ru: 'Параллельные и последовательные вызовы', en: 'Parallel vs sequential tool calls' },
      summary: {
        ru: 'Когда вызовы инструментов можно выполнять одновременно, как сохранить порядок конфликтующих и вернуть результаты.',
        en: 'When tool calls can run concurrently, how to keep conflicting ones in order and return the results.',
      },
      sources: [parallelToolUse, buildingAgents],
      quiz: [
        {
          id: 'write-then-test',
          kind: 'single',
          prompt: {
            ru: 'Модель за один ход вернула два вызова: `write_file(src/a.ts)` и `run_tests()`. Харнесс выполнил их через `Promise.all`, и тесты иногда проверяют старую версию файла. Что исправить?',
            en: 'In one turn the model returned two calls: `write_file(src/a.ts)` and `run_tests()`. The harness ran them with `Promise.all`, and the tests sometimes check the old version of the file. What do you fix?',
          },
          options: [
            { id: 'a', text: { ru: 'Добавить `sleep(100)` перед запуском тестов', en: 'Add `sleep(100)` before running the tests' } },
            { id: 'b', text: { ru: 'Отключить параллельные вызовы у всех инструментов навсегда', en: 'Disable parallel calls for all tools forever' } },
            { id: 'c', text: { ru: 'Описать ресурсы и режимы доступа инструментов и выполнять конфликтующие вызовы в исходном порядке', en: 'Declare tool resources and access modes, and run conflicting calls in their original order' } },
            { id: 'd', text: { ru: 'Просить модель не вызывать эти инструменты вместе', en: 'Ask the model not to call these tools together' } },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Запись и тесты трогают одно рабочее дерево, значит конфликтуют и должны идти по порядку. `sleep` лишь маскирует гонку, а полный отказ от параллельности теряет выигрыш на независимых чтениях.',
            en: 'The write and the tests touch the same working tree, so they conflict and must run in order. `sleep` only masks the race, and giving up parallelism entirely loses the gain on independent reads.',
          },
          difficulty: 2,
        },
        {
          id: 'safe-pairs',
          kind: 'multiple',
          prompt: { ru: 'Какие пары вызовов безопасно выполнять одновременно?', en: 'Which pairs of calls are safe to run concurrently?' },
          options: [
            { id: 'a', text: { ru: 'Чтение `a.ts` и чтение `a.ts`', en: 'Read `a.ts` and read `a.ts`' } },
            { id: 'b', text: { ru: 'Запись `a.ts` и запись `b.ts`', en: 'Write `a.ts` and write `b.ts`' } },
            { id: 'c', text: { ru: 'Запись `a.ts` и чтение `a.ts`', en: 'Write `a.ts` and read `a.ts`' } },
            { id: 'd', text: { ru: 'Поиск в двух разных внешних источниках', en: 'Search in two different external sources' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Конфликт — один ресурс и хотя бы одна запись. Чтение и запись одного файла дают гонку; остальные пары независимы.',
            en: 'A conflict is the same resource with at least one write. A read and a write of the same file race; the other pairs are independent.',
          },
          difficulty: 1,
        },
        {
          id: 'result-format',
          kind: 'single',
          prompt: {
            ru: 'Как в Claude Messages API вернуть результаты трёх параллельных `tool_use`?',
            en: 'How do you return the results of three parallel `tool_use` blocks in the Claude Messages API?',
          },
          options: [
            { id: 'a', text: { ru: 'Три отдельных сообщения пользователя по одному `tool_result`', en: 'Three separate user messages, one `tool_result` each' } },
            { id: 'b', text: { ru: 'Одно сообщение пользователя со всеми `tool_result`, каждый со своим `tool_use_id`, без текста перед ними', en: 'One user message with all `tool_result` blocks, each with its `tool_use_id`, no text before them' } },
            { id: 'c', text: { ru: 'Один `tool_result` с объединённым текстом', en: 'One `tool_result` with concatenated text' } },
            { id: 'd', text: { ru: 'Сообщение ассистента с результатами', en: 'An assistant message with the results' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Документация требует вернуть все результаты в одном сообщении пользователя и не ставить текст перед ними; связь с вызовом — по `tool_use_id`. Раздельные сообщения нарушают это правило, и модель перестаёт делать параллельные вызовы.',
            en: 'The docs require returning all results in a single user message with no text before them; the link to the call is the `tool_use_id`. Separate messages break this rule, and the model stops making parallel calls.',
          },
          difficulty: 2,
        },
        {
          id: 'one-fails',
          kind: 'single',
          prompt: {
            ru: 'В пачке из четырёх параллельных чтений одно упало с таймаутом. Что делает хороший харнесс?',
            en: 'In a batch of four parallel reads one fails with a timeout. What does a good harness do?',
          },
          options: [
            { id: 'a', text: { ru: 'Отменяет всю пачку и повторяет её целиком', en: 'Cancels the whole batch and repeats it entirely' } },
            { id: 'b', text: { ru: 'Возвращает три результата и не упоминает упавший вызов', en: 'Returns three results and does not mention the failed call' } },
            { id: 'c', text: { ru: 'Останавливает агента', en: 'Stops the agent' } },
            { id: 'd', text: { ru: 'Возвращает три результата и ошибку для четвёртого вызова (`is_error: true`)', en: 'Returns three results and an error for the fourth call (`is_error: true`)' } },
          ],
          correct: ['d'],
          explanation: {
            ru: 'Сбой одного вызова изолируется: остальные результаты полезны, а модель по ошибке решит, повторить ли вызов. Пропущенный результат оставляет `tool_use` без ответа и нарушает формат.',
            en: 'One call’s failure is isolated: the other results are useful, and the model decides from the error whether to retry. A missing result leaves a `tool_use` unanswered and breaks the format.',
          },
          difficulty: 1,
        },
        {
          id: 'hidden-dependency',
          kind: 'single',
          prompt: {
            ru: 'Инструменты `git_checkout(branch)` и `read_file(path)` помечены как работающие с разными ресурсами (`branch` и `path`). Почему это ошибка?',
            en: 'Tools `git_checkout(branch)` and `read_file(path)` are marked as working on different resources (`branch` and `path`). Why is this a mistake?',
          },
          options: [
            { id: 'a', text: { ru: 'Оба меняют один и тот же файл на диске', en: 'Both modify the same file on disk' } },
            { id: 'b', text: { ru: 'Оба зависят от рабочего дерева: checkout меняет то, что прочитает read_file', en: 'Both depend on the working tree: checkout changes what read_file will read' } },
            { id: 'c', text: { ru: '`read_file` нельзя выполнять параллельно ни с чем', en: '`read_file` can never run in parallel with anything' } },
            { id: 'd', text: { ru: 'Ошибки нет', en: 'There is no mistake' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Ресурс нужно моделировать по фактическому состоянию, а не по именам параметров: checkout меняет всё рабочее дерево. `read_file` не меняет файл, но читает состояние, которое checkout меняет.',
            en: 'A resource must be modelled by the actual state, not by parameter names: checkout changes the whole working tree. `read_file` does not change the file, but it reads the state checkout changes.',
          },
          difficulty: 3,
        },
      ],
      tasks: [
        {
          id: 'plan-batches',
          title: { ru: 'Пачки вызовов без гонок', en: 'Race-free call batches' },
          description: {
            ru: 'Вызов — объект `{ id, name, resource, mode }`, где `mode` — `\'read\'` или `\'write\'`. Два вызова конфликтуют, если у них один `resource` и хотя бы один из них — `write`.\n\n1. `planBatches(calls)` возвращает массив пачек — массивов `id`. Каждый вызов попадает в самую раннюю пачку, идущую после всех пачек с более ранними (по входному порядку) вызовами, с которыми он конфликтует. Внутри пачки `id` идут во входном порядке.\n2. `async runPlanned(calls, run)` выполняет пачки по очереди, вызовы внутри пачки — одновременно (`run(call)` возвращает промис или бросает). Возвращает массив в порядке `calls`: `{ id, ok: true, value }` или `{ id, ok: false, error }`, где `error` — сообщение ошибки. Сбой одного вызова не мешает остальным.',
            en: 'A call is an object `{ id, name, resource, mode }`, where `mode` is `\'read\'` or `\'write\'`. Two calls conflict when they share a `resource` and at least one of them is a `write`.\n\n1. `planBatches(calls)` returns an array of batches — arrays of `id`s. Each call goes into the earliest batch that comes after every batch holding an earlier (in input order) call it conflicts with. Inside a batch, ids keep the input order.\n2. `async runPlanned(calls, run)` runs the batches one after another and the calls inside a batch concurrently (`run(call)` returns a promise or throws). It returns an array in the order of `calls`: `{ id, ok: true, value }` or `{ id, ok: false, error }`, where `error` is the error message. One failed call does not affect the others.',
          },
          difficulty: 3,
          language: 'javascript',
          starter: `function planBatches(calls) {
  const reads = calls.filter((call) => call.mode === 'read').map((call) => call.id);
  const writes = calls.filter((call) => call.mode === 'write').map((call) => [call.id]);
  return reads.length ? [reads, ...writes] : writes;
}

async function runPlanned(calls, run) {
  return Promise.all(calls.map(async (call) => ({ id: call.id, ok: true, value: await run(call) })));
}
`,
          solution: `function conflicts(a, b) {
  return a.resource === b.resource && (a.mode === 'write' || b.mode === 'write');
}

function planBatches(calls) {
  const level = [];
  const batches = [];
  calls.forEach((call, i) => {
    let lvl = 0;
    for (let j = 0; j < i; j++) {
      if (conflicts(calls[j], call)) lvl = Math.max(lvl, level[j] + 1);
    }
    level[i] = lvl;
    (batches[lvl] = batches[lvl] || []).push(call.id);
  });
  return batches;
}

async function runPlanned(calls, run) {
  const byId = new Map(calls.map((call) => [call.id, call]));
  const results = new Map();
  for (const batch of planBatches(calls)) {
    const settled = await Promise.allSettled(batch.map(async (id) => run(byId.get(id))));
    batch.forEach((id, i) => {
      const outcome = settled[i];
      results.set(
        id,
        outcome.status === 'fulfilled'
          ? { id, ok: true, value: outcome.value }
          : { id, ok: false, error: outcome.reason instanceof Error ? outcome.reason.message : String(outcome.reason) },
      );
    });
  }
  return calls.map((call) => results.get(call.id));
}
`,
          tests: `
const call = (id, resource, mode) => ({ id, name: mode + '_' + resource, resource, mode });

test('independent reads form one batch', () => {
  expect(planBatches([call('r1', 'a', 'read'), call('r2', 'b', 'read'), call('r3', 'a', 'read')])).toEqual([['r1', 'r2', 'r3']]);
});

test('a read after a write of the same resource waits for it', () => {
  expect(planBatches([call('r1', 'a', 'read'), call('w1', 'a', 'write'), call('r2', 'a', 'read')])).toEqual([['r1'], ['w1'], ['r2']]);
});

test('writes to different resources run together, same resource in order', () => {
  expect(planBatches([call('w1', 'a', 'write'), call('w2', 'b', 'write'), call('w3', 'a', 'write')])).toEqual([['w1', 'w2'], ['w3']]);
});

test('an unrelated read joins the earliest batch', () => {
  expect(planBatches([call('w1', 'a', 'write'), call('r1', 'b', 'read'), call('r2', 'a', 'read'), call('r3', 'c', 'read')])).toEqual([
    ['w1', 'r1', 'r3'],
    ['r2'],
  ]);
});

test('runPlanned keeps input order and isolates failures', async () => {
  const calls = [call('slow', 'a', 'read'), call('fast', 'b', 'read'), call('bad', 'c', 'read')];
  const run = async (c) => {
    if (c.id === 'bad') throw new Error('timeout');
    await sleep(c.id === 'slow' ? 30 : 1);
    return c.id.toUpperCase();
  };
  expect(await runPlanned(calls, run)).toEqual([
    { id: 'slow', ok: true, value: 'SLOW' },
    { id: 'fast', ok: true, value: 'FAST' },
    { id: 'bad', ok: false, error: 'timeout' },
  ]);
});

test('runPlanned never overlaps conflicting calls', async () => {
  const active = {};
  const overlaps = [];
  const run = async (c) => {
    if (active[c.resource] && (c.mode === 'write' || active[c.resource].mode === 'write')) overlaps.push(c.id);
    active[c.resource] = c;
    await sleep(5);
    delete active[c.resource];
    return c.id;
  };
  const calls = [call('w1', 'f', 'write'), call('t1', 'f', 'read'), call('w2', 'f', 'write')];
  const results = await runPlanned(calls, run);
  expect(overlaps).toEqual([]);
  expect(results.map((r) => r.value)).toEqual(['w1', 't1', 'w2']);
});
`,
          hints: [
            {
              ru: 'Уровень вызова — 1 + максимальный уровень более ранних конфликтующих вызовов (или 0). Для выполнения используйте `Promise.allSettled` и оборачивайте `run` в async-функцию, чтобы поймать синхронный throw.',
              en: 'A call’s level is 1 + the maximum level of earlier conflicting calls (or 0). For execution use `Promise.allSettled` and wrap `run` in an async function to catch a synchronous throw.',
            },
          ],
        },
      ],
    },
    {
      id: 'self-correction',
      title: { ru: 'Самокоррекция и проверка между итерациями', en: 'Self-correction and verification between iterations' },
      summary: {
        ru: 'Проверяющие разной надёжности, что возвращать модели после неудачи и как удержать стоимость повторов линейной.',
        en: 'Verifiers of different reliability, what to feed back after a failure and how to keep retry cost linear.',
      },
      sources: [buildingAgents, { title: 'Claude Code — Best practices', url: 'https://code.claude.com/docs/en/best-practices' }],
      quiz: [
        {
          id: 'best-verifier',
          kind: 'single',
          prompt: {
            ru: 'Агент генерирует JSON для конфигурации. Какой проверяющий между итерациями лучше всего?',
            en: 'An agent generates a JSON configuration. Which verifier between iterations is best?',
          },
          options: [
            { id: 'a', text: { ru: 'Спросить ту же модель «ты уверена, что JSON корректен?»', en: 'Ask the same model "are you sure the JSON is valid?"' } },
            { id: 'b', text: { ru: 'Отдельная модель-критик без рубрики', en: 'A separate critic model without a rubric' } },
            { id: 'c', text: { ru: 'Валидация по JSON Schema с конкретными ошибками', en: 'JSON Schema validation with specific errors' } },
            { id: 'd', text: { ru: 'Проверка длины ответа', en: 'A length check of the answer' } },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Детерминированная проверка объективна, дешёва и даёт точное сообщение об ошибке для следующей попытки. Вопрос «ты уверена?» склоняет модель подтверждать себя или менять верный ответ.',
            en: 'A deterministic check is objective, cheap and gives a precise error message for the next attempt. "Are you sure?" pushes the model to confirm itself or change a correct answer.',
          },
          difficulty: 1,
        },
        {
          id: 'feedback-content',
          kind: 'multiple',
          prompt: { ru: 'Что стоит передать в следующую попытку после проваленной проверки?', en: 'What should go into the next attempt after a failed check?' },
          options: [
            { id: 'a', text: { ru: 'Конкретную ошибку: тест, ожидаемое и фактическое значение', en: 'The specific error: the test, expected and actual value' } },
            { id: 'b', text: { ru: 'Предыдущую попытку, чтобы её исправить', en: 'The previous attempt, to fix it' } },
            { id: 'c', text: { ru: 'Полные тексты всех прошлых попыток и ошибок', en: 'The full text of all past attempts and errors' } },
            { id: 'd', text: { ru: 'Только фразу «попробуй ещё раз»', en: 'Just the phrase "try again"' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Нужна новая информация (ошибка) и материал для правки (последняя попытка). Полная история делает стоимость квадратичной и тянет к старым ошибкам; «попробуй ещё раз» не даёт информации.',
            en: 'New information (the error) and material to fix (the last attempt) are needed. The full history makes cost quadratic and pulls toward old mistakes; "try again" gives no information.',
          },
          difficulty: 2,
        },
        {
          id: 'exponential-cost',
          kind: 'single',
          prompt: {
            ru: 'Команда сделала коррекцию так: 3 варианта, каждый критикуется и улучшается в 3 новых, глубина 3. Счёт за API вырос в десятки раз. Как перестроить?',
            en: 'A team built correction like this: 3 variants, each critiqued and improved into 3 new ones, depth 3. The API bill grew tenfold and more. How do you restructure?',
          },
          options: [
            { id: 'a', text: { ru: 'Цепочка: одна попытка, проверка, одно исправление, жёсткий предел попыток', en: 'A chain: one attempt, a check, one fix, a hard attempt limit' } },
            { id: 'b', text: { ru: 'Оставить дерево, но использовать модель подешевле', en: 'Keep the tree but use a cheaper model' } },
            { id: 'c', text: { ru: 'Увеличить глубину, чтобы точнее найти лучший вариант', en: 'Increase depth to find the best variant more precisely' } },
            { id: 'd', text: { ru: 'Кэшировать ответы модели по тексту промпта', en: 'Cache model responses by prompt text' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Дерево 3×3×3 — экспоненциальный рост вызовов; цепочка даёт не больше `maxAttempts × (генерация + проверка)`. Дешёвая модель лишь сдвигает константу, а рост остаётся экспоненциальным.',
            en: 'A 3×3×3 tree means exponential growth in calls; a chain gives at most `maxAttempts × (generation + check)`. A cheaper model only shifts the constant; growth stays exponential.',
          },
          difficulty: 2,
        },
        {
          id: 'same-error-twice',
          kind: 'single',
          prompt: {
            ru: 'Проверяющий дважды подряд вернул одну и ту же ошибку. Что разумнее всего?',
            en: 'The verifier returned the same error twice in a row. What is the most reasonable move?',
          },
          options: [
            { id: 'a', text: { ru: 'Продолжить до исчерпания `maxAttempts`', en: 'Continue until `maxAttempts` is exhausted' } },
            { id: 'b', text: { ru: 'Остановиться и эскалировать или явно сменить стратегию', en: 'Stop and escalate, or explicitly change strategy' } },
            { id: 'c', text: { ru: 'Удалить проверку, раз она мешает', en: 'Remove the check since it is in the way' } },
            { id: 'd', text: { ru: 'Повысить temperature и повторять бесконечно', en: 'Raise temperature and retry forever' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Одинаковая ошибка означает, что текущий подход не работает; следующая попытка тех же идей, скорее всего, тоже провалится. Удалить проверку — значит заглушить ошибку, а не исправить её.',
            en: 'An identical error means the current approach does not work; another attempt with the same ideas will most likely fail too. Removing the check silences the error instead of fixing it.',
          },
          difficulty: 2,
        },
        {
          id: 'cheating-verifier',
          kind: 'single',
          prompt: {
            ru: 'Агент «починил» падающий тест, изменив ожидаемое значение в самом тесте. Какая защита правильная?',
            en: 'An agent "fixed" a failing test by changing the expected value in the test itself. Which protection is right?',
          },
          options: [
            { id: 'a', text: { ru: 'Попросить в промпте не трогать тесты и больше ничего не делать', en: 'Ask in the prompt not to touch tests and do nothing else' } },
            { id: 'b', text: { ru: 'Сделать тесты недоступными агенту для записи и проверять diff на изменения в тестах', en: 'Make tests read-only for the agent and check the diff for test changes' } },
            { id: 'c', text: { ru: 'Удалить тесты из проверки', en: 'Remove tests from the check' } },
            { id: 'd', text: { ru: 'Увеличить число попыток', en: 'Increase the number of attempts' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Это подгонка под проверяющего; защищать нужно самого проверяющего техническими средствами. Просьба в промпте — слабая гарантия, а больше попыток дают больше шансов на тот же обход.',
            en: 'This is gaming the verifier; the verifier itself must be protected by technical means. A prompt request is a weak guarantee, and more attempts give more chances for the same workaround.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'solve-with-feedback',
          title: { ru: 'Повтор с обратной связью', en: 'Retry with feedback' },
          description: {
            ru: 'Напишите `async function solveWithFeedback(generate, verify, { maxAttempts })`.\n\n- `generate({ attempt, feedback })` (может быть async) возвращает кандидата; `attempt` начинается с 1, `feedback` — ошибка предыдущей попытки (только последняя) или `null` в первой попытке.\n- Если `generate` бросает, это неудачная попытка с ошибкой `\'generation failed: \' + message`.\n- `verify(candidate)` (может быть async) возвращает `{ ok: true }` или `{ ok: false, error }`.\n- Если две попытки подряд дали одинаковую ошибку, остановиться с `reason: \'repeated_error\'`.\n\nВозвращает `{ ok, candidate, attempts, errors, reason }`: `reason` — `\'verified\'`, `\'max_attempts\'` или `\'repeated_error\'`; `errors` — ошибки всех неудачных попыток по порядку; `candidate` — последний сгенерированный кандидат (`undefined`, если его не было).',
            en: 'Write `async function solveWithFeedback(generate, verify, { maxAttempts })`.\n\n- `generate({ attempt, feedback })` (may be async) returns a candidate; `attempt` starts at 1, `feedback` is the error of the previous attempt (only the latest) or `null` on the first attempt.\n- If `generate` throws, it is a failed attempt with the error `\'generation failed: \' + message`.\n- `verify(candidate)` (may be async) returns `{ ok: true }` or `{ ok: false, error }`.\n- If two attempts in a row produced the same error, stop with `reason: \'repeated_error\'`.\n\nReturn `{ ok, candidate, attempts, errors, reason }`: `reason` is `\'verified\'`, `\'max_attempts\'` or `\'repeated_error\'`; `errors` lists the errors of all failed attempts in order; `candidate` is the last generated candidate (`undefined` if there was none).',
          },
          difficulty: 2,
          language: 'javascript',
          starter: `async function solveWithFeedback(generate, verify, { maxAttempts }) {
  const errors = [];
  let candidate;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    candidate = await generate({ attempt, feedback: null });
    const verdict = await verify(candidate);
    if (verdict.ok) return { ok: true, candidate, attempts: attempt, errors, reason: 'verified' };
    errors.push(verdict.error);
  }
  return { ok: false, candidate, attempts: maxAttempts, errors, reason: 'max_attempts' };
}
`,
          solution: `async function solveWithFeedback(generate, verify, { maxAttempts }) {
  const errors = [];
  let candidate;
  let feedback = null;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    let error;
    try {
      candidate = await generate({ attempt, feedback });
      const verdict = await verify(candidate);
      if (verdict.ok) return { ok: true, candidate, attempts: attempt, errors, reason: 'verified' };
      error = verdict.error;
    } catch (thrown) {
      error = 'generation failed: ' + thrown.message;
    }
    errors.push(error);
    if (error === feedback) return { ok: false, candidate, attempts: attempt, errors, reason: 'repeated_error' };
    feedback = error;
  }
  return { ok: false, candidate, attempts: maxAttempts, errors, reason: 'max_attempts' };
}
`,
          tests: `
test('passes the latest error as feedback and stops on success', async () => {
  const generate = fn(({ attempt }) => 'v' + attempt);
  const verify = (c) => (c === 'v3' ? { ok: true } : { ok: false, error: 'bad ' + c });
  const result = await solveWithFeedback(generate, verify, { maxAttempts: 5 });
  expect(result).toEqual({ ok: true, candidate: 'v3', attempts: 3, errors: ['bad v1', 'bad v2'], reason: 'verified' });
  expect(generate.calls.map((args) => args[0])).toEqual([
    { attempt: 1, feedback: null },
    { attempt: 2, feedback: 'bad v1' },
    { attempt: 3, feedback: 'bad v2' },
  ]);
});

test('gives up after maxAttempts with the last candidate', async () => {
  const generate = fn(({ attempt }) => 'v' + attempt);
  const result = await solveWithFeedback(generate, (c) => ({ ok: false, error: 'no ' + c }), { maxAttempts: 3 });
  expect(result).toEqual({ ok: false, candidate: 'v3', attempts: 3, errors: ['no v1', 'no v2', 'no v3'], reason: 'max_attempts' });
  expect(generate).toHaveBeenCalledTimes(3);
});

test('stops when the same error repeats', async () => {
  const generate = fn(({ attempt }) => 'v' + attempt);
  const result = await solveWithFeedback(generate, () => ({ ok: false, error: 'type error at line 3' }), { maxAttempts: 10 });
  expect(result.reason).toBe('repeated_error');
  expect(result.attempts).toBe(2);
  expect(generate).toHaveBeenCalledTimes(2);
});

test('a throwing generator is a failed attempt, not a crash', async () => {
  const generate = async ({ attempt, feedback }) => {
    if (attempt === 1) throw new Error('rate limited');
    return feedback;
  };
  const verify = (c) => (c === 'generation failed: rate limited' ? { ok: true } : { ok: false, error: 'x' });
  const result = await solveWithFeedback(generate, verify, { maxAttempts: 3 });
  expect(result.ok).toBe(true);
  expect(result.errors).toEqual(['generation failed: rate limited']);
  expect(result.attempts).toBe(2);
});
`,
          hints: [
            {
              ru: 'Храните `feedback` между итерациями: это и есть последняя ошибка. Сравнение новой ошибки с `feedback` даёт проверку на повтор.',
              en: 'Keep `feedback` between iterations: it is the latest error. Comparing the new error with `feedback` gives the repeat check.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'research-agent-design',
      kind: 'multiple',
      prompt: {
        ru: 'Вы проектируете исследовательского агента: бюджет 15 шагов, жёсткий дедлайн 2 минуты, платный поиск. Что обязательно должно быть в харнессе?',
        en: 'You design a research agent: a 15-step budget, a hard 2-minute deadline, paid search. What must the harness include?',
      },
      options: [
        { id: 'a', text: { ru: 'Абсолютный дедлайн с проверкой перед каждым шагом', en: 'An absolute deadline checked before each step' } },
        { id: 'b', text: { ru: 'Детектор повторных вызовов поиска по канонической сигнатуре', en: 'A repeated-search detector by canonical signature' } },
        { id: 'c', text: { ru: 'Параллельный запуск независимых поисков с изоляцией ошибок', en: 'Parallel runs of independent searches with error isolation' } },
        { id: 'd', text: { ru: 'Возврат пустого ответа при остановке по бюджету', en: 'An empty answer when stopped by the budget' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Дедлайн ограничивает время, детектор не даёт сжечь платный поиск на повторах, параллельность экономит время в рамках дедлайна. При остановке по бюджету нужен частичный результат с причиной, а не пустой ответ.',
        en: 'The deadline bounds time, the detector keeps paid search from being burned on repeats, and parallelism saves time within the deadline. A budget stop needs a partial result with the reason, not an empty answer.',
      },
      difficulty: 2,
    },
    {
      id: 'retry-vs-correction',
      kind: 'single',
      prompt: {
        ru: 'Внутри цикла запуск тестов упал по таймауту раннера (инфраструктура), а не из-за кода. Как это учесть?',
        en: 'Inside the loop, the test run failed with a runner timeout (infrastructure), not because of the code. How should this be handled?',
      },
      options: [
        { id: 'a', text: { ru: 'Засчитать как попытку самокоррекции и передать модели «тест упал»', en: 'Count it as a self-correction attempt and tell the model "test failed"' } },
        { id: 'b', text: { ru: 'Повтор с backoff на уровне инструмента, не тратя попытку самокоррекции и не меняя код', en: 'Retry with backoff at the tool level, without spending a self-correction attempt or changing code' } },
        { id: 'c', text: { ru: 'Сразу завершить прогон как успешный', en: 'End the run as successful immediately' } },
        { id: 'd', text: { ru: 'Считать это зацикливанием', en: 'Treat it as a runaway loop' } },
      ],
      correct: ['b'],
      explanation: {
        ru: 'Временные сбои среды не несут информации о качестве кода; их повторяет инструмент. Если засчитать их как провал, модель начнёт «чинить» работающий код.',
        en: 'Transient environment failures carry no information about code quality; the tool retries them. Counting them as failures makes the model "fix" working code.',
      },
      difficulty: 2,
    },
    {
      id: 'plan-enables-parallel',
      kind: 'single',
      prompt: {
        ru: 'Почему plan — execute упрощает параллельное выполнение по сравнению с чистым ReAct?',
        en: 'Why does plan–execute make parallel execution easier than pure ReAct?',
      },
      options: [
        { id: 'a', text: { ru: 'В явном плане видно, какие шаги независимы, и их можно запустить вместе', en: 'An explicit plan shows which steps are independent, and they can run together' } },
        { id: 'b', text: { ru: 'ReAct не умеет вызывать инструменты', en: 'ReAct cannot call tools' } },
        { id: 'c', text: { ru: 'Plan — execute не требует проверки конфликтов ресурсов', en: 'Plan–execute does not need resource conflict checks' } },
        { id: 'd', text: { ru: 'Plan — execute всегда дешевле', en: 'Plan–execute is always cheaper' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'В ReAct следующий шаг известен только после предыдущего, а план раскрывает структуру заранее. Конфликты ресурсов при этом всё равно проверяются.',
        en: 'In ReAct the next step is known only after the previous one, while a plan reveals the structure up front. Resource conflicts still have to be checked.',
      },
      difficulty: 2,
    },
    {
      id: 'stop-reasons-map',
      kind: 'single',
      prompt: {
        ru: 'Агент 12 шагов подряд читает разные страницы одного поиска, число проходящих тестов не меняется, бюджет 50 шагов. Какой механизм остановит его раньше всех?',
        en: 'An agent reads different pages of the same search for 12 steps, the number of passing tests does not change, the budget is 50 steps. Which mechanism stops it earliest?',
      },
      options: [
        { id: 'a', text: { ru: 'Детектор точных повторов с порогом 3', en: 'An exact-repeat detector with a threshold of 3' } },
        { id: 'b', text: { ru: 'Лимит в 50 шагов', en: 'The 50-step limit' } },
        { id: 'c', text: { ru: 'Метрика прогресса: K шагов без роста проходящих тестов (K < 12)', en: 'A progress metric: K steps without growth in passing tests (K < 12)' } },
        { id: 'd', text: { ru: 'Проверка формата ответа', en: 'An answer format check' } },
      ],
      correct: ['c'],
      explanation: {
        ru: 'Вызовы различаются (разные страницы), поэтому детектор точных повторов молчит, а лимит шагов сработает только на 50-м. Отсутствие прогресса ловится метрикой.',
        en: 'The calls differ (different pages), so the exact-repeat detector stays silent, and the step limit fires only at step 50. Lack of progress is caught by the metric.',
      },
      difficulty: 3,
    },
  ],
};
