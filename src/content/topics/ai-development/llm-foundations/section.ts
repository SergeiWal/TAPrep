import type { SectionDef } from '../../../types';

export const llmFoundations: SectionDef = {
  id: 'llm-foundations',
  title: { ru: 'Основы: tool use, контекст, кэширование', en: 'Foundations: tool use, context, caching' },
  summary: {
    ru: 'Как модель вызывает инструменты через Messages API, как управлять тем, что лежит в окне контекста, и как prompt caching удешевляет повторяющийся префикс.',
    en: 'How a model calls tools through the Messages API, how to manage what sits in the context window, and how prompt caching makes a repeated prefix cheap.',
  },
  articles: [
    {
      id: 'tool-use-api',
      title: { ru: 'Tool use в Messages API', en: 'Tool use in the Messages API' },
      summary: {
        ru: 'Блоки tool_use и tool_result, правила их связывания, is_error, параллельные вызовы и tool_choice.',
        en: 'tool_use and tool_result blocks, their pairing rules, is_error, parallel calls and tool_choice.',
      },
      sources: [
        { title: 'Claude Docs — Tool use overview', url: 'https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview' },
        { title: 'Claude Docs — Handle tool calls', url: 'https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls' },
        { title: 'Claude Docs — Define tools', url: 'https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools' },
      ],
      quiz: [
        {
          id: 'failed-tool-result',
          kind: 'single',
          prompt: {
            ru: 'Модель вернула два блока `tool_use` (`toolu_1` → `search`, `toolu_2` → `fetch_page`). `fetch_page` упал с таймаутом. Как правильно продолжить диалог?',
            en: 'The model returned two `tool_use` blocks (`toolu_1` → `search`, `toolu_2` → `fetch_page`). `fetch_page` failed with a timeout. What is the correct way to continue?',
          },
          options: [
            { id: 'a', text: { ru: 'Отправить `tool_result` только для `toolu_1`, а упавший вызов пропустить', en: 'Send a `tool_result` for `toolu_1` only and skip the failed call' } },
            { id: 'b', text: { ru: 'Отправить текстовое сообщение «fetch_page не сработал», затем результат `toolu_1`', en: 'Send a text message "fetch_page failed", then the result of `toolu_1`' } },
            { id: 'c', text: { ru: 'Одно сообщение `user` с двумя `tool_result`: успешный для `toolu_1` и `is_error: true` с описанием таймаута для `toolu_2`', en: 'One `user` message with two `tool_result` blocks: a successful one for `toolu_1` and one with `is_error: true` describing the timeout for `toolu_2`' } },
            { id: 'd', text: { ru: 'Повторить весь запрос к модели без результатов', en: 'Repeat the whole model request without any results' } },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Каждый `tool_use` должен получить `tool_result` с тем же `tool_use_id` в следующем сообщении `user`, даже при ошибке; ошибка передаётся через `is_error: true` и понятное сообщение. Пропуск вызова даёт ошибку 400, а текст перед блоками `tool_result` запрещён — результаты должны стоять первыми.',
            en: 'Every `tool_use` needs a `tool_result` with the same `tool_use_id` in the next `user` message, even on failure; the error is reported with `is_error: true` and an instructive message. Skipping the call causes a 400, and text before the `tool_result` blocks is not allowed — results must come first.',
          },
          difficulty: 1,
        },
        {
          id: 'stop-reason-loop',
          kind: 'single',
          prompt: {
            ru: 'Харнесс крутит цикл, пока модель вызывает инструменты. По какому признаку он должен понять, что нужно выполнить инструменты и вызвать модель снова?',
            en: 'A harness loops while the model calls tools. What signal tells it to run tools and call the model again?',
          },
          options: [
            { id: 'a', text: { ru: 'В тексте ответа есть слово «вызываю»', en: 'The response text contains the word "calling"' } },
            { id: 'b', text: { ru: '`stop_reason` равен `"tool_use"` и в `content` есть блоки `tool_use`', en: '`stop_reason` is `"tool_use"` and `content` contains `tool_use` blocks' } },
            { id: 'c', text: { ru: '`stop_reason` равен `"end_turn"`', en: '`stop_reason` is `"end_turn"`' } },
            { id: 'd', text: { ru: 'Ответ длиннее `max_tokens`', en: 'The response is longer than `max_tokens`' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Клиентский вызов инструмента сигнализируется `stop_reason: "tool_use"` и блоками `tool_use`. `end_turn` означает, что ход закончен. Разбирать текст ответа ненадёжно: модель формулирует пояснения по-разному.',
            en: 'A client tool call is signalled by `stop_reason: "tool_use"` plus `tool_use` blocks. `end_turn` means the turn is over. Parsing the response text is unreliable: the model phrases its commentary in different ways.',
          },
          difficulty: 1,
        },
        {
          id: 'pairing-rules',
          kind: 'multiple',
          prompt: {
            ru: 'Какие формы истории API отвергнет с ошибкой?',
            en: 'Which history shapes will the API reject?',
          },
          options: [
            { id: 'a', text: { ru: 'Между сообщением ассистента с `tool_use` и сообщением с `tool_result` вставлено ещё одно сообщение `user`', en: 'Another `user` message is inserted between the assistant `tool_use` message and the `tool_result` message' } },
            { id: 'b', text: { ru: 'В сообщении с результатами текстовый блок стоит перед блоками `tool_result`', en: 'In the results message a text block comes before the `tool_result` blocks' } },
            { id: 'c', text: { ru: 'В сообщении с результатами текстовый блок стоит после всех `tool_result`', en: 'In the results message a text block comes after all `tool_result` blocks' } },
            { id: 'd', text: { ru: 'Один из двух `tool_use` остался без `tool_result`', en: 'One of two `tool_use` blocks has no `tool_result`' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Результаты должны идти сразу после сообщения с вызовами, стоять первыми в контенте и покрывать каждый `tool_use`. Текст после всех результатов допустим (когда ход вызывал только клиентские инструменты).',
            en: 'Results must immediately follow the call message, come first in the content and cover every `tool_use`. Text after all results is allowed (when the turn called only client tools).',
          },
          difficulty: 2,
        },
        {
          id: 'parallel-side-effects',
          kind: 'single',
          prompt: {
            ru: 'Агент управляет инфраструктурой. Модель иногда в одном ответе вызывает `scale_down(service)` и `deploy(service)` для одного сервиса, и харнесс выполняет их параллельно. Иногда деплой попадает на уже остановленные инстансы. Какое изменение проще всего убирает гонку?',
            en: 'An agent manages infrastructure. The model sometimes calls `scale_down(service)` and `deploy(service)` for the same service in one response, and the harness runs them in parallel. Sometimes the deploy lands on instances that were just stopped. Which change removes the race most simply?',
          },
          options: [
            { id: 'a', text: { ru: 'Увеличить `max_tokens`', en: 'Increase `max_tokens`' } },
            { id: 'b', text: { ru: 'Поставить `tool_choice: {"type": "any"}`', en: 'Set `tool_choice: {"type": "any"}`' } },
            { id: 'c', text: { ru: 'Выполнять вызовы, меняющие одно состояние, последовательно в порядке блоков (или включить `disable_parallel_tool_use`)', en: 'Run calls that mutate the same state sequentially in block order (or enable `disable_parallel_tool_use`)' } },
            { id: 'd', text: { ru: 'Возвращать результаты в обратном порядке', en: 'Return the results in reverse order' } },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Параллельно безопасно выполнять только независимые вызовы. Харнесс может сериализовать мутации одного ресурса или запретить параллельные вызовы флагом `disable_parallel_tool_use`. `tool_choice: any` лишь заставляет вызвать инструмент и на гонку не влияет.',
            en: 'Only independent calls are safe to run in parallel. The harness can serialise mutations of one resource or forbid parallel calls with `disable_parallel_tool_use`. `tool_choice: any` only forces a call and does nothing about the race.',
          },
          difficulty: 2,
        },
        {
          id: 'untrusted-results',
          kind: 'single',
          prompt: {
            ru: 'Инструмент `read_email` возвращает тело входящего письма. Куда его помещать, чтобы снизить риск prompt injection?',
            en: 'A `read_email` tool returns the body of an inbound email. Where should it go to reduce the prompt-injection risk?',
          },
          options: [
            { id: 'a', text: { ru: 'В системный промпт, чтобы модель точно его учла', en: 'Into the system prompt so the model definitely takes it into account' } },
            { id: 'b', text: { ru: 'В блок `tool_result`, считая содержимое недоверенными данными; опасные действия подтверждает человек', en: 'Into a `tool_result` block, treating the content as untrusted data; a human confirms dangerous actions' } },
            { id: 'c', text: { ru: 'В обычный текстовый блок пользователя от имени пользователя', en: 'Into a plain user text block on behalf of the user' } },
            { id: 'd', text: { ru: 'Никуда — модель не должна видеть письма', en: 'Nowhere — the model must never see emails' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Документация советует держать недоверенный контент внутри `tool_result`, а не в системном промпте или тексте пользователя: так он остаётся помеченным как данные. Системный промпт придаёт тексту авторитет инструкции — это худший вариант. Полный запрет лишает агента смысла; защищают границы и подтверждения.',
            en: 'The docs advise keeping untrusted content inside `tool_result` rather than the system prompt or user text, so it stays marked as data. The system prompt gives text the authority of an instruction — the worst option. A total ban defeats the agent; boundaries and confirmations are the defence.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'run-tool-uses',
          title: { ru: 'Выполнить блоки tool_use', en: 'Execute tool_use blocks' },
          description: {
            ru: 'Напишите `async function runToolUses(content, tools)`.\n\n- `content` — массив блоков ответа ассистента: `{ type: \'text\', text }` и `{ type: \'tool_use\', id, name, input }`.\n- `tools` — объект `имя → функция(input)`, функция может быть синхронной или асинхронной.\n\nВерните следующее сообщение `{ role: \'user\', content: [...] }`, где на каждый `tool_use` (в том же порядке) приходится блок `{ type: \'tool_result\', tool_use_id, content }`:\n\n- строковый результат кладётся как есть, иной — через `JSON.stringify`; у успешного блока поля `is_error` нет;\n- неизвестный инструмент → `{ ..., content: \'Unknown tool: <name>\', is_error: true }`;\n- исключение → `{ ..., content: error.message, is_error: true }`;\n- текстовые блоки пропускаются; инструменты запускаются параллельно, но порядок результатов совпадает с порядком вызовов.',
            en: 'Write `async function runToolUses(content, tools)`.\n\n- `content` is the assistant response blocks: `{ type: \'text\', text }` and `{ type: \'tool_use\', id, name, input }`.\n- `tools` is an object `name → function(input)`; a function may be sync or async.\n\nReturn the next message `{ role: \'user\', content: [...] }` with one `{ type: \'tool_result\', tool_use_id, content }` per `tool_use` (same order):\n\n- a string result is used as is, anything else goes through `JSON.stringify`; a successful block has no `is_error` field;\n- an unknown tool → `{ ..., content: \'Unknown tool: <name>\', is_error: true }`;\n- a thrown error → `{ ..., content: error.message, is_error: true }`;\n- text blocks are skipped; tools run concurrently, but the result order matches the call order.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: `async function runToolUses(content, tools) {
  const results = [];
  for (const block of content) {
    const output = await tools[block.name](block.input);
    results.push({ type: 'tool_result', tool_use_id: block.id, content: output });
  }
  return { role: 'user', content: results };
}
`,
          solution: `async function runToolUses(content, tools) {
  const calls = content.filter((block) => block.type === 'tool_use');
  const results = await Promise.all(
    calls.map(async (call) => {
      const tool = tools[call.name];
      if (typeof tool !== 'function') {
        return { type: 'tool_result', tool_use_id: call.id, content: 'Unknown tool: ' + call.name, is_error: true };
      }
      try {
        const output = await tool(call.input);
        return {
          type: 'tool_result',
          tool_use_id: call.id,
          content: typeof output === 'string' ? output : JSON.stringify(output),
        };
      } catch (error) {
        return { type: 'tool_result', tool_use_id: call.id, content: error.message, is_error: true };
      }
    }),
  );
  return { role: 'user', content: results };
}
`,
          tests: `
test('pairs results with ids and skips text blocks', async () => {
  const message = await runToolUses(
    [
      { type: 'text', text: 'Let me check.' },
      { type: 'tool_use', id: 'toolu_1', name: 'weather', input: { city: 'Berlin' } },
    ],
    { weather: ({ city }) => city + ': 15C' },
  );
  expect(message).toEqual({
    role: 'user',
    content: [{ type: 'tool_result', tool_use_id: 'toolu_1', content: 'Berlin: 15C' }],
  });
  expect('is_error' in message.content[0]).toBe(false);
});

test('serialises non-string results', async () => {
  const message = await runToolUses(
    [{ type: 'tool_use', id: 'a', name: 'sum', input: { xs: [1, 2] } }],
    { sum: async ({ xs }) => ({ total: xs[0] + xs[1] }) },
  );
  expect(message.content[0].content).toBe('{"total":3}');
});

test('unknown tool becomes an error result', async () => {
  const message = await runToolUses([{ type: 'tool_use', id: 'x', name: 'nope', input: {} }], {});
  expect(message.content).toEqual([{ type: 'tool_result', tool_use_id: 'x', content: 'Unknown tool: nope', is_error: true }]);
});

test('a thrown error does not stop other calls', async () => {
  const message = await runToolUses(
    [
      { type: 'tool_use', id: 'a', name: 'boom', input: {} },
      { type: 'tool_use', id: 'b', name: 'ok', input: {} },
    ],
    {
      boom: async () => {
        throw new Error('timeout after 5s');
      },
      ok: () => 'fine',
    },
  );
  expect(message.content).toEqual([
    { type: 'tool_result', tool_use_id: 'a', content: 'timeout after 5s', is_error: true },
    { type: 'tool_result', tool_use_id: 'b', content: 'fine' },
  ]);
});

test('runs tools concurrently but keeps call order', async () => {
  const log = [];
  const slow = async () => { log.push('slow-start'); await sleep(30); log.push('slow-end'); return 'slow'; };
  const fast = async () => { log.push('fast-start'); await sleep(5); log.push('fast-end'); return 'fast'; };
  const message = await runToolUses(
    [
      { type: 'tool_use', id: '1', name: 'slow', input: {} },
      { type: 'tool_use', id: '2', name: 'fast', input: {} },
    ],
    { slow, fast },
  );
  expect(log).toEqual(['slow-start', 'fast-start', 'fast-end', 'slow-end']);
  expect(message.content.map((block) => block.tool_use_id)).toEqual(['1', '2']);
});
`,
          hints: [
            {
              ru: 'Отфильтруйте блоки `tool_use`, превратите каждый в промис с собственным `try/catch` и соберите их через `Promise.all` — он сохраняет порядок.',
              en: 'Filter the `tool_use` blocks, turn each into a promise with its own `try/catch` and collect them with `Promise.all` — it preserves order.',
            },
          ],
        },
      ],
    },
    {
      id: 'context-engineering',
      title: { ru: 'Context engineering', en: 'Context engineering' },
      summary: {
        ru: 'Контекст как конечный ресурс: высота системного промпта, примеры, извлечение по требованию, компакция, заметки и субагенты.',
        en: 'Context as a finite resource: system prompt altitude, examples, just-in-time retrieval, compaction, notes and sub-agents.',
      },
      sources: [
        { title: 'Anthropic — Effective context engineering for AI agents', url: 'https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents' },
        { title: 'Anthropic — Building effective agents', url: 'https://www.anthropic.com/engineering/building-effective-agents' },
      ],
      quiz: [
        {
          id: 'bigger-window',
          kind: 'single',
          prompt: {
            ru: 'Агент для код-ревью стал чаще пропускать очевидные баги после того, как в промпт начали добавлять полный лог CI (≈80 тысяч токенов). Окно модели вмещает 200 тысяч. Что, скорее всего, происходит?',
            en: 'A code-review agent started missing obvious bugs after the full CI log (≈80k tokens) was added to its prompt. The model window holds 200k. What is most likely happening?',
          },
          options: [
            { id: 'a', text: { ru: 'Ничего: пока окно не переполнено, качество не зависит от объёма', en: 'Nothing: as long as the window is not full, quality does not depend on volume' } },
            { id: 'b', text: { ru: 'Context rot: бюджет внимания размазан по шуму, и важные строки диффа извлекаются хуже', en: 'Context rot: the attention budget is spread over noise, and the important diff lines are recalled worse' } },
            { id: 'c', text: { ru: 'Модель обрезает всё, что после 64 тысяч токенов', en: 'The model truncates everything after 64k tokens' } },
            { id: 'd', text: { ru: 'Лог CI сбросил prompt cache, а без кэша модель хуже рассуждает', en: 'The CI log reset the prompt cache, and the model reasons worse without the cache' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Способность модели использовать конкретный факт падает с ростом контекста даже ниже предела окна. Нужно отдавать модели только релевантные строки лога (или инструмент для поиска по нему). Кэш влияет на цену и задержку, но не на качество ответа.',
            en: 'A model\'s ability to use a specific fact declines as context grows, even below the window limit. Give the model only the relevant log lines (or a tool to search the log). Caching affects price and latency, not answer quality.',
          },
          difficulty: 1,
        },
        {
          id: 'prompt-altitude',
          kind: 'single',
          prompt: {
            ru: 'Какой фрагмент системного промпта агента поддержки ближе всего к «правильной высоте»?',
            en: 'Which system prompt fragment for a support agent is closest to the "right altitude"?',
          },
          options: [
            { id: 'a', text: { ru: '«Будь полезным, вежливым и аккуратным.»', en: '"Be helpful, polite and careful."' } },
            { id: 'b', text: { ru: '«Если клиент пишет "возврат", ответь шаблоном №3; если "доставка" — шаблоном №7; иначе — шаблоном №1.»', en: '"If the customer writes \'refund\', reply with template #3; if \'delivery\', template #7; otherwise template #1."' } },
            { id: 'c', text: { ru: '«Цель — решить проблему клиента за один ответ. Возврат возможен в течение 30 дней при наличии номера заказа; без номера — сначала найди заказ по email. Не обещай сроков, которых нет в данных заказа.»', en: '"Goal: solve the customer\'s problem in one reply. A refund is possible within 30 days with an order number; without one, first look the order up by email. Do not promise dates that are not in the order data."' } },
            { id: 'd', text: { ru: '«Ты лучший агент поддержки в мире.»', en: '"You are the best support agent in the world."' } },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Правильная высота задаёт цель, ограничения и эвристики, но не прописывает ветвление по ключевым словам. Вариант с шаблонами слишком «низкий» и хрупкий, общие пожелания и лесть слишком «высокие»: они предполагают контекст, которого у модели нет.',
            en: 'The right altitude states the goal, constraints and heuristics without hard-coding keyword branches. The template mapping is too low and brittle; the generic wishes and flattery are too high: they assume context the model does not have.',
          },
          difficulty: 1,
        },
        {
          id: 'jit-retrieval',
          kind: 'multiple',
          prompt: {
            ru: 'Агент работает с монорепозиторием на 30 тысяч файлов. Какие решения соответствуют извлечению по требованию (just-in-time)?',
            en: 'An agent works with a 30k-file monorepo. Which choices follow just-in-time retrieval?',
          },
          options: [
            { id: 'a', text: { ru: 'Дать инструменты `glob`, `grep` и `read_file` и позволить агенту искать самому', en: 'Provide `glob`, `grep` and `read_file` tools and let the agent search' } },
            { id: 'b', text: { ru: 'Перед каждым запросом класть в промпт 50 самых похожих по эмбеддингам файлов целиком', en: 'Before every request paste the 50 most embedding-similar files in full' } },
            { id: 'c', text: { ru: 'Держать в контексте краткий индекс путей и подгружать содержимое по пути', en: 'Keep a short path index in context and load content by path' } },
            { id: 'd', text: { ru: 'Загрузить заранее небольшой файл с правилами проекта, а остальное исследовать по ходу', en: 'Preload a small project-rules file and explore the rest on the way' } },
          ],
          correct: ['a', 'c', 'd'],
          explanation: {
            ru: 'Извлечение по требованию держит лёгкие ссылки и загружает данные инструментами во время работы; вариант с правилами — это гибрид, который рекомендует и Anthropic. Вставка 50 файлов перед каждым запросом — классическая предзагрузка, она тратит бюджет внимания на нерелевантное.',
            en: 'Just-in-time retrieval keeps lightweight references and loads data with tools at runtime; the rules-file option is the hybrid Anthropic also recommends. Pasting 50 files before each request is classic preloading and spends the attention budget on irrelevant content.',
          },
          difficulty: 2,
        },
        {
          id: 'long-horizon',
          kind: 'single',
          prompt: {
            ru: 'Агент проводит широкое исследование: нужно параллельно изучить 12 независимых источников, и ведущему агенту важны только выводы. Какой приём лучше всего держит его контекст чистым?',
            en: 'An agent runs a broad research task: 12 independent sources must be studied in parallel, and the lead agent needs only the conclusions. Which technique best keeps its context clean?',
          },
          options: [
            { id: 'a', text: { ru: 'Компакция после каждого источника', en: 'Compaction after every source' } },
            { id: 'b', text: { ru: 'Субагенты: каждый изучает источник в своём окне и возвращает сжатое резюме', en: 'Sub-agents: each studies a source in its own window and returns a condensed summary' } },
            { id: 'c', text: { ru: 'Увеличить окно модели', en: 'Increase the model window' } },
            { id: 'd', text: { ru: 'Отключить очистку результатов инструментов', en: 'Turn off tool result clearing' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Субагенты исследуют в чистых окнах параллельно и отдают ведущему только сжатый результат — это подходит для широкого исследования. Компакция теряет детали и последовательна; большое окно не отменяет context rot.',
            en: 'Sub-agents explore in clean windows in parallel and hand only a condensed result to the lead — a fit for broad research. Compaction loses detail and is sequential; a larger window does not remove context rot.',
          },
          difficulty: 2,
        },
        {
          id: 'examples-vs-rules',
          kind: 'single',
          prompt: {
            ru: 'Модель неверно форматирует ответы в 5% случаев. Команда добавила в промпт 40 правил для крайних случаев, и ошибок стало больше. Что лучше попробовать?',
            en: 'A model formats answers wrongly in 5% of cases. The team added 40 edge-case rules to the prompt and errors went up. What should they try instead?',
          },
          options: [
            { id: 'a', text: { ru: 'Добавить ещё 40 правил с пометкой IMPORTANT', en: 'Add 40 more rules marked IMPORTANT' } },
            { id: 'b', text: { ru: 'Заменить правила несколькими разными каноническими примерами, показывающими ожидаемое поведение', en: 'Replace the rules with a few diverse canonical examples that show the expected behaviour' } },
            { id: 'c', text: { ru: 'Убрать системный промпт целиком', en: 'Remove the system prompt entirely' } },
            { id: 'd', text: { ru: 'Поднять temperature', en: 'Raise the temperature' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Anthropic рекомендует небольшой набор разнообразных канонических примеров вместо перечня правил: примеры передают поведение компактнее, а длинный список правил размывает внимание и противоречит сам себе. Усиление капслоком не решает проблему объёма.',
            en: 'Anthropic recommends a small set of diverse canonical examples instead of a rule list: examples convey behaviour compactly, while a long rule list dilutes attention and contradicts itself. Shouting in caps does not fix the volume problem.',
          },
          difficulty: 1,
        },
      ],
    },
    {
      id: 'prompt-caching',
      title: { ru: 'Prompt caching', en: 'Prompt caching' },
      summary: {
        ru: 'Точки cache_control, порядок префикса tools → system → messages, TTL, множители цены и что сбрасывает кэш.',
        en: 'cache_control breakpoints, the tools → system → messages prefix order, TTL, price multipliers and what invalidates the cache.',
      },
      sources: [
        { title: 'Claude Docs — Prompt caching', url: 'https://platform.claude.com/docs/en/build-with-claude/prompt-caching' },
      ],
      quiz: [
        {
          id: 'timestamp-in-system',
          kind: 'single',
          prompt: {
            ru: 'Агент на каждом шаге формирует системный промпт так:\n\n```js\nconst system = `Текущее время: ${new Date().toISOString()}\\n${instructions}`;\n```\n\nДоля попаданий в кэш близка к нулю. Почему?',
            en: 'An agent builds its system prompt on every step like this:\n\n```js\nconst system = `Current time: ${new Date().toISOString()}\\n${instructions}`;\n```\n\nThe cache hit rate is close to zero. Why?',
          },
          options: [
            { id: 'a', text: { ru: 'Системный промпт вообще нельзя кэшировать', en: 'The system prompt cannot be cached at all' } },
            { id: 'b', text: { ru: 'Префикс меняется на каждом запросе, а попадание требует полного совпадения; время нужно перенести в конец, в messages', en: 'The prefix changes on every request and a hit needs an exact match; move the time to the end, into messages' } },
            { id: 'c', text: { ru: 'TTL кэша — одна секунда', en: 'The cache TTL is one second' } },
            { id: 'd', text: { ru: 'Метод `toISOString` несовместим с кэшем', en: 'The `toISOString` method is incompatible with caching' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Кэш адресуется префиксом, и сегмент должен совпасть на 100%. Изменение системного промпта сбрасывает system и всё, что после него. Изменчивые данные кладут в конец промпта. Системный промпт кэшируется отлично, если он стабилен; TTL по умолчанию — 5 минут.',
            en: 'The cache is keyed by the prefix and the segment must match 100%. Changing the system prompt invalidates system and everything after it. Volatile data goes at the end of the prompt. A stable system prompt caches perfectly; the default TTL is 5 minutes.',
          },
          difficulty: 1,
        },
        {
          id: 'usage-total',
          kind: 'single',
          prompt: {
            ru: 'В ответе `usage = { input_tokens: 50, cache_creation_input_tokens: 0, cache_read_input_tokens: 12000, output_tokens: 300 }`. Сколько входных токенов обработано всего?',
            en: 'A response has `usage = { input_tokens: 50, cache_creation_input_tokens: 0, cache_read_input_tokens: 12000, output_tokens: 300 }`. How many input tokens were processed in total?',
          },
          options: [
            { id: 'a', text: '50' },
            { id: 'b', text: '12000' },
            { id: 'c', text: '12050' },
            { id: 'd', text: '12350' },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Весь вход = `cache_read_input_tokens + cache_creation_input_tokens + input_tokens`; `input_tokens` — только хвост после последней точки разбиения. Выходные токены ко входу не относятся.',
            en: 'Total input = `cache_read_input_tokens + cache_creation_input_tokens + input_tokens`; `input_tokens` is only the tail after the last breakpoint. Output tokens are not input.',
          },
          difficulty: 1,
        },
        {
          id: 'invalidation-scope',
          kind: 'multiple',
          prompt: {
            ru: 'Какие изменения между двумя запросами сбросят кэш уровня `system` (а не только messages)?',
            en: 'Which changes between two requests invalidate the cache at the `system` level (not only messages)?',
          },
          options: [
            { id: 'a', text: { ru: 'Изменили описание одного инструмента', en: 'One tool description was changed' } },
            { id: 'b', text: { ru: 'Изменили текст системного промпта', en: 'The system prompt text was changed' } },
            { id: 'c', text: { ru: 'Поменяли `tool_choice` с `auto` на `any`', en: '`tool_choice` changed from `auto` to `any`' } },
            { id: 'd', text: { ru: 'Добавили новое сообщение в конец истории', en: 'A new message was appended to the history' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Префикс упорядочен tools → system → messages, и изменение сбрасывает свой уровень и всё после него: правка инструмента сбрасывает всё, правка system — system и messages. `tool_choice` сбрасывает только messages, а дописывание в конец вообще ничего не сбрасывает — предыдущий префикс остаётся валидным.',
            en: 'The prefix is ordered tools → system → messages, and a change invalidates its own level and everything after it: a tool edit invalidates everything, a system edit invalidates system and messages. `tool_choice` invalidates only messages, and appending to the end invalidates nothing — the earlier prefix stays valid.',
          },
          difficulty: 2,
        },
        {
          id: 'one-hour-ttl',
          kind: 'single',
          prompt: {
            ru: 'Агент ждёт одобрения человека в среднем 15 минут между шагами, промпт — 40 тысяч стабильных токенов. Что выгоднее по цене?',
            en: 'An agent waits for human approval about 15 minutes between steps, with a 40k-token stable prompt. What is cheaper?',
          },
          options: [
            { id: 'a', text: { ru: 'TTL 5 минут: запись дешевле (1,25×)', en: '5-minute TTL: writes are cheaper (1.25×)' } },
            { id: 'b', text: { ru: 'TTL 1 час: запись дороже (2×), но следующий шаг читает за долю цены вместо новой записи', en: '1-hour TTL: writes cost more (2×), but the next step reads at a fraction of the price instead of writing again' } },
            { id: 'c', text: { ru: 'Кэширование не нужно, пауза всё равно сбросит любой кэш', en: 'No caching: the pause resets any cache anyway' } },
            { id: 'd', text: { ru: 'Разницы нет, TTL не влияет на цену', en: 'No difference: TTL does not affect price' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'При паузе 15 минут пятиминутная запись истечёт, и каждый шаг будет платить 1,25× за новую запись. Часовая запись стоит 2× один раз, а затем шаги читают префикс по цене чтения (0,1× по умолчанию) и продлевают его.',
            en: 'With a 15-minute pause the 5-minute entry expires, and every step pays 1.25× for a fresh write. A 1-hour write costs 2× once, then steps read the prefix at the read price (0.1× by default) and refresh it.',
          },
          difficulty: 2,
        },
        {
          id: 'parallel-warmup',
          kind: 'single',
          prompt: {
            ru: 'Пакетная задача одновременно отправляет 20 запросов с одинаковым префиксом в 30 тысяч токенов. Все 20 показали `cache_creation_input_tokens > 0` и ни одного чтения. Как исправить?',
            en: 'A batch job sends 20 requests with the same 30k-token prefix at once. All 20 show `cache_creation_input_tokens > 0` and no reads. How do you fix it?',
          },
          options: [
            { id: 'a', text: { ru: 'Отправить сначала один запрос, дождаться начала его ответа, затем остальные 19', en: 'Send one request first, wait until its response starts, then send the other 19' } },
            { id: 'b', text: { ru: 'Поставить 4 точки разбиения вместо одной', en: 'Use 4 breakpoints instead of one' } },
            { id: 'c', text: { ru: 'Перенести префикс в конец сообщений', en: 'Move the prefix to the end of the messages' } },
            { id: 'd', text: { ru: 'Включить TTL 1 час', en: 'Enable the 1-hour TTL' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Запись кэша становится доступной только после начала первого ответа, поэтому одновременные запросы её не видят. «Прогрев» одним запросом решает проблему. Число точек и TTL на это не влияют, а префикс в конце перестаёт быть общим префиксом.',
            en: 'A cache entry becomes available only after the first response starts, so concurrent requests cannot see it. Warming up with one request solves it. The number of breakpoints and the TTL do not matter here, and a prefix moved to the end is no longer a shared prefix.',
          },
          difficulty: 3,
        },
      ],
      tasks: [
        {
          id: 'request-cost',
          title: { ru: 'Стоимость запроса с кэшем', en: 'Request cost with caching' },
          description: {
            ru: 'Напишите `requestCost(usage, prices)`, возвращающую стоимость запроса в долларах.\n\n- `usage`: `{ input_tokens, output_tokens, cache_creation_input_tokens, cache_read_input_tokens, cache_creation? }`; отсутствующие числа считаются нулём. `cache_creation` (если есть) — `{ ephemeral_5m_input_tokens, ephemeral_1h_input_tokens }`.\n- `prices`: `{ input, output, cacheRead = 0.1 }` — цены за миллион токенов и множитель чтения.\n\nПравила: некэшированный вход (`input_tokens`) — 1× `input`; запись в кэш на 5 минут — 1,25×, на 1 час — 2×; если разбивки `cache_creation` нет, вся запись считается пятиминутной; чтение — `cacheRead`× `input`; выход — по цене `output`.',
            en: 'Write `requestCost(usage, prices)` returning the request cost in dollars.\n\n- `usage`: `{ input_tokens, output_tokens, cache_creation_input_tokens, cache_read_input_tokens, cache_creation? }`; missing numbers count as zero. `cache_creation` (when present) is `{ ephemeral_5m_input_tokens, ephemeral_1h_input_tokens }`.\n- `prices`: `{ input, output, cacheRead = 0.1 }` — prices per million tokens and the read multiplier.\n\nRules: uncached input (`input_tokens`) costs 1× `input`; a 5-minute cache write 1.25×, a 1-hour write 2×; without the `cache_creation` breakdown the whole write counts as 5-minute; a read costs `cacheRead`× `input`; output uses the `output` price.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: `function requestCost(usage, prices) {
  return (usage.input_tokens * prices.input + usage.output_tokens * prices.output) / 1e6;
}
`,
          solution: `function requestCost(usage, prices) {
  const { input, output, cacheRead = 0.1 } = prices;
  const uncached = usage.input_tokens ?? 0;
  const read = usage.cache_read_input_tokens ?? 0;
  const created = usage.cache_creation_input_tokens ?? 0;
  const write5m = usage.cache_creation ? usage.cache_creation.ephemeral_5m_input_tokens ?? 0 : created;
  const write1h = usage.cache_creation ? usage.cache_creation.ephemeral_1h_input_tokens ?? 0 : 0;
  const inputCost = (uncached + 1.25 * write5m + 2 * write1h + cacheRead * read) * input;
  const outputCost = (usage.output_tokens ?? 0) * output;
  return (inputCost + outputCost) / 1e6;
}
`,
          tests: `
const prices = { input: 4, output: 20 };

test('plain request without cache fields', () => {
  expect(requestCost({ input_tokens: 1000000, output_tokens: 0 }, prices)).toBeCloseTo(4, 6);
});

test('cache read is billed at the read multiplier', () => {
  const usage = { input_tokens: 50, cache_read_input_tokens: 100000, cache_creation_input_tokens: 0, output_tokens: 1000 };
  expect(requestCost(usage, prices)).toBeCloseTo((50 * 4 + 100000 * 0.4 + 1000 * 20) / 1e6, 9);
});

test('cache write without breakdown counts as 5-minute', () => {
  const usage = { input_tokens: 0, cache_creation_input_tokens: 200000, output_tokens: 0 };
  expect(requestCost(usage, prices)).toBeCloseTo(1, 9);
});

test('breakdown separates 5-minute and 1-hour writes', () => {
  const usage = {
    input_tokens: 0,
    output_tokens: 0,
    cache_creation_input_tokens: 300000,
    cache_creation: { ephemeral_5m_input_tokens: 100000, ephemeral_1h_input_tokens: 200000 },
  };
  expect(requestCost(usage, prices)).toBeCloseTo((100000 * 5 + 200000 * 8) / 1e6, 9);
});

test('custom read multiplier', () => {
  const usage = { input_tokens: 0, cache_read_input_tokens: 1000000, output_tokens: 0 };
  expect(requestCost(usage, { input: 4, output: 20, cacheRead: 0.05 })).toBeCloseTo(0.2, 9);
});
`,
          hints: [
            {
              ru: 'Переведите все виды входных токенов в «эквивалент некэшированных» с их множителями, сложите и умножьте на цену входа.',
              en: 'Convert every kind of input token into "uncached equivalents" using its multiplier, add them up and multiply by the input price.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'stable-prefix-design',
      kind: 'multiple',
      prompt: {
        ru: 'Вы проектируете цикл агента, который делает 50 шагов за сессию. Какие решения одновременно сохраняют попадания в кэш и корректность протокола tool use?',
        en: 'You design an agent loop that makes 50 steps per session. Which choices keep cache hits and also keep the tool-use protocol correct?',
      },
      options: [
        { id: 'a', text: { ru: 'Набор инструментов фиксирован на всю сессию; новые возможности подключаются через один стабильный инструмент поиска', en: 'The tool set is fixed for the session; new capabilities come through one stable search tool' } },
        { id: 'b', text: { ru: 'Ответ ассистента дописывается в историю без изменений, а результаты — следующим сообщением', en: 'The assistant response is appended to history unchanged, results follow in the next message' } },
        { id: 'c', text: { ru: 'Перед каждым шагом инструменты сортируются по частоте использования', en: 'Tools are re-sorted by usage frequency before every step' } },
        { id: 'd', text: { ru: 'Старые результаты инструментов переписываются «покороче» прямо в середине истории на каждом шаге', en: 'Old tool results are rewritten "shorter" in the middle of the history on every step' } },
      ],
      correct: ['a', 'b'],
      explanation: {
        ru: 'Стабильные инструменты и неизменная история дают общий префикс, а дописывание ответа как есть соблюдает протокол. Пересортировка инструментов сбрасывает весь кэш, а переписывание середины истории на каждом шаге — всё после места правки. Очистка результатов полезна, но её делают редко и пакетно, осознанно платя за новую запись.',
        en: 'Stable tools and an unchanged history give a shared prefix, and appending the response as is keeps the protocol. Re-sorting tools invalidates the whole cache, and rewriting the middle of the history every step invalidates everything after the edit. Result clearing is useful, but it is done rarely and in batches, paying for a new write deliberately.',
      },
      difficulty: 3,
    },
    {
      id: 'error-result-and-context',
      kind: 'single',
      prompt: {
        ru: 'Инструмент `query_db` при ошибке возвращает в `tool_result` весь стек Java на 4 тысячи токенов с `is_error: true`. Агент часто не может восстановиться и забывает исходную задачу. Что исправить в первую очередь?',
        en: 'On failure the `query_db` tool returns the whole 4k-token Java stack trace in a `tool_result` with `is_error: true`. The agent often fails to recover and forgets the original task. What do you fix first?',
      },
      options: [
        { id: 'a', text: { ru: 'Убрать `is_error`, чтобы модель не паниковала', en: 'Drop `is_error` so the model does not panic' } },
        { id: 'b', text: { ru: 'Возвращать краткое инструктивное сообщение: что не так и что попробовать (например, «колонка `user_id` не существует, доступны: id, email»), а стек писать в лог', en: 'Return a short instructive message: what is wrong and what to try (e.g. "column `user_id` does not exist, available: id, email"), and write the stack to the log' } },
        { id: 'c', text: { ru: 'Перестать отправлять `tool_result` при ошибках', en: 'Stop sending `tool_result` on errors' } },
        { id: 'd', text: { ru: 'Переключить модель на большее окно', en: 'Switch to a model with a larger window' } },
      ],
      correct: ['b'],
      explanation: {
        ru: 'Документация советует инструктивные сообщения об ошибках, а context engineering — минимум высокоинформативных токенов. Стек — шум для модели, но полезен людям в логах. Без `is_error` или без `tool_result` протокол ломается или модель не понимает, что вызов не удался.',
        en: 'The docs advise instructive error messages, and context engineering asks for few high-signal tokens. The stack trace is noise for the model but useful for humans in logs. Dropping `is_error` or the `tool_result` breaks the protocol or hides that the call failed.',
      },
      difficulty: 2,
    },
    {
      id: 'compaction-and-cache',
      kind: 'single',
      prompt: {
        ru: 'Агент дошёл до 90% окна и выполняет компакцию: история заменяется резюме. Что произойдёт с кэшем на следующем шаге?',
        en: 'An agent reached 90% of its window and runs compaction: the history is replaced by a summary. What happens to the cache on the next step?',
      },
      options: [
        { id: 'a', text: { ru: 'Кэш tools и system (если они не менялись) остаётся, а часть messages записывается заново', en: 'The tools and system cache (if unchanged) survive, and the messages part is written again' } },
        { id: 'b', text: { ru: 'Сбросится всё, включая tools', en: 'Everything is invalidated, including tools' } },
        { id: 'c', text: { ru: 'Ничего не сбросится: кэш хранит смысл, а не токены', en: 'Nothing is invalidated: the cache stores meaning, not tokens' } },
        { id: 'd', text: { ru: 'API вернёт ошибку, потому что история стала короче', en: 'The API returns an error because the history got shorter' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Кэш — это префикс токенов. Компакция меняет messages, поэтому их кэш пишется заново, но стабильные tools и system впереди сохраняют попадание. Кэш не «понимает» смысл, а укорачивание истории — штатная операция.',
        en: 'The cache is a token prefix. Compaction changes messages, so their cache is written again, but the stable tools and system before them still hit. The cache does not "understand" meaning, and shortening the history is a normal operation.',
      },
      difficulty: 2,
    },
  ],
};
