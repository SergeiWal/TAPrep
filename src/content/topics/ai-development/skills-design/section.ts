import type { SectionDef } from '../../../types';

const skillsOverview = {
  title: 'Claude Docs — Agent Skills overview',
  url: 'https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview',
};
const skillsBestPractices = {
  title: 'Claude Docs — Skill authoring best practices',
  url: 'https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices',
};
const claudeCodeSkills = { title: 'Claude Code — Skills', url: 'https://code.claude.com/docs/en/skills' };
const skillsEngineeringPost = {
  title: 'Anthropic — Equipping agents for the real world with Agent Skills',
  url: 'https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills',
};

const stopWords =
  "const STOP_WORDS = new Set(['a', 'an', 'the', 'to', 'of', 'and', 'or', 'for', 'in', 'on', 'with', 'when', 'use', 'using', 'this', 'that', 'my', 'me', 'i', 'is', 'it', 'please', 'user', 'asks', 'about', 'from']);\n\n";

export const skillsDesign: SectionDef = {
  id: 'skills-design',
  title: { ru: 'Проектирование скиллов', en: 'Skills design' },
  summary: {
    ru: 'Скилл как модуль: метаданные, постепенное раскрытие, изоляция и версии; маршрутизация по описанию, библиотека из 50+ скиллов и их тестирование.',
    en: 'A skill as a module: metadata, progressive disclosure, isolation and versions; routing by description, a library of 50+ skills and how to test them.',
  },
  articles: [
    {
      id: 'skill-anatomy',
      title: { ru: 'Анатомия скилла', en: 'Anatomy of a skill' },
      summary: {
        ru: 'SKILL.md с name и description, три уровня постепенного раскрытия, скрипты в комплекте, изоляция, безопасность и версии.',
        en: 'SKILL.md with name and description, three levels of progressive disclosure, bundled scripts, isolation, security and versions.',
      },
      sources: [skillsOverview, skillsBestPractices, claudeCodeSkills, skillsEngineeringPost],
      quiz: [
        {
          id: 'disclosure-levels',
          kind: 'single',
          prompt: {
            ru: 'У агента установлено 80 скиллов. Пользователь просит заполнить PDF-форму. Что из скиллов находится в контексте **до** того, как какой-либо скилл сработал?',
            en: 'An agent has 80 skills installed. The user asks to fill a PDF form. What of the skills is in context **before** any skill triggers?',
          },
          options: [
            { id: 'a', text: { ru: 'Тела всех 80 файлов SKILL.md', en: 'The bodies of all 80 SKILL.md files' } },
            { id: 'b', text: { ru: 'Только `name` и `description` каждого скилла', en: 'Only the `name` and `description` of each skill' } },
            { id: 'c', text: { ru: 'Ничего: скиллы ищутся только по явному вызову', en: 'Nothing: skills are found only by explicit invocation' } },
            { id: 'd', text: { ru: 'Все скрипты скиллов, чтобы модель знала, что они делают', en: 'All skill scripts, so the model knows what they do' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Уровень 1 постепенного раскрытия — метаданные, около 100 токенов на скилл, всегда в системном промпте. Тело SKILL.md загружается при срабатывании, а скрипты исполняются, и в контекст попадает только их вывод. Явный вызов — лишь один из способов, модель выбирает скилл и сама, по описанию.',
            en: 'Level 1 of progressive disclosure is metadata, about 100 tokens per skill, always in the system prompt. The SKILL.md body loads on trigger, and scripts are executed so only their output enters context. Explicit invocation is just one way in; the model also picks skills by description.',
          },
          difficulty: 1,
        },
        {
          id: 'frontmatter-valid',
          kind: 'multiple',
          prompt: {
            ru: 'Какие значения нарушают требования Agent Skills к frontmatter?',
            en: 'Which values violate the Agent Skills frontmatter requirements?',
          },
          options: [
            { id: 'a', text: '`name: claude-helper`' },
            { id: 'b', text: '`name: Processing_PDFs`' },
            { id: 'c', text: '`name: processing-pdfs`' },
            { id: 'd', text: { ru: '`description:` пустая строка', en: '`description:` an empty string' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: '`name` — только строчные буквы, цифры и дефисы, до 64 символов, без зарезервированных слов `anthropic` и `claude`; поэтому `claude-helper` и `Processing_PDFs` недопустимы. `description` обязано быть непустым. `processing-pdfs` — корректное имя в рекомендуемой форме герундия.',
            en: '`name` allows only lowercase letters, digits and hyphens, up to 64 characters, with no reserved words `anthropic` or `claude`; so `claude-helper` and `Processing_PDFs` are invalid. `description` must be non-empty. `processing-pdfs` is valid and in the recommended gerund form.',
          },
          difficulty: 1,
        },
        {
          id: 'script-vs-generate',
          kind: 'single',
          prompt: {
            ru: 'Скилл описывает проверку 40 правил для конфигурационного файла. Модель каждый раз пишет код проверки заново и иногда пропускает правила. Что лучше сделать?',
            en: 'A skill describes checking 40 rules for a config file. The model writes the checking code from scratch each time and sometimes misses rules. What is better?',
          },
          options: [
            { id: 'a', text: { ru: 'Перечислить правила в SKILL.md крупным шрифтом', en: 'List the rules in SKILL.md in bold' } },
            { id: 'b', text: { ru: 'Попросить модель прочитать правила дважды', en: 'Ask the model to read the rules twice' } },
            { id: 'c', text: { ru: 'Положить в скилл `scripts/validate.py` и велеть запускать его, разбирая вывод', en: 'Bundle `scripts/validate.py` in the skill and instruct the model to run it and read the output' } },
            { id: 'd', text: { ru: 'Вынести правила в отдельный скилл', en: 'Move the rules into a separate skill' } },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Хрупкая повторяющаяся операция — кандидат в скрипт: он детерминирован, его код не тратит контекст, а в контекст попадает только вывод с конкретными ошибками. Повторное чтение или выделение не устраняют разброс генерируемого кода.',
            en: 'A fragile, repeated operation is a candidate for a script: it is deterministic, its code costs no context, and only the output with concrete errors enters context. Re-reading or emphasis do not remove the variance of generated code.',
          },
          difficulty: 2,
        },
        {
          id: 'nested-references',
          kind: 'single',
          prompt: {
            ru: 'В SKILL.md есть ссылка на `advanced.md`, а в нём — на `details.md`, где лежит ключевая таблица. Агент иногда работает с неполной таблицей. Почему и как исправить?',
            en: 'SKILL.md links to `advanced.md`, which links to `details.md` holding the key table. The agent sometimes works with an incomplete table. Why, and how do you fix it?',
          },
          options: [
            { id: 'a', text: { ru: 'Вложенные ссылки модель может читать частично; ссылайтесь на все справочные файлы прямо из SKILL.md', en: 'Nested references may be read partially; link every reference file directly from SKILL.md' } },
            { id: 'b', text: { ru: 'Таблица слишком большая; её нужно удалить', en: 'The table is too big; delete it' } },
            { id: 'c', text: { ru: 'Модели нельзя читать файлы скилла; всё должно быть в description', en: 'The model cannot read skill files; everything must be in the description' } },
            { id: 'd', text: { ru: 'Нужно включить `details.md` в системный промпт', en: 'Put `details.md` into the system prompt' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Рекомендации Agent Skills: держать ссылки на один уровень вглубь, потому что во вложенных файлах модель может ограничиться предпросмотром (например, `head`). Перенос в системный промпт ломает постепенное раскрытие, а description предназначено для маршрутизации, а не для данных.',
            en: 'The Agent Skills guidance is to keep references one level deep, because in nested files the model may only preview content (e.g. with `head`). Moving it to the system prompt breaks progressive disclosure, and the description is for routing, not data.',
          },
          difficulty: 2,
        },
        {
          id: 'third-party-skill',
          kind: 'multiple',
          prompt: {
            ru: 'Команда хочет подключить скилл из открытого репозитория к агенту с доступом к продовой БД. Что нужно сделать?',
            en: 'A team wants to add a skill from a public repository to an agent with access to the production database. What should they do?',
          },
          options: [
            { id: 'a', text: { ru: 'Проверить все файлы: SKILL.md, скрипты, ресурсы', en: 'Audit every file: SKILL.md, scripts, resources' } },
            { id: 'b', text: { ru: 'Искать неожиданные сетевые вызовы и загрузку данных с внешних URL', en: 'Look for unexpected network calls and data fetched from external URLs' } },
            { id: 'c', text: { ru: 'Зафиксировать проверенную версию, а не тянуть последнюю', en: 'Pin the audited version instead of pulling the latest' } },
            { id: 'd', text: { ru: 'Ничего: скилл — это только текст, исполнять он ничего не может', en: 'Nothing: a skill is only text and cannot execute anything' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Документация приравнивает установку скилла к установке программы: скилл может направить агента вызывать инструменты и исполнять код, а внешние зависимости могут измениться после проверки. Поэтому нужен аудит и фиксация версии. «Только текст» — опасное заблуждение.',
            en: 'The docs equate installing a skill with installing software: a skill can direct the agent to call tools and run code, and external dependencies can change after the audit. Hence the audit and the pinned version. "Only text" is a dangerous misconception.',
          },
          difficulty: 2,
        },
      ],
    },
    {
      id: 'skill-routing',
      title: { ru: 'Маршрутизация и описания скиллов', en: 'Skill routing and descriptions' },
      summary: {
        ru: 'Обнаружение по описанию, эмбеддингам и явному вызову; как писать описание, которое срабатывает точно; ложные срабатывания и пропуски.',
        en: 'Discovery by description, embeddings and explicit invocation; writing a description that triggers precisely; false positives and negatives.',
      },
      sources: [skillsBestPractices, claudeCodeSkills, skillsOverview],
      quiz: [
        {
          id: 'critique-description',
          kind: 'single',
          prompt: {
            ru: 'Какое описание лучше всего для скилла, генерирующего сообщения коммитов?',
            en: 'Which description is best for a skill that generates commit messages?',
          },
          options: [
            { id: 'a', text: '`description: Helps with git`' },
            { id: 'b', text: '`description: I can write great commit messages for you`' },
            { id: 'c', text: '`description: Generates descriptive commit messages by analyzing git diffs. Use when the user asks for a commit message or to review staged changes.`' },
            { id: 'd', text: '`description: Commit messages, git, diffs, history, branches, rebase, merge, code`' },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Хорошее описание говорит, что делает скилл и когда его применять, в третьем лице и конкретными словами. «Helps with git» слишком общее, вариант от первого лица сбивает точку зрения в системном промпте, а список ключевых слов с rebase и merge даст ложные срабатывания на соседние задачи.',
            en: 'A good description says what the skill does and when to use it, in the third person with concrete words. "Helps with git" is too generic, the first-person option confuses the point of view in the system prompt, and the keyword list with rebase and merge will fire on adjacent tasks.',
          },
          difficulty: 1,
        },
        {
          id: 'routing-at-scale',
          kind: 'single',
          prompt: {
            ru: 'Платформа держит 3000 скиллов разных команд. Описания всех скиллов в системном промпте занимают слишком много контекста. Что разумно?',
            en: 'A platform hosts 3,000 skills from different teams. Putting every description into the system prompt costs too much context. What is sensible?',
          },
          options: [
            { id: 'a', text: { ru: 'Оставить только явный вызов: пусть пользователи помнят имена', en: 'Keep only explicit invocation: users should remember names' } },
            { id: 'b', text: { ru: 'Предварительно отбирать top-k кандидатов по эмбеддингам с порогом, а окончательный выбор оставить модели по их описаниям', en: 'Prefilter the top-k candidates by embeddings with a threshold and let the model make the final choice from their descriptions' } },
            { id: 'c', text: { ru: 'Сократить каждое описание до одного слова', en: 'Shorten every description to one word' } },
            { id: 'd', text: { ru: 'Загружать тела всех скиллов, но сжимать их', en: 'Load all skill bodies but compress them' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'На таком масштабе сочетают механизмы: поиск по эмбеддингам масштабируется и сужает выбор, а модель по описаниям понимает намерение. Только явный вызов лишает автоматического обнаружения, описания из одного слова не дают модели решить, а загрузка тел противоречит постепенному раскрытию.',
            en: 'At this scale you combine mechanisms: embedding retrieval scales and narrows the choice, and the model understands intent from descriptions. Explicit-only loses automatic discovery, one-word descriptions give the model nothing to decide on, and loading bodies contradicts progressive disclosure.',
          },
          difficulty: 2,
        },
        {
          id: 'false-positive-fix',
          kind: 'multiple',
          prompt: {
            ru: 'Скилл `spreadsheet-analysis` срабатывает на запросы про CSV-импорт в БД, где он мешает. Какие правки описания помогут?',
            en: 'The `spreadsheet-analysis` skill fires on requests about CSV import into the database, where it gets in the way. Which description edits help?',
          },
          options: [
            { id: 'a', text: { ru: 'Назвать конкретные объекты и действия: сводные таблицы, графики, файлы `.xlsx`', en: 'Name the specific objects and actions: pivot tables, charts, `.xlsx` files' } },
            { id: 'b', text: { ru: 'Добавить границу: «NOT for importing CSV into a database — use db-import»', en: 'Add a boundary: "NOT for importing CSV into a database — use db-import"' } },
            { id: 'c', text: { ru: 'Добавить слова «data», «files», «tables», чтобы скилл был заметнее', en: 'Add the words "data", "files", "tables" to make the skill more visible' } },
            { id: 'd', text: { ru: 'Прогнать eval срабатывания с почти-совпадениями до и после правки', en: 'Run a trigger eval with near-miss queries before and after the edit' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Ложные срабатывания лечатся конкретикой и явными границами, а эффект правки подтверждается eval срабатывания. Общие слова «data», «files» лишь увеличат число ложных срабатываний.',
            en: 'False positives are fixed with specifics and explicit boundaries, and the edit is confirmed by a trigger eval. Generic words like "data" and "files" would only add false positives.',
          },
          difficulty: 2,
        },
        {
          id: 'explicit-only',
          kind: 'single',
          prompt: {
            ru: 'Скилл `deploy` выкатывает приложение в прод. В Claude Code нужно, чтобы его запускал только человек командой `/deploy`, а модель сама — никогда. Какое поле frontmatter это делает?',
            en: 'The `deploy` skill ships the app to production. In Claude Code it must run only when a person types `/deploy`, never on the model\'s own initiative. Which frontmatter field does that?',
          },
          options: [
            { id: 'a', text: '`user-invocable: false`' },
            { id: 'b', text: '`context: fork`' },
            { id: 'c', text: '`allowed-tools: Bash(git status *)`' },
            { id: 'd', text: '`disable-model-invocation: true`' },
          ],
          correct: ['d'],
          explanation: {
            ru: '`disable-model-invocation: true` запрещает модели загружать скилл самостоятельно и убирает его описание из контекста. `user-invocable: false` делает обратное — прячет скилл из меню `/`, оставляя вызов модели. `context: fork` запускает скилл в субагенте, а `allowed-tools` задаёт инструменты без запроса.',
            en: '`disable-model-invocation: true` stops the model from loading the skill on its own and keeps its description out of context. `user-invocable: false` does the opposite: it hides the skill from the `/` menu while the model can still invoke it. `context: fork` runs the skill in a subagent, and `allowed-tools` lists tools usable without asking.',
          },
          difficulty: 2,
        },
        {
          id: 'description-truncation',
          kind: 'single',
          prompt: {
            ru: 'Описание скилла в Claude Code начинается с длинного абзаца истории и заканчивается фразой «Use when…». Скилл плохо срабатывает. Вероятная причина?',
            en: 'A Claude Code skill description starts with a long history paragraph and ends with "Use when…". The skill triggers poorly. Likely cause?',
          },
          options: [
            { id: 'a', text: { ru: 'Текст описания в списке скиллов обрезается (1536 символов), и условие срабатывания может не попасть в контекст', en: 'Description text in the skill listing is truncated (1,536 characters), so the trigger condition may not reach the context' } },
            { id: 'b', text: { ru: 'Claude Code игнорирует description', en: 'Claude Code ignores the description' } },
            { id: 'c', text: { ru: 'Описание должно быть на русском', en: 'The description must be in Russian' } },
            { id: 'd', text: { ru: 'Фраза «Use when» запрещена', en: 'The phrase "Use when" is forbidden' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Документация Claude Code: совокупный текст `description` и `when_to_use` обрезается на 1536 символах в списке скиллов, поэтому главный сценарий ставят первым. Именно description модель сопоставляет с запросом, игнорировать его она не может.',
            en: 'Claude Code docs: the combined `description` and `when_to_use` text is truncated at 1,536 characters in the skill listing, so the key use case goes first. The description is exactly what the model matches against the request.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'route-skills',
          title: { ru: 'Роутер скиллов по описаниям', en: 'Skill router by description' },
          description: {
            ru: "Напишите `routeSkills(query, skills, opts = {})`, возвращающую массив имён активных скиллов.\n\n- `skills` — массив `{ name, description, conflicts? }`, где `conflicts` — имена несовместимых скиллов.\n- `opts`: `minScore` (по умолчанию `2`) и `maxActive` (по умолчанию `2`).\n- Токенизация: нижний регистр, разбиение по `/[^a-z0-9]+/`, пустые токены и слова из `STOP_WORDS` (уже объявлено в заготовке) отбрасываются.\n- Оценка скилла — число **различных** токенов запроса, встречающихся среди токенов описания.\n- Если запрос (после `trim`) начинается с `/имя` и скилл с таким `name` существует, верните `[name]` без оценки. Неизвестное имя — обычная маршрутизация.\n- Оставьте скиллы с оценкой `>= minScore`, отсортируйте по убыванию оценки, при равенстве — по имени по алфавиту. Берите по порядку, пропуская скилл, который конфликтует с уже выбранным (конфликт объявлен у любого из двух), пока не наберётся `maxActive`.",
            en: "Write `routeSkills(query, skills, opts = {})` returning an array of active skill names.\n\n- `skills` is an array of `{ name, description, conflicts? }`, where `conflicts` lists incompatible skill names.\n- `opts`: `minScore` (default `2`) and `maxActive` (default `2`).\n- Tokenisation: lower-case, split on `/[^a-z0-9]+/`, drop empty tokens and words in `STOP_WORDS` (already declared in the starter).\n- A skill's score is the number of **distinct** query tokens that appear among the description tokens.\n- If the query (after `trim`) starts with `/name` and a skill with that `name` exists, return `[name]` without scoring. An unknown name means normal routing.\n- Keep skills with score `>= minScore`, sort by score descending, ties by name alphabetically. Take them in order, skipping a skill that conflicts with an already selected one (declared on either side), until `maxActive` are selected.",
          },
          difficulty: 2,
          language: 'javascript',
          starter:
            stopWords +
            "function routeSkills(query, skills, opts = {}) {\n  const { minScore = 2, maxActive = 2 } = opts;\n  const words = query.toLowerCase().split(/\\s+/);\n  return skills\n    .map((skill) => ({ name: skill.name, score: words.filter((word) => skill.description.toLowerCase().includes(word)).length }))\n    .filter((item) => item.score >= minScore)\n    .sort((a, b) => b.score - a.score)\n    .slice(0, maxActive)\n    .map((item) => item.name);\n}\n",
          solution:
            stopWords +
            "function tokenize(text) {\n  return text.toLowerCase().split(/[^a-z0-9]+/).filter((token) => token && !STOP_WORDS.has(token));\n}\n\nfunction routeSkills(query, skills, opts = {}) {\n  const { minScore = 2, maxActive = 2 } = opts;\n  const explicit = query.trim().match(/^\\/([a-z0-9-]+)/);\n  if (explicit) {\n    const named = skills.find((skill) => skill.name === explicit[1]);\n    if (named) return [named.name];\n  }\n  const queryTokens = new Set(tokenize(query));\n  const ranked = skills\n    .map((skill) => {\n      const words = new Set(tokenize(skill.description));\n      let score = 0;\n      for (const token of queryTokens) if (words.has(token)) score++;\n      return { skill, score };\n    })\n    .filter((item) => item.score >= minScore)\n    .sort((a, b) => b.score - a.score || a.skill.name.localeCompare(b.skill.name));\n  const conflict = (a, b) => (a.conflicts || []).includes(b.name) || (b.conflicts || []).includes(a.name);\n  const selected = [];\n  for (const { skill } of ranked) {\n    if (selected.length >= maxActive) break;\n    if (selected.some((other) => conflict(skill, other))) continue;\n    selected.push(skill);\n  }\n  return selected.map((skill) => skill.name);\n}\n",
          tests: `
const library = [
  {
    name: 'commit-messages',
    description: 'Generate commit messages from git diffs. Use when the user asks to write a commit message or review staged changes.',
  },
  {
    name: 'pdf-processing',
    description: 'Extract text and tables from PDF files, fill forms, merge documents. Use when working with PDF files or forms.',
  },
  {
    name: 'excel-analysis',
    description: 'Analyze Excel spreadsheets, create pivot tables, generate charts from xlsx files.',
  },
  {
    name: 'changelog-writing',
    description: 'Write release notes and changelog entries from git history and merged changes.',
    conflicts: ['commit-messages'],
  },
];

test('a candidate that declares a conflict with a selected skill is skipped', () => {
  expect(routeSkills('Write a commit message for my staged changes', library)).toEqual(['commit-messages']);
});

test('a conflict declared by the selected skill also excludes the candidate', () => {
  expect(routeSkills('write release notes from merged git changes', library)).toEqual(['changelog-writing']);
});

test('stop words do not count', () => {
  expect(routeSkills('Use the tool for this, please', library)).toEqual([]);
});

test('sorts by score and respects maxActive', () => {
  const query = 'extract tables from pdf files and generate charts in excel';
  expect(routeSkills(query, library)).toEqual(['excel-analysis', 'pdf-processing']);
  expect(routeSkills(query, library, { maxActive: 1 })).toEqual(['excel-analysis']);
});

test('ties are broken by name', () => {
  const twins = [
    { name: 'zeta', description: 'Deploy the service' },
    { name: 'alpha', description: 'Deploy the service' },
  ];
  expect(routeSkills('deploy service', twins)).toEqual(['alpha', 'zeta']);
});

test('minScore filters weak matches', () => {
  expect(routeSkills('merge pdf', library)).toEqual(['pdf-processing']);
  expect(routeSkills('merge pdf', library, { minScore: 3 })).toEqual([]);
});

test('explicit invocation overrides scoring', () => {
  expect(routeSkills('/excel-analysis summarise q3', library)).toEqual(['excel-analysis']);
});

test('an unknown explicit name falls back to scoring', () => {
  expect(routeSkills('/unknown extract text from pdf files', library)).toEqual(['pdf-processing']);
});
`,
          hints: [
            {
              ru: 'Считайте оценку через `Set` токенов описания и `Set` токенов запроса — так повторы не завышают счёт.',
              en: 'Compute the score from a `Set` of description tokens and a `Set` of query tokens so repeats do not inflate it.',
            },
            {
              ru: 'Конфликты проверяйте при жадном отборе: перед добавлением сравните кандидата со всеми уже выбранными.',
              en: 'Check conflicts during greedy selection: compare the candidate with every skill already selected.',
            },
          ],
        },
      ],
    },
    {
      id: 'skill-library',
      title: { ru: 'Библиотека из 50+ скиллов', en: 'A library of 50+ skills' },
      summary: {
        ru: 'Структура, именование, владельцы, композиция нескольких активных скиллов без конфликтов и версионирование без поломок.',
        en: 'Structure, naming, ownership, composing several active skills without conflicts and versioning without breaking users.',
      },
      sources: [claudeCodeSkills, skillsBestPractices, skillsOverview],
      quiz: [
        {
          id: 'name-collision',
          kind: 'single',
          prompt: {
            ru: 'В Claude Code есть личный скилл `deploy` в `~/.claude/skills/` и проектный `deploy` в `.claude/skills/`. Что запустится по `/deploy`?',
            en: 'In Claude Code there is a personal `deploy` skill in `~/.claude/skills/` and a project `deploy` in `.claude/skills/`. What runs for `/deploy`?',
          },
          options: [
            { id: 'a', text: { ru: 'Проектный: он ближе к коду', en: 'The project one: it is closer to the code' } },
            { id: 'b', text: { ru: 'Личный: личный уровень перекрывает проектный', en: 'The personal one: the personal level overrides the project level' } },
            { id: 'c', text: { ru: 'Оба по очереди', en: 'Both in turn' } },
            { id: 'd', text: { ru: 'Ни один: конфликт имён — ошибка загрузки', en: 'Neither: a name collision is a load error' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'По документации Claude Code при совпадении имён enterprise перекрывает личный, а личный — проектный. Поэтому в общей библиотеке важно осознанно выбирать уровень и избегать дублирующих имён. Скиллы плагинов, напротив, получают пространство имён и загружаются оба.',
            en: 'Per the Claude Code docs, on a name collision enterprise overrides personal and personal overrides project. That is why a shared library must choose levels deliberately and avoid duplicate names. Plugin skills, by contrast, are namespaced and both load.',
          },
          difficulty: 2,
        },
        {
          id: 'contradicting-rules',
          kind: 'single',
          prompt: {
            ru: 'Скилл `api-handlers` требует логировать ошибки через `logger.error`, а скилл `observability` — через `telemetry.capture`. На задачах, где активны оба, агент чередует подходы. Лучшее решение?',
            en: 'The `api-handlers` skill says log errors with `logger.error`, and the `observability` skill says use `telemetry.capture`. On tasks where both are active the agent alternates. Best fix?',
          },
          options: [
            { id: 'a', text: { ru: 'Вынести правило логирования в одно место (базовый скилл или правила проекта) и ссылаться на него из обоих', en: 'Move the logging rule into one place (a base skill or project rules) and reference it from both' } },
            { id: 'b', text: { ru: 'Добавить в оба скилла «в случае сомнений выбирай любой»', en: 'Add "if in doubt, pick either" to both skills' } },
            { id: 'c', text: { ru: 'Запретить активировать больше одного скилла', en: 'Forbid activating more than one skill' } },
            { id: 'd', text: { ru: 'Удалить скилл `observability`', en: 'Delete the `observability` skill' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Противоречие — следствие копирования общего правила в несколько скиллов. Одно место истины убирает конфликт и при будущих изменениях. Запрет на несколько скиллов ломает законные составные задачи, а удаление скилла теряет его остальные знания.',
            en: 'The contradiction comes from copying a shared rule into several skills. A single source of truth removes the conflict now and on future changes. Forbidding several skills breaks legitimate compound tasks, and deleting a skill loses the rest of its knowledge.',
          },
          difficulty: 2,
        },
        {
          id: 'public-surface',
          kind: 'multiple',
          prompt: {
            ru: 'Какие изменения скилла могут сломать его пользователей?',
            en: 'Which changes to a skill can break its users?',
          },
          options: [
            { id: 'a', text: { ru: 'Переименование скилла', en: 'Renaming the skill' } },
            { id: 'b', text: { ru: 'Правка описания, меняющая, на какие запросы он срабатывает', en: 'A description edit that changes which requests trigger it' } },
            { id: 'c', text: { ru: 'Новый формат выходного файла', en: 'A new output file format' } },
            { id: 'd', text: { ru: 'Исправление опечатки в справочном файле', en: 'Fixing a typo in a reference file' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Публичная поверхность — имя (явные вызовы и ссылки), поведение срабатывания и контракт результатов. Опечатка в справочном файле поверхность не меняет, хотя eval всё равно стоит прогнать.',
            en: 'The public surface is the name (explicit calls and references), the trigger behaviour and the output contract. A typo in a reference file does not change the surface, though running the evals is still wise.',
          },
          difficulty: 1,
        },
        {
          id: 'rename-plan',
          kind: 'single',
          prompt: {
            ru: 'Скилл `pdf` нужно переименовать в `processing-pdfs`. На него ссылаются 12 других скиллов и CI-сценарий через `/pdf`. Какой план правильный?',
            en: 'The `pdf` skill must be renamed to `processing-pdfs`. Twelve other skills and a CI workflow reference it via `/pdf`. What is the right plan?',
          },
          options: [
            { id: 'a', text: { ru: 'Переименовать каталог одним коммитом, сломанное починят владельцы', en: 'Rename the directory in one commit; owners will fix what breaks' } },
            { id: 'b', text: { ru: 'Создать `processing-pdfs`, оставить `pdf` тонким псевдонимом на период устаревания, обновить ссылки и затем удалить псевдоним', en: 'Create `processing-pdfs`, keep `pdf` as a thin alias for a deprecation period, update references, then remove the alias' } },
            { id: 'c', text: { ru: 'Не переименовывать никогда', en: 'Never rename' } },
            { id: 'd', text: { ru: 'Оставить два полноценных скилла с одинаковым содержимым навсегда', en: 'Keep two full skills with identical content forever' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Псевдоним с периодом устаревания даёт пользователям время перейти и не ломает явные вызовы. Мгновенное переименование ломает CI и ссылки, а два полноценных дубля навсегда создают пересекающиеся описания и расхождение содержимого.',
            en: 'An alias with a deprecation period gives users time to migrate and does not break explicit calls. An instant rename breaks CI and references, and two full duplicates forever create overlapping descriptions and content drift.',
          },
          difficulty: 2,
        },
        {
          id: 'library-hygiene',
          kind: 'multiple',
          prompt: {
            ru: 'Что стоит проверять в CI для каждого скилла библиотеки?',
            en: 'What should CI check for every skill in the library?',
          },
          options: [
            { id: 'a', text: { ru: 'Корректность `name` и непустое описание с условием срабатывания', en: 'A valid `name` and a non-empty description with a trigger condition' } },
            { id: 'b', text: { ru: 'Наличие владельца', en: 'An owner is set' } },
            { id: 'c', text: { ru: 'Что ссылки на файлы и скрипты существуют', en: 'That referenced files and scripts exist' } },
            { id: 'd', text: { ru: 'Что тело SKILL.md длиннее 2000 строк, чтобы ничего не упустить', en: 'That the SKILL.md body is over 2,000 lines so nothing is missed' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Механические проверки ловят частые причины деградации: неверное имя, расплывчатое описание, бесхозный скилл, битые ссылки. Требование длины противоречит рекомендации держать тело SKILL.md примерно до 500 строк.',
            en: 'Mechanical checks catch common causes of decay: an invalid name, a vague description, an ownerless skill, broken links. A length requirement contradicts the guidance to keep the SKILL.md body under about 500 lines.',
          },
          difficulty: 1,
        },
      ],
    },
    {
      id: 'skill-testing',
      title: { ru: 'Тестирование скиллов', en: 'Testing skills' },
      summary: {
        ru: 'Eval срабатывания с почти-совпадениями, точность и полнота, поведенческие eval в изоляции и регрессионный прогон.',
        en: 'Trigger evals with near misses, precision and recall, behaviour evals in isolation and regression runs.',
      },
      sources: [skillsBestPractices, skillsEngineeringPost],
      quiz: [
        {
          id: 'eval-first',
          kind: 'single',
          prompt: {
            ru: 'С чего рекомендации Agent Skills предлагают начинать разработку нового скилла?',
            en: 'Where does the Agent Skills guidance suggest starting the development of a new skill?',
          },
          options: [
            { id: 'a', text: { ru: 'С подробной документации всех возможных случаев', en: 'With detailed documentation of every possible case' } },
            { id: 'b', text: { ru: 'С прогона агента на типичных задачах без скилла, фиксации сбоев и сценариев оценки, которые их отражают', en: 'With running the agent on representative tasks without the skill, recording failures and building evaluation scenarios that capture them' } },
            { id: 'c', text: { ru: 'С выбора имени и описания', en: 'With choosing the name and description' } },
            { id: 'd', text: { ru: 'С написания скриптов', en: 'With writing the scripts' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Оценка идёт первой: так скилл решает реальные проблемы, а не воображаемые, и есть базовая линия для сравнения. Документация «на все случаи» как раз описывает требования, которые могут никогда не понадобиться.',
            en: 'Evaluation comes first: the skill then solves real problems rather than imagined ones, and there is a baseline to compare against. Documenting "every case" is exactly the anticipating of requirements that may never matter.',
          },
          difficulty: 1,
        },
        {
          id: 'near-misses',
          kind: 'single',
          prompt: {
            ru: 'Eval срабатывания для скилла `commit-messages` показал 100% точности и полноты. В проде скилл срабатывает на «объясни git rebase». Что было не так с набором?',
            en: 'A trigger eval for `commit-messages` showed 100% precision and recall. In production the skill fires on "explain git rebase". What was wrong with the set?',
          },
          options: [
            { id: 'a', text: { ru: 'В нём не было почти-совпадений — запросов со словами из области скилла, которые не должны его вызывать', en: 'It had no near misses — queries sharing the skill\'s vocabulary that should not trigger it' } },
            { id: 'b', text: { ru: 'Слишком много положительных кейсов', en: 'Too many positive cases' } },
            { id: 'c', text: { ru: 'Набор нужно было прогнать на другой модели', en: 'The set should have run on another model' } },
            { id: 'd', text: { ru: 'Точность и полнота не применимы к скиллам', en: 'Precision and recall do not apply to skills' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Без почти-совпадений набор не может обнаружить ложные срабатывания на соседние задачи, и описание, реагирующее на слово «git», выглядит идеальным. Смена модели не добавляет отсутствующих отрицательных примеров.',
            en: 'Without near misses the set cannot detect false positives on adjacent tasks, and a description reacting to the word "git" looks perfect. Switching models does not add the missing negative examples.',
          },
          difficulty: 2,
        },
        {
          id: 'precision-recall-tradeoff',
          kind: 'single',
          prompt: {
            ru: 'В описание скилла добавили пять новых слов-триггеров. Что, скорее всего, произойдёт с метриками?',
            en: 'Five new trigger words were added to a skill description. What most likely happens to the metrics?',
          },
          options: [
            { id: 'a', text: { ru: 'Обе метрики вырастут', en: 'Both metrics go up' } },
            { id: 'b', text: { ru: 'Обе метрики упадут', en: 'Both metrics go down' } },
            { id: 'c', text: { ru: 'Полнота вырастет, точность, скорее всего, снизится', en: 'Recall goes up, precision most likely goes down' } },
            { id: 'd', text: { ru: 'Метрики не изменятся: описание на срабатывание не влияет', en: 'Nothing changes: the description does not affect triggering' } },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Больше триггеров — больше случаев, где скилл срабатывает: часть нужных пропусков закрывается (полнота растёт), но появляются и лишние срабатывания (точность падает). Поэтому смотрят не только на числа, но и на списки ложных срабатываний и пропусков.',
            en: 'More triggers mean the skill fires more often: some misses get covered (recall rises), but extra firings appear too (precision falls). That is why you look at the false-positive and false-negative lists, not only the numbers.',
          },
          difficulty: 2,
        },
        {
          id: 'isolation-limits',
          kind: 'multiple',
          prompt: {
            ru: 'Что верно о тестировании скилла в изоляции?',
            en: 'What is true about testing a skill in isolation?',
          },
          options: [
            { id: 'a', text: { ru: 'Загружается только тестируемый скилл и минимум инструментов в свежем контексте', en: 'Only the skill under test and minimal tools are loaded in a fresh context' } },
            { id: 'b', text: { ru: 'Другие скиллы не маскируют и не вызывают сбои', en: 'Other skills cannot mask or cause failures' } },
            { id: 'c', text: { ru: 'Конфликты с соседними скиллами в изоляции не видны, поэтому нужны и сценарии с несколькими скиллами', en: 'Conflicts with neighbouring skills are invisible in isolation, so multi-skill scenarios are needed too' } },
            { id: 'd', text: { ru: 'Изоляция делает регрессионные прогоны ненужными', en: 'Isolation makes regression runs unnecessary' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Изоляция даёт чистый сигнал о поведении самого скилла, но не показывает взаимодействий. Регрессии же возникают и от изменений вне скилла (модель, описания соседей), поэтому прогоны в CI нужны всегда.',
            en: 'Isolation gives a clean signal about the skill\'s own behaviour but hides interactions. Regressions also come from changes outside the skill (the model, neighbours\' descriptions), so CI runs are always needed.',
          },
          difficulty: 2,
        },
        {
          id: 'rerun-triggers',
          kind: 'multiple',
          prompt: {
            ru: 'Какие изменения должны перезапускать eval скилла `pdf-processing`?',
            en: 'Which changes should re-run the evals of the `pdf-processing` skill?',
          },
          options: [
            { id: 'a', text: { ru: 'Правка его собственного SKILL.md', en: 'An edit to its own SKILL.md' } },
            { id: 'b', text: { ru: 'Правка описания скилла `docx-editing`, который конкурирует за запросы про документы', en: 'An edit to the description of `docx-editing`, which competes for document requests' } },
            { id: 'c', text: { ru: 'Обновление версии модели агента', en: 'An upgrade of the agent\'s model version' } },
            { id: 'd', text: { ru: 'Изменение цвета темы в веб-интерфейсе', en: 'A theme colour change in the web UI' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'На срабатывание и поведение влияют сам скилл, соседние описания (маршрутизация — соревнование) и модель. Цвет интерфейса не затрагивает ни маршрутизацию, ни выполнение.',
            en: 'Triggering and behaviour depend on the skill itself, neighbouring descriptions (routing is a competition) and the model. A UI colour affects neither routing nor execution.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'trigger-report',
          title: { ru: 'Отчёт по eval срабатывания', en: 'Trigger eval report' },
          description: {
            ru: 'Напишите `triggerReport(route, cases, skillName)`.\n\n- `route(query)` возвращает массив имён сработавших скиллов; вызывайте его ровно один раз на кейс.\n- `cases` — массив `{ query, shouldTrigger }`.\n- Скилл «сработал», если `skillName` есть в результате `route` (другие сработавшие скиллы не в счёт).\n- Верните `{ tp, fp, fn, tn, precision, recall, falsePositives, falseNegatives }`: `precision = tp / (tp + fp)`, `recall = tp / (tp + fn)`; если знаменатель равен `0`, метрика — `null`. `falsePositives` и `falseNegatives` — запросы в порядке кейсов.',
            en: 'Write `triggerReport(route, cases, skillName)`.\n\n- `route(query)` returns an array of triggered skill names; call it exactly once per case.\n- `cases` is an array of `{ query, shouldTrigger }`.\n- The skill "fired" if `skillName` is in the `route` result (other triggered skills do not count).\n- Return `{ tp, fp, fn, tn, precision, recall, falsePositives, falseNegatives }`: `precision = tp / (tp + fp)`, `recall = tp / (tp + fn)`; when a denominator is `0`, the metric is `null`. `falsePositives` and `falseNegatives` are queries in case order.',
          },
          difficulty: 1,
          language: 'javascript',
          starter:
            'function triggerReport(route, cases, skillName) {\n  const counts = { tp: 0, fp: 0, fn: 0, tn: 0 };\n  const falsePositives = [];\n  const falseNegatives = [];\n  for (const item of cases) {\n    const fired = route(item.query).length > 0;\n    if (fired && item.shouldTrigger) counts.tp++;\n    else if (fired) {\n      counts.fp++;\n      falsePositives.push(item.query);\n    } else if (item.shouldTrigger) {\n      counts.fn++;\n      falseNegatives.push(item.query);\n    } else counts.tn++;\n  }\n  return { ...counts, precision: counts.tp / cases.length, recall: counts.tp / cases.length, falsePositives, falseNegatives };\n}\n',
          solution:
            'function triggerReport(route, cases, skillName) {\n  const counts = { tp: 0, fp: 0, fn: 0, tn: 0 };\n  const falsePositives = [];\n  const falseNegatives = [];\n  for (const item of cases) {\n    const fired = route(item.query).includes(skillName);\n    if (fired && item.shouldTrigger) counts.tp++;\n    else if (fired) {\n      counts.fp++;\n      falsePositives.push(item.query);\n    } else if (item.shouldTrigger) {\n      counts.fn++;\n      falseNegatives.push(item.query);\n    } else counts.tn++;\n  }\n  const ratio = (part, whole) => (whole === 0 ? null : part / whole);\n  return {\n    ...counts,\n    precision: ratio(counts.tp, counts.tp + counts.fp),\n    recall: ratio(counts.tp, counts.tp + counts.fn),\n    falsePositives,\n    falseNegatives,\n  };\n}\n',
          tests: `
const routes = {
  'commit my staged changes': ['commit-messages'],
  'write a commit message': [],
  'explain git rebase': ['commit-messages'],
  'convert this pdf': ['pdf-processing'],
  'summarise the staged diff': ['commit-messages', 'changelog-writing'],
};
const route = (query) => routes[query];
const cases = [
  { query: 'commit my staged changes', shouldTrigger: true },
  { query: 'write a commit message', shouldTrigger: true },
  { query: 'explain git rebase', shouldTrigger: false },
  { query: 'convert this pdf', shouldTrigger: false },
  { query: 'summarise the staged diff', shouldTrigger: true },
];

test('counts the confusion matrix for one skill only', () => {
  const report = triggerReport(route, cases, 'commit-messages');
  expect([report.tp, report.fp, report.fn, report.tn]).toEqual([2, 1, 1, 1]);
});

test('computes precision and recall', () => {
  const report = triggerReport(route, cases, 'commit-messages');
  expect(report.precision).toBeCloseTo(2 / 3);
  expect(report.recall).toBeCloseTo(2 / 3);
});

test('lists false positives and false negatives in case order', () => {
  const report = triggerReport(route, cases, 'commit-messages');
  expect(report.falsePositives).toEqual(['explain git rebase']);
  expect(report.falseNegatives).toEqual(['write a commit message']);
});

test('precision is null when the skill never fires', () => {
  const report = triggerReport(() => [], cases, 'commit-messages');
  expect(report.precision).toBeNull();
  expect(report.recall).toBe(0);
  expect(report.falseNegatives).toHaveLength(3);
});

test('recall is null when no case should trigger the skill', () => {
  const negatives = cases.filter((item) => !item.shouldTrigger);
  const report = triggerReport(route, negatives, 'commit-messages');
  expect(report.recall).toBeNull();
  expect(report.precision).toBe(0);
});

test('calls the router once per case', () => {
  const spy = fn(route);
  triggerReport(spy, cases, 'commit-messages');
  expect(spy).toHaveBeenCalledTimes(cases.length);
});
`,
          hints: [
            {
              ru: 'Проверяйте `route(query).includes(skillName)`, а не просто непустой результат.',
              en: 'Check `route(query).includes(skillName)`, not merely a non-empty result.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'skill-change-pipeline',
      kind: 'single',
      prompt: {
        ru: 'Пользователи жалуются, что скилл `db-migrations` не срабатывает на «добавь колонку в таблицу orders». Какая последовательность правильная?',
        en: 'Users complain that the `db-migrations` skill does not fire on "add a column to the orders table". What is the right sequence?',
      },
      options: [
        { id: 'a', text: { ru: 'Добавить слово «колонка» в описание и сразу слить', en: 'Add the word "column" to the description and merge immediately' } },
        { id: 'b', text: { ru: 'Добавить жалобу как кейс в eval срабатывания, поправить описание, прогнать eval с почти-совпадениями и сравнить по кейсам с прежней версией', en: 'Add the complaint as a trigger-eval case, edit the description, run the eval with near misses and compare case by case with the previous version' } },
        { id: 'c', text: { ru: 'Сделать скилл доступным только для явного вызова', en: 'Make the skill explicit-only' } },
        { id: 'd', text: { ru: 'Перенести тело скилла в системный промпт', en: 'Move the skill body into the system prompt' } },
      ],
      correct: ['b'],
      explanation: {
        ru: 'Правка описания меняет маршрутизацию, поэтому это изменение поведения: кейс фиксирует проблему, eval с почти-совпадениями ловит новые ложные срабатывания, сравнение по кейсам показывает регрессии. Явный вызов уберёт автоматическое обнаружение, а перенос в системный промпт сломает постепенное раскрытие.',
        en: 'A description edit changes routing, so it is a behavioural change: the case pins the problem, near misses catch new false positives, and per-case comparison shows regressions. Explicit-only removes automatic discovery, and moving the body to the system prompt breaks progressive disclosure.',
      },
      difficulty: 2,
    },
    {
      id: 'library-scale-routing',
      kind: 'multiple',
      prompt: {
        ru: 'В библиотеке 60 скиллов, и на запрос «напиши тесты» срабатывают четыре скилла с разными правилами. Какие меры помогут?',
        en: 'A library has 60 skills, and "write tests" fires four skills with different rules. Which measures help?',
      },
      options: [
        { id: 'a', text: { ru: 'Разделить ответственность и указать в описаниях границы («NOT for e2e — use e2e-tests»)', en: 'Split responsibilities and state boundaries in descriptions ("NOT for e2e — use e2e-tests")' } },
        { id: 'b', text: { ru: 'Ограничить число активных скиллов и предпочитать самый специфичный', en: 'Cap the number of active skills and prefer the most specific one' } },
        { id: 'c', text: { ru: 'Вынести общие правила тестирования в одно место и ссылаться на него', en: 'Move shared testing rules into one place and reference it' } },
        { id: 'd', text: { ru: 'Добавить во все четыре описания слово «tests» ещё несколько раз', en: 'Add the word "tests" a few more times to all four descriptions' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Это стык маршрутизации и устройства библиотеки: границы в описаниях уменьшают пересечения, лимит активных скиллов ограничивает шум, а единый источник правил убирает противоречия. Повтор слова «tests» только усилит одновременное срабатывание.',
        en: 'This is where routing meets library design: boundaries reduce overlap, an active-skill cap limits noise, and a single source of rules removes contradictions. Repeating "tests" would only strengthen the simultaneous firing.',
      },
      difficulty: 2,
    },
    {
      id: 'skill-vs-isolation-fork',
      kind: 'single',
      prompt: {
        ru: 'Скилл исследования кода читает сотни файлов, и после него основной диалог переполнен. Скилл работает корректно. Что изменить в Claude Code?',
        en: 'A code-exploration skill reads hundreds of files, and afterwards the main conversation is overflowing. The skill works correctly. What do you change in Claude Code?',
      },
      options: [
        { id: 'a', text: { ru: 'Запускать скилл в отдельном контексте субагента через `context: fork`', en: 'Run the skill in a separate subagent context with `context: fork`' } },
        { id: 'b', text: { ru: 'Сократить description до одного слова', en: 'Shorten the description to one word' } },
        { id: 'c', text: { ru: 'Поставить `user-invocable: false`', en: 'Set `user-invocable: false`' } },
        { id: 'd', text: { ru: 'Удалить справочные файлы скилла', en: 'Delete the skill\'s reference files' } },
      ],
      correct: ['a'],
      explanation: {
        ru: '`context: fork` изолирует исследование в субагенте, и в основной диалог возвращается только результат. Описание и видимость в меню на объём контекста при выполнении не влияют, а справочные файлы и так не грузятся, пока их не прочитали.',
        en: '`context: fork` isolates the exploration in a subagent and only the result returns to the main conversation. The description and menu visibility do not affect context use during execution, and reference files are not loaded until read anyway.',
      },
      difficulty: 2,
    },
    {
      id: 'version-pinning-evals',
      kind: 'multiple',
      prompt: {
        ru: 'Продовый агент использует скилл, который правит другая команда. Как защититься от неожиданных изменений поведения?',
        en: 'A production agent uses a skill edited by another team. How do you protect against unexpected behaviour changes?',
      },
      options: [
        { id: 'a', text: { ru: 'Фиксировать версию скилла (или коммит) и обновляться осознанно', en: 'Pin the skill version (or commit) and upgrade deliberately' } },
        { id: 'b', text: { ru: 'Перед обновлением прогонять свои eval срабатывания и поведения с новой версией', en: 'Before upgrading, run your own trigger and behaviour evals against the new version' } },
        { id: 'c', text: { ru: 'Скопировать скилл к себе и никогда не обновлять', en: 'Copy the skill locally and never update it' } },
        { id: 'd', text: { ru: 'Договориться с владельцем о процессе устаревания для ломающих изменений', en: 'Agree a deprecation process with the owner for breaking changes' } },
      ],
      correct: ['a', 'b', 'd'],
      explanation: {
        ru: 'Фиксация версии, собственные eval и договорённость о процессе устаревания — это обычная работа с зависимостью. Вечная копия отрезает исправления и создаёт дубликат с пересекающимся описанием.',
        en: 'Pinning, your own evals and an agreed deprecation process are ordinary dependency management. A permanent copy cuts you off from fixes and creates a duplicate with an overlapping description.',
      },
      difficulty: 2,
    },
  ],
};
