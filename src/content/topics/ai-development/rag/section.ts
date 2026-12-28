import type { SectionDef } from '../../../types';

const contextualRetrieval = { title: 'Anthropic — Introducing Contextual Retrieval', url: 'https://www.anthropic.com/news/contextual-retrieval' };
const citations = { title: 'Claude Docs — Citations', url: 'https://platform.claude.com/docs/en/build-with-claude/citations' };
const bm25 = { title: 'Okapi BM25 (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Okapi_BM25' };
const elasticRrf = { title: 'Elasticsearch — Reciprocal rank fusion', url: 'https://www.elastic.co/docs/reference/elasticsearch/rest-apis/reciprocal-rank-fusion' };
const graphRag = { title: 'From Local to Global: A Graph RAG Approach to Query-Focused Summarization (arXiv)', url: 'https://arxiv.org/abs/2404.16130' };
const buildingAgents = { title: 'Anthropic — Building effective agents', url: 'https://www.anthropic.com/engineering/building-effective-agents' };

export const rag: SectionDef = {
  id: 'rag',
  title: { ru: 'RAG', en: 'RAG' },
  summary: {
    ru: 'Нарезка, гибридный поиск и reranking, метрики поиска отдельно от генерации, agentic и Graph RAG, RAG в продакшене: права доступа, актуальность индекса и проверка цитат.',
    en: 'Chunking, hybrid search and reranking, retrieval metrics separate from generation, agentic and Graph RAG, RAG in production: access control, index freshness and citation checks.',
  },
  articles: [
    {
      id: 'chunking',
      title: { ru: 'Нарезка документов', en: 'Chunking' },
      summary: {
        ru: 'Фиксированная, семантическая и структурная нарезка, перекрытие и способы вернуть чанку контекст.',
        en: 'Fixed, semantic and structure-aware chunking, overlap and ways to give a chunk its context back.',
      },
      sources: [contextualRetrieval, citations],
      quiz: [
        {
          id: 'contract-clause-split',
          kind: 'single',
          prompt: {
            ru: 'Договоры с нумерованными пунктами режутся на куски по 500 символов. На вопросы о расторжении модель отвечает без условий, которые стоят во второй половине пункта. Что исправить в первую очередь?',
            en: 'Contracts with numbered clauses are cut into 500-character pieces. For questions about termination the model answers without the conditions in the second half of the clause. What do you fix first?',
          },
          options: [
            { id: 'a', text: { ru: 'Увеличить k в поиске с 5 до 50', en: 'Raise k in the search from 5 to 50' } },
            { id: 'b', text: { ru: 'Взять модель эмбеддингов большего размера', en: 'Use a larger embedding model' } },
            { id: 'c', text: { ru: 'Резать по пунктам договора с путём заголовков и делить по размеру только слишком длинные пункты', en: 'Split by contract clause with the heading path and split by size only the clauses that are too long' } },
            { id: 'd', text: { ru: 'Убрать перекрытие между кусками', en: 'Remove the overlap between pieces' } },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Проблема в том, что смысловая единица — пункт — разрезана при индексации. Нарезка по структуре держит пункт целиком. Большее k приносит больше шума и не гарантирует, что найдётся вторая половина; модель эмбеддингов не склеит разрезанный текст.',
            en: 'The problem is that the unit of meaning, the clause, was cut at indexing time. Structure-aware chunking keeps the clause whole. A larger k brings more noise and does not guarantee the second half is retrieved; an embedding model cannot glue cut text back together.',
          },
          difficulty: 1,
        },
        {
          id: 'overlap-effects',
          kind: 'multiple',
          prompt: {
            ru: 'Команда включила перекрытие 20% между соседними чанками. Какие последствия ожидаемы?',
            en: 'A team turns on a 20% overlap between neighbouring chunks. Which consequences are expected?',
          },
          options: [
            { id: 'a', text: { ru: 'Факт на границе целиком попадает хотя бы в один чанк', en: 'A fact on a boundary appears whole in at least one chunk' } },
            { id: 'b', text: { ru: 'Эмбеддинг каждого чанка становится точнее', en: 'Each chunk embedding becomes more precise' } },
            { id: 'c', text: { ru: 'Индекс становится больше', en: 'The index grows' } },
            { id: 'd', text: { ru: 'Почти одинаковые соседние чанки занимают места в top-k', en: 'Near-duplicate neighbouring chunks take up slots in the top-k' } },
          ],
          correct: ['a', 'c', 'd'],
          explanation: {
            ru: 'Перекрытие повторяет текст: граничные факты не теряются, но индекс растёт, а соседи с общим текстом попадают в выдачу вместе, поэтому их схлопывают при запросе. Точность эмбеддинга от перекрытия не растёт — чанк лишь становится чуть длиннее.',
            en: 'Overlap repeats text: boundary facts are not lost, but the index grows and neighbours with shared text come back together, so they are deduplicated at query time. Embedding precision does not improve; the chunk only gets slightly longer.',
          },
          difficulty: 1,
        },
        {
          id: 'ambiguous-chunk',
          kind: 'single',
          prompt: {
            ru: 'В корпусе годовых отчётов чанк «Выручка выросла на 3% к прошлому кварталу» находится по запросам о совсем другой компании. Какой приём решает это напрямую?',
            en: 'In a corpus of annual reports the chunk "Revenue grew 3% over the previous quarter" is retrieved for queries about a different company. Which technique addresses this directly?',
          },
          options: [
            { id: 'a', text: { ru: 'Добавить перед чанком контекст (компания, отчёт, раздел) и для эмбеддинга, и для BM25-индекса', en: 'Prepend context (company, report, section) to the chunk for both the embedding and the BM25 index' } },
            { id: 'b', text: { ru: 'Сделать чанки ещё мельче', en: 'Make the chunks even smaller' } },
            { id: 'c', text: { ru: 'Поставить reranker и ничего не менять в индексе', en: 'Add a reranker and change nothing in the index' } },
            { id: 'd', text: { ru: 'Повысить temperature генератора', en: 'Raise the generator temperature' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'В тексте чанка нет названия компании, поэтому ни вектор, ни BM25 не могут его учесть. Contextual retrieval или путь заголовков добавляют этот контекст. Reranker видит тот же двусмысленный текст, а более мелкие чанки теряют ещё больше контекста.',
            en: 'The chunk text has no company name, so neither the vector nor BM25 can take it into account. Contextual retrieval or a heading path adds that context. A reranker sees the same ambiguous text, and smaller chunks lose even more context.',
          },
          difficulty: 2,
        },
        {
          id: 'embedding-truncation',
          kind: 'single',
          prompt: {
            ru: 'Модель эмбеддингов принимает до 512 токенов, а чанки — по 1500 токенов. Вопросы о фактах из конца чанков стабильно не находят нужный чанк. Почему?',
            en: 'The embedding model accepts up to 512 tokens, and chunks are 1500 tokens. Questions about facts near the end of chunks consistently fail to retrieve the right chunk. Why?',
          },
          options: [
            { id: 'a', text: { ru: 'Векторная база не хранит длинные чанки', en: 'The vector database does not store long chunks' } },
            { id: 'b', text: { ru: 'Текст сверх лимита обрезается при построении эмбеддинга и не влияет на вектор', en: 'Text beyond the limit is truncated when embedding and does not affect the vector' } },
            { id: 'c', text: { ru: 'Косинусное сходство не работает для длинных текстов', en: 'Cosine similarity does not work for long texts' } },
            { id: 'd', text: { ru: 'BM25 штрафует длинные документы до нуля', en: 'BM25 penalises long documents down to zero' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Модель эмбеддингов видит только первые 512 токенов: хвост чанка не участвует в векторе, хотя в промпт он попадёт целиком. Нормировка длины в BM25 снижает оценку длинных документов, но не обнуляет её и к плотному поиску не относится.',
            en: 'The embedding model sees only the first 512 tokens: the tail of the chunk does not take part in the vector, even though it reaches the prompt in full. BM25 length normalisation lowers the score of long documents but does not zero it, and it is not part of dense search.',
          },
          difficulty: 2,
        },
        {
          id: 'table-chunking',
          kind: 'single',
          prompt: {
            ru: 'Прайс-лист — таблица на 300 строк, её режут по 30 строк. Модель путает колонки «цена без НДС» и «цена с НДС» в кусках из середины таблицы. Что исправить?',
            en: 'A price list is a 300-row table, cut into pieces of 30 rows. In pieces from the middle of the table the model confuses the "price excl. VAT" and "price incl. VAT" columns. What do you fix?',
          },
          options: [
            { id: 'a', text: { ru: 'Резать по 5 строк', en: 'Cut into 5-row pieces' } },
            { id: 'b', text: { ru: 'Перевести таблицу в сплошной текст без разделителей', en: 'Convert the table to running text without separators' } },
            { id: 'c', text: { ru: 'Повторять шапку таблицы в каждом куске', en: 'Repeat the table header in each piece' } },
            { id: 'd', text: { ru: 'Индексировать только первую часть таблицы', en: 'Index only the first part of the table' } },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Куски из середины потеряли шапку, поэтому значения колонок непонятны. Повтор шапки (или индексация таблицы целиком с описанием) возвращает смысл. Более мелкие куски усугубляют проблему, а сплошной текст разрушает структуру.',
            en: 'Middle pieces lost the header, so column values are meaningless. Repeating the header (or indexing the table as one unit with a summary) restores the meaning. Smaller pieces make it worse, and running text destroys the structure.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'chunk-markdown',
          title: { ru: 'Нарезка Markdown по структуре', en: 'Structure-aware Markdown chunking' },
          description: {
            ru: 'Напишите `chunkMarkdown(text, { maxChars, overlap })`, которая возвращает массив `{ headingPath, text }`.\n\n1. Строка заголовка соответствует `/^(#{1,6})\\s+(.+)$/`. Заголовок уровня `n` становится `n`-м элементом пути: более глубокие уровни сбрасываются, а пропущенные уровни в путь не попадают. Например, после `# A`, `## B`, `## C` путь — `[\'A\', \'C\']`; после `# A`, `### D` — `[\'A\', \'D\']`. Текст до первого заголовка имеет путь `[]`.\n2. Тело раздела — строки между его заголовком и следующим заголовком, соединённые `\'\\n\'` и обрезанные `trim()`. Разделы с пустым телом пропускаются.\n3. Если тело не длиннее `maxChars`, это один чанк. Иначе куски: `body.slice(start, start + maxChars)`, начиная с `start = 0`; после каждого куска, если `start + maxChars >= body.length`, — конец, иначе `start += maxChars - overlap`.\n4. Чанк никогда не содержит текст двух разделов; каждый кусок получает путь своего раздела (копию массива).',
            en: 'Write `chunkMarkdown(text, { maxChars, overlap })` that returns an array of `{ headingPath, text }`.\n\n1. A heading line matches `/^(#{1,6})\\s+(.+)$/`. A level-`n` heading becomes the `n`-th path element: deeper levels are reset, and skipped levels do not appear in the path. For example, after `# A`, `## B`, `## C` the path is `[\'A\', \'C\']`; after `# A`, `### D` it is `[\'A\', \'D\']`. Text before the first heading has the path `[]`.\n2. A section body is the lines between its heading and the next heading, joined with `\'\\n\'` and `trim()`-ed. Sections with an empty body are skipped.\n3. If the body is at most `maxChars` long it is one chunk. Otherwise the pieces are `body.slice(start, start + maxChars)` starting at `start = 0`; after each piece, if `start + maxChars >= body.length` stop, else `start += maxChars - overlap`.\n4. A chunk never contains text of two sections; each piece gets its section\'s path (a copy of the array).',
          },
          difficulty: 2,
          language: 'javascript',
          starter: String.raw`function chunkMarkdown(text, { maxChars, overlap }) {
  const chunks = [];
  for (let start = 0; start < text.length; start += maxChars - overlap) {
    chunks.push({ headingPath: [], text: text.slice(start, start + maxChars) });
  }
  return chunks;
}
`,
          solution: String.raw`function chunkMarkdown(text, { maxChars, overlap }) {
  const sections = [];
  const levels = [];
  let current = { headingPath: [], lines: [] };
  for (const line of text.split('\n')) {
    const match = /^(#{1,6})\s+(.+)$/.exec(line);
    if (!match) {
      current.lines.push(line);
      continue;
    }
    sections.push(current);
    const level = match[1].length;
    levels.length = level;
    levels[level - 1] = match[2].trim();
    current = { headingPath: levels.filter((title) => title !== undefined), lines: [] };
  }
  sections.push(current);

  const chunks = [];
  for (const section of sections) {
    const body = section.lines.join('\n').trim();
    if (!body) continue;
    let start = 0;
    while (true) {
      chunks.push({ headingPath: [...section.headingPath], text: body.slice(start, start + maxChars) });
      if (start + maxChars >= body.length) break;
      start += maxChars - overlap;
    }
  }
  return chunks;
}
`,
          tests: String.raw`const doc = [
  'Intro text.',
  '# Guide',
  'Guide body.',
  '## Install',
  'Run the installer.',
  '## Configure',
  'Edit the config.',
  '### Advanced',
  'Tune the cache.',
  '# Reference',
  '',
  '# API',
  'List endpoints.',
].join('\n');

test('builds heading paths and resets deeper levels', () => {
  const chunks = chunkMarkdown(doc, { maxChars: 100, overlap: 0 });
  expect(chunks.map((chunk) => chunk.headingPath)).toEqual([
    [],
    ['Guide'],
    ['Guide', 'Install'],
    ['Guide', 'Configure'],
    ['Guide', 'Configure', 'Advanced'],
    ['API'],
  ]);
});

test('keeps each section text separate and trimmed', () => {
  const chunks = chunkMarkdown(doc, { maxChars: 100, overlap: 0 });
  expect(chunks.map((chunk) => chunk.text)).toEqual([
    'Intro text.',
    'Guide body.',
    'Run the installer.',
    'Edit the config.',
    'Tune the cache.',
    'List endpoints.',
  ]);
});

test('skipped heading levels do not leave holes in the path', () => {
  const chunks = chunkMarkdown('# A\n### D\nDeep.', { maxChars: 50, overlap: 0 });
  expect(chunks).toEqual([{ headingPath: ['A', 'D'], text: 'Deep.' }]);
});

test('splits a long section with overlap', () => {
  const chunks = chunkMarkdown('# Long\nabcdefghij', { maxChars: 4, overlap: 1 });
  expect(chunks.map((chunk) => chunk.text)).toEqual(['abcd', 'defg', 'ghij']);
  expect(chunks.every((chunk) => chunk.headingPath.join('/') === 'Long')).toBe(true);
});

test('stops when the last piece reaches the end', () => {
  const chunks = chunkMarkdown('# S\nabcdefgh', { maxChars: 5, overlap: 2 });
  expect(chunks.map((chunk) => chunk.text)).toEqual(['abcde', 'defgh']);
});

test('pieces of one section never take text from the next one', () => {
  const chunks = chunkMarkdown('# One\naaaaaa\n# Two\nbb', { maxChars: 4, overlap: 0 });
  expect(chunks).toEqual([
    { headingPath: ['One'], text: 'aaaa' },
    { headingPath: ['One'], text: 'aa' },
    { headingPath: ['Two'], text: 'bb' },
  ]);
});

test('paths are independent copies', () => {
  const chunks = chunkMarkdown('# S\nabcdefgh', { maxChars: 5, overlap: 0 });
  chunks[0].headingPath.push('mutated');
  expect(chunks[1].headingPath).toEqual(['S']);
});
`,
          hints: [
            {
              ru: 'Сначала разбейте текст на разделы со своими путями заголовков, затем режьте каждое тело отдельно.',
              en: 'First split the text into sections with their heading paths, then cut each body separately.',
            },
            {
              ru: 'Путь удобно держать как массив по уровням: `levels.length = level` сбрасывает более глубокие уровни, а `filter` убирает пропущенные.',
              en: 'Keep the path as an array indexed by level: `levels.length = level` resets deeper levels, and `filter` drops skipped ones.',
            },
          ],
        },
      ],
    },
    {
      id: 'hybrid-search',
      title: { ru: 'Гибридный поиск, reranking и переписывание запроса', en: 'Hybrid search, reranking and query rewriting' },
      summary: {
        ru: 'BM25 и плотный поиск, слияние через RRF, cross-encoder reranking, переписывание и расширение запроса, HyDE.',
        en: 'BM25 and dense search, fusion with RRF, cross-encoder reranking, query rewriting and expansion, HyDE.',
      },
      sources: [bm25, elasticRrf, contextualRetrieval],
      quiz: [
        {
          id: 'exact-identifier',
          kind: 'single',
          prompt: {
            ru: 'Запрос «пункт 14.3(b) договора MSA-2291». Плотный поиск возвращает похожие по смыслу пункты других договоров, но не нужный. Что добавить?',
            en: 'The query is "clause 14.3(b) of contract MSA-2291". Dense search returns semantically similar clauses of other contracts, but not the right one. What do you add?',
          },
          options: [
            { id: 'a', text: { ru: 'Более крупную модель эмбеддингов', en: 'A larger embedding model' } },
            { id: 'b', text: 'HyDE' },
            { id: 'c', text: { ru: 'Повышение порога косинусного сходства', en: 'A higher cosine similarity threshold' } },
            { id: 'd', text: { ru: 'Лексический поиск BM25 и слияние его выдачи с плотной', en: 'Lexical BM25 search and fusion of its results with dense results' } },
          ],
          correct: ['d'],
          explanation: {
            ru: 'Идентификаторы вроде `MSA-2291` и `14.3(b)` — сильная сторона BM25: он ищет буквальные совпадения и награждает редкие слова. Плотные модели плохо различают такие строки; HyDE и порог сходства этого не меняют.',
            en: 'Identifiers like `MSA-2291` and `14.3(b)` are a strength of BM25: it matches literally and rewards rare terms. Dense models separate such strings poorly; HyDE and a similarity threshold do not change that.',
          },
          difficulty: 1,
        },
        {
          id: 'score-scales',
          kind: 'single',
          prompt: {
            ru: 'Команда складывает оценку BM25 (от 0 до ~25) и косинусное сходство (от 0 до 1) и сортирует по сумме. Что произойдёт?',
            en: 'A team adds the BM25 score (0 to ~25) and the cosine similarity (0 to 1) and sorts by the sum. What happens?',
          },
          options: [
            { id: 'a', text: { ru: 'Получится сбалансированный гибридный поиск', en: 'A balanced hybrid search' } },
            { id: 'b', text: { ru: 'Порядок фактически определит BM25; нужно слияние по рангам (RRF) или нормировка оценок', en: 'BM25 effectively decides the order; use rank fusion (RRF) or score normalisation' } },
            { id: 'c', text: { ru: 'Порядок фактически определит плотный поиск', en: 'Dense search effectively decides the order' } },
            { id: 'd', text: { ru: 'Сумма всегда равна нулю для нерелевантных документов', en: 'The sum is always zero for irrelevant documents' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'У BM25 шкала в десятки раз шире, поэтому разница в сходстве теряется на фоне разницы в BM25. RRF использует только позиции и не требует калибровки; взвешенная сумма возможна после нормировки и подбора весов на размеченных данных.',
            en: 'BM25 has a scale tens of times wider, so differences in similarity are lost against differences in BM25. RRF uses only positions and needs no calibration; a weighted sum works after normalisation and tuning the weights on labelled data.',
          },
          difficulty: 2,
        },
        {
          id: 'rrf-winner',
          kind: 'single',
          prompt: {
            ru: 'Две выдачи: A = `[x, y, z]`, B = `[y, w, x]`. Какой документ будет первым после RRF с `k = 60` (ранги с 1)?',
            en: 'Two rankings: A = `[x, y, z]`, B = `[y, w, x]`. Which document is first after RRF with `k = 60` (ranks start at 1)?',
          },
          options: [
            { id: 'a', text: '`x`' },
            { id: 'b', text: '`y`' },
            { id: 'c', text: '`z`' },
            { id: 'd', text: '`w`' },
          ],
          correct: ['b'],
          explanation: {
            ru: '`y`: 1/62 + 1/61 ≈ 0.0325; `x`: 1/61 + 1/63 ≈ 0.0323. Оба есть в обеих выдачах, но у `y` лучше худшая позиция (2 против 3). `w` и `z` встречаются только по разу.',
            en: '`y`: 1/62 + 1/61 ≈ 0.0325; `x`: 1/61 + 1/63 ≈ 0.0323. Both are in both lists, but `y` has the better worse position (2 vs 3). `w` and `z` appear only once each.',
          },
          difficulty: 2,
        },
        {
          id: 'rerank-placement',
          kind: 'single',
          prompt: {
            ru: 'Cross-encoder тратит ~20 мс на пару «запрос — документ», в корпусе 2 млн чанков, бюджет задержки поиска — 3 секунды. Как его использовать?',
            en: 'A cross-encoder takes ~20 ms per query–document pair, the corpus has 2 million chunks, and the retrieval latency budget is 3 seconds. How do you use it?',
          },
          options: [
            { id: 'a', text: { ru: 'Прогнать его по всему корпусу на каждый запрос', en: 'Run it over the whole corpus for each query' } },
            { id: 'b', text: { ru: 'Заменить им модель эмбеддингов в индексе', en: 'Replace the embedding model in the index with it' } },
            { id: 'c', text: { ru: 'Переранжировать ~100 кандидатов гибридного поиска (батчами) и отдать модели верхние 10–20', en: 'Rerank ~100 hybrid-search candidates (in batches) and pass the top 10–20 to the model' } },
            { id: 'd', text: { ru: 'Применять его только к запросам без результатов BM25', en: 'Apply it only to queries with no BM25 results' } },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Cross-encoder читает запрос и документ вместе, поэтому его нельзя посчитать заранее: на весь корпус ушли бы часы. Он работает на втором этапе над небольшим пулом кандидатов. Заменить им bi-encoder в индексе невозможно — у него нет отдельного вектора документа.',
            en: 'A cross-encoder reads the query and document together, so it cannot be precomputed: the whole corpus would take hours. It runs as a second stage over a small candidate pool. It cannot replace the bi-encoder in the index because it produces no separate document vector.',
          },
          difficulty: 2,
        },
        {
          id: 'bm25-params',
          kind: 'multiple',
          prompt: { ru: 'Какие утверждения о BM25 верны?', en: 'Which statements about BM25 are true?' },
          options: [
            { id: 'a', text: { ru: '`k1` управляет насыщением вклада частоты слова', en: '`k1` controls the saturation of term frequency' } },
            { id: 'b', text: { ru: 'При `b = 0` длина документа не учитывается', en: 'With `b = 0` document length is ignored' } },
            { id: 'c', text: { ru: 'Слово, которое есть в каждом документе, получает высокий IDF', en: 'A term that occurs in every document gets a high IDF' } },
            { id: 'd', text: { ru: 'Чем больше `k1`, тем сильнее учитываются повторные вхождения слова', en: 'The larger `k1`, the more repeated occurrences of a term count' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'С ростом `k1` насыщение наступает позже, и повторы весят больше; `b = 0` убирает множитель `|d| / avgdl`. IDF, наоборот, низкий у частых слов: слово из каждого документа ничего не различает.',
            en: 'As `k1` grows, saturation comes later and repeats weigh more; `b = 0` removes the `|d| / avgdl` factor. IDF is low for common terms: a term in every document distinguishes nothing.',
          },
          difficulty: 2,
        },
        {
          id: 'hyde-risk',
          kind: 'single',
          prompt: {
            ru: 'В узкой медицинской области включили HyDE. На части запросов поиск стал хуже: находятся документы о соседних болезнях. Наиболее вероятная причина и решение?',
            en: 'HyDE was enabled in a narrow medical domain. Retrieval got worse on some queries: documents about neighbouring diseases come back. Most likely cause and fix?',
          },
          options: [
            { id: 'a', text: { ru: 'Гипотетический ответ модели неверен и уводит эмбеддинг; искать также по исходному запросу и сливать выдачи', en: 'The hypothetical answer of the model is wrong and pulls the embedding away; also search with the original query and fuse the results' } },
            { id: 'b', text: { ru: 'HyDE несовместим с косинусным сходством', en: 'HyDE is incompatible with cosine similarity' } },
            { id: 'c', text: { ru: 'Нужно уменьшить перекрытие чанков', en: 'Chunk overlap must be reduced' } },
            { id: 'd', text: { ru: 'HyDE работает только с BM25', en: 'HyDE works only with BM25' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'HyDE строит эмбеддинг по ответу, который придумала модель. Там, где модель плохо знает предметную область, ответ ошибочен, и вектор смещается к неверной теме. Исходный запрос в паре со слиянием выдач страхует от такого смещения.',
            en: 'HyDE embeds an answer the model made up. Where the model knows the domain poorly, the answer is wrong and the vector shifts to the wrong topic. The original query plus result fusion guards against that drift.',
          },
          difficulty: 3,
        },
      ],
      tasks: [
        {
          id: 'bm25-rrf',
          title: { ru: 'BM25 и reciprocal rank fusion', en: 'BM25 and reciprocal rank fusion' },
          description: {
            ru: 'Напишите две функции.\n\n**`bm25Scores(query, docs, { k1 = 1.2, b = 0.75 } = {})`**, где `docs = [{ id, text }]`. Токенизация: `text.toLowerCase().split(/[^a-z0-9]+/)` без пустых строк. Слова запроса берутся без повторов. `N` — число документов, `avgdl` — средняя длина в токенах, `df` — число документов со словом, `tf` — число вхождений слова в документ.\n\n`score = Σ IDF · tf · (k1 + 1) / (tf + k1 · (1 − b + b · len / avgdl))`, `IDF = ln(1 + (N − df + 0.5) / (df + 0.5))`.\n\nВернуть `[{ id, score }]` только для документов с `score > 0`, по убыванию оценки; при равенстве — в исходном порядке документов.\n\n**`rrf(rankings, k = 60)`**, где `rankings` — массив списков id. Оценка документа — сумма `1 / (k + rank)` по спискам, ранг с 1; повтор id внутри одного списка учитывается только в первой позиции и позицию не занимает. Вернуть `[{ id, score }]` по убыванию оценки; при равенстве — по id в лексикографическом порядке.',
            en: 'Write two functions.\n\n**`bm25Scores(query, docs, { k1 = 1.2, b = 0.75 } = {})`**, where `docs = [{ id, text }]`. Tokenisation: `text.toLowerCase().split(/[^a-z0-9]+/)` without empty strings. Query terms are taken without repeats. `N` is the number of documents, `avgdl` the average length in tokens, `df` the number of documents containing the term, `tf` the number of occurrences of the term in the document.\n\n`score = Σ IDF · tf · (k1 + 1) / (tf + k1 · (1 − b + b · len / avgdl))`, `IDF = ln(1 + (N − df + 0.5) / (df + 0.5))`.\n\nReturn `[{ id, score }]` only for documents with `score > 0`, by descending score; ties keep the original document order.\n\n**`rrf(rankings, k = 60)`**, where `rankings` is an array of id lists. The score of a document is the sum of `1 / (k + rank)` over the lists, ranks start at 1; a repeated id within one list counts only at its first position and takes no position. Return `[{ id, score }]` by descending score; ties by id in lexicographic order.',
          },
          difficulty: 3,
          language: 'javascript',
          starter: String.raw`function bm25Scores(query, docs) {
  const terms = query.toLowerCase().split(' ');
  return docs
    .map((doc) => {
      const words = doc.text.toLowerCase().split(' ');
      const score = terms.reduce((sum, term) => sum + words.filter((word) => word === term).length, 0);
      return { id: doc.id, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);
}

function rrf(rankings, k = 60) {
  const scores = {};
  for (const ranking of rankings) {
    ranking.forEach((id, index) => {
      scores[id] = (scores[id] || 0) + 1 / (index + 1);
    });
  }
  return Object.entries(scores)
    .map(([id, score]) => ({ id, score }))
    .sort((a, b) => b.score - a.score);
}
`,
          solution: String.raw`function tokenize(text) {
  return text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
}

function bm25Scores(query, docs, { k1 = 1.2, b = 0.75 } = {}) {
  const tokenized = docs.map((doc) => tokenize(doc.text));
  const N = docs.length;
  const avgdl = tokenized.reduce((sum, tokens) => sum + tokens.length, 0) / N;
  const terms = [...new Set(tokenize(query))];
  const df = new Map(terms.map((term) => [term, tokenized.filter((tokens) => tokens.includes(term)).length]));

  const results = [];
  docs.forEach((doc, index) => {
    const tokens = tokenized[index];
    let score = 0;
    for (const term of terms) {
      const tf = tokens.filter((token) => token === term).length;
      if (tf === 0) continue;
      const idf = Math.log(1 + (N - df.get(term) + 0.5) / (df.get(term) + 0.5));
      score += (idf * tf * (k1 + 1)) / (tf + k1 * (1 - b + (b * tokens.length) / avgdl));
    }
    if (score > 0) results.push({ id: doc.id, score });
  });
  return results.sort((a, b) => b.score - a.score);
}

function rrf(rankings, k = 60) {
  const scores = new Map();
  for (const ranking of rankings) {
    const seen = new Set();
    let rank = 0;
    for (const id of ranking) {
      if (seen.has(id)) continue;
      seen.add(id);
      rank += 1;
      scores.set(id, (scores.get(id) || 0) + 1 / (k + rank));
    }
  }
  return [...scores]
    .map(([id, score]) => ({ id, score }))
    .sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}
`,
          tests: String.raw`const docs = [
  { id: 'd1', text: 'The cat sat.' },
  { id: 'd2', text: 'The dog sat on the mat' },
  { id: 'd3', text: 'Cats and dogs' },
];

test('BM25 matches the formula for one term', () => {
  const result = bm25Scores('cat', docs);
  expect(result).toHaveLength(1);
  expect(result[0].id).toBe('d1');
  expect(result[0].score).toBeCloseTo(1.092569, 5);
});

test('BM25 tokenises on non-alphanumerics, lowercases and normalises length', () => {
  const result = bm25Scores('The SAT!', docs);
  expect(result.map((item) => item.id)).toEqual(['d1', 'd2']);
  expect(result[0].score).toBeCloseTo(1.047097, 5);
  expect(result[1].score).toBeCloseTo(0.956771, 5);
});

test('BM25 honours k1 and b', () => {
  const result = bm25Scores('cat sat', docs, { k1: 2, b: 0 });
  expect(result[0].score).toBeCloseTo(1.450833, 5);
  expect(result[1].score).toBeCloseTo(0.470004, 5);
});

test('repeated query terms count once', () => {
  expect(bm25Scores('cat cat cat', docs)[0].score).toBeCloseTo(bm25Scores('cat', docs)[0].score, 10);
});

test('term frequency saturates', () => {
  const corpus = [
    { id: 'once', text: 'apple pie' },
    { id: 'many', text: 'apple apple apple apple apple apple apple apple apple apple' },
    { id: 'none', text: 'banana bread' },
  ];
  const result = bm25Scores('apple', corpus, { b: 0 });
  const once = result.find((item) => item.id === 'once').score;
  const many = result.find((item) => item.id === 'many').score;
  expect(many).toBeGreaterThan(once);
  expect(many).toBeLessThan(once * 3);
});

test('rare terms weigh more than common ones', () => {
  const corpus = [
    { id: 'a', text: 'common rare' },
    { id: 'b', text: 'common word' },
    { id: 'c', text: 'common term' },
  ];
  const result = bm25Scores('common rare', corpus);
  expect(result.map((item) => item.id)).toEqual(['a', 'b', 'c']);
  expect(result[0].score).toBeGreaterThan(result[1].score * 2);
});

test('RRF sums 1 / (k + rank)', () => {
  const result = rrf([['x', 'y', 'z'], ['y', 'w', 'x']]);
  expect(result.map((item) => item.id)).toEqual(['y', 'x', 'w', 'z']);
  expect(result[0].score).toBeCloseTo(1 / 61 + 1 / 62, 10);
  expect(result[3].score).toBeCloseTo(1 / 63, 10);
});

test('RRF breaks ties by id and uses the given k', () => {
  const result = rrf([['b', 'a'], ['a', 'b']], 0);
  expect(result).toEqual([
    { id: 'a', score: 1.5 },
    { id: 'b', score: 1.5 },
  ]);
});

test('RRF counts a repeated id once per list', () => {
  const result = rrf([['a', 'a', 'b']], 0);
  expect(result).toEqual([
    { id: 'a', score: 1 },
    { id: 'b', score: 0.5 },
  ]);
});
`,
          hints: [
            {
              ru: 'Посчитайте `df` для каждого слова запроса один раз, до цикла по документам.',
              en: 'Compute `df` for each query term once, before the loop over documents.',
            },
            {
              ru: 'В RRF ранг — позиция среди ещё не встречавшихся в этом списке id, а не индекс в массиве.',
              en: 'In RRF the rank is the position among ids not yet seen in that list, not the array index.',
            },
          ],
        },
      ],
    },
    {
      id: 'retrieval-evaluation',
      title: { ru: 'Оценка поиска и генерации', en: 'Evaluating retrieval and generation' },
      summary: {
        ru: 'recall@k, precision@k, MRR и nDCG отдельно от faithfulness и релевантности ответа; как отличить провал поиска от галлюцинации.',
        en: 'recall@k, precision@k, MRR and nDCG separate from faithfulness and answer relevance; telling a retrieval failure from a hallucination.',
      },
      sources: [contextualRetrieval, citations],
      quiz: [
        {
          id: 'which-half-failed',
          kind: 'single',
          prompt: {
            ru: 'Ответ неверен. В трассе видно: нужный фрагмент найден и стоит третьим в контексте, но ответ ему противоречит. Что сломалось?',
            en: 'The answer is wrong. The trace shows the right passage was retrieved and sits third in the context, but the answer contradicts it. What failed?',
          },
          options: [
            { id: 'a', text: { ru: 'Поиск: нужно увеличить k', en: 'Retrieval: k must be increased' } },
            { id: 'b', text: { ru: 'Нарезка: фрагмент слишком мелкий', en: 'Chunking: the passage is too small' } },
            { id: 'c', text: { ru: 'Генерация: модель не использовала переданный фрагмент', en: 'Generation: the model did not use the provided passage' } },
            { id: 'd', text: { ru: 'Пробел в покрытии корпуса', en: 'A coverage gap in the corpus' } },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Доказательство было в контексте, значит поиск свою часть сделал. Чинить нужно генерацию: промпт, порядок контекста, количество шума, модель. Увеличение k добавит шума и может сделать хуже.',
            en: 'The evidence was in the context, so retrieval did its part. Fix generation: the prompt, context order, amount of noise, the model. Raising k adds noise and can make it worse.',
          },
          difficulty: 1,
        },
        {
          id: 'recall-compute',
          kind: 'single',
          prompt: {
            ru: 'Релевантные документы: `{a, b, c, d}`. Выдача top-5: `[a, x, c, y, z]`. Чему равен recall@5?',
            en: 'Relevant documents: `{a, b, c, d}`. Top-5 results: `[a, x, c, y, z]`. What is recall@5?',
          },
          options: [
            { id: 'a', text: '0.25' },
            { id: 'b', text: '0.4' },
            { id: 'c', text: '0.5' },
            { id: 'd', text: '0.6' },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Найдены 2 из 4 релевантных: 2 / 4 = 0.5. Ответ 0.4 — это precision@5 (2 из 5 позиций), его легко перепутать.',
            en: '2 of 4 relevant documents were found: 2 / 4 = 0.5. The 0.4 answer is precision@5 (2 of 5 positions), which is easy to confuse with it.',
          },
          difficulty: 1,
        },
        {
          id: 'mrr-compute',
          kind: 'single',
          prompt: {
            ru: 'Три запроса. Первый релевантный результат: у первого запроса на позиции 1, у второго — на позиции 4, у третьего релевантных в выдаче нет. Чему равен MRR?',
            en: 'Three queries. The first relevant result is at position 1 for the first query, at position 4 for the second, and the third has no relevant result in its list. What is the MRR?',
          },
          options: [
            { id: 'a', text: '0.333' },
            { id: 'b', text: '0.417' },
            { id: 'c', text: '0.625' },
            { id: 'd', text: '0.75' },
          ],
          correct: ['b'],
          explanation: {
            ru: '(1 + 1/4 + 0) / 3 ≈ 0.417. Запрос, где релевантный результат есть в корпусе, но не найден, даёт 0 и остаётся в среднем; 0.625 получится, если его ошибочно выбросить.',
            en: '(1 + 1/4 + 0) / 3 ≈ 0.417. A query whose relevant result exists but was not found contributes 0 and stays in the average; 0.625 comes from wrongly dropping it.',
          },
          difficulty: 2,
        },
        {
          id: 'no-user-data',
          kind: 'multiple',
          prompt: {
            ru: 'Продукт ещё не запущен, пользовательских вопросов нет. Как собрать размеченный набор для оценки поиска?',
            en: 'The product is not launched yet and there are no user questions. How do you build a labelled set for retrieval evaluation?',
          },
          options: [
            { id: 'a', text: { ru: 'LLM генерирует вопросы по выбранным фрагментам; исходный фрагмент релевантен по построению', en: 'An LLM generates questions from sampled passages; the source passage is relevant by construction' } },
            { id: 'b', text: { ru: 'Эксперты пишут вопросы и указывают фрагменты, где лежит ответ', en: 'Experts write questions and point to the passages that hold the answer' } },
            { id: 'c', text: { ru: 'Считать релевантным всё, что текущий ретривер вернул в top-5', en: 'Treat everything the current retriever returns in the top-5 as relevant' } },
            { id: 'd', text: { ru: 'Брать итоговый ответ модели как эталон релевантности', en: 'Use the final answer of the model as the relevance ground truth' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Сгенерированные и экспертные вопросы дают независимую от системы разметку. Разметка по выдаче текущего ретривера заранее подгоняет оценку под него и никогда не покажет его промахи; ответ модели не говорит, какие фрагменты релевантны.',
            en: 'Generated and expert questions give labels independent of the system. Labelling from the output of the current retriever bakes it into the evaluation and never reveals its misses; the answer of the model says nothing about which passages are relevant.',
          },
          difficulty: 2,
        },
        {
          id: 'main-metric',
          kind: 'single',
          prompt: {
            ru: 'Генератор получает верхние 8 чанков. Какую метрику поиска стоит сделать главной для сравнения конфигураций?',
            en: 'The generator receives the top 8 chunks. Which retrieval metric should be the main one for comparing configurations?',
          },
          options: [
            { id: 'a', text: 'recall@100' },
            { id: 'b', text: 'recall@8' },
            { id: 'c', text: 'precision@1' },
            { id: 'd', text: 'BLEU' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Модель видит только 8 чанков, поэтому важно, попали ли доказательства именно в них. recall@100 завышает картину — 92 из этих позиций модель не увидит; BLEU — метрика текста, а не поиска.',
            en: 'The model sees only 8 chunks, so what matters is whether the evidence made it into them. recall@100 flatters the system, since the model never sees 92 of those positions; BLEU is a text metric, not a retrieval one.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'retrieval-metrics',
          title: { ru: 'recall@k, precision@k и MRR', en: 'recall@k, precision@k and MRR' },
          description: {
            ru: 'Напишите три функции. `ranked` — массив id в порядке выдачи, `relevant` — массив релевантных id.\n\n- Повторы в `relevant` игнорируются. Повтор id в `ranked` после первого вхождения выбрасывается и **не занимает позицию** (сначала уберите повторы, потом берите top-k и считайте позиции).\n- `recallAtK(ranked, relevant, k)` — доля релевантных id в первых `k` позициях; `null`, если `relevant` пуст.\n- `precisionAtK(ranked, relevant, k)` — число релевантных в первых `k` позициях, делённое на `k` (даже если выдача короче `k`).\n- `mrr(runs)`, где `runs = [{ ranked, relevant }]`: среднее `1 / позиция первого релевантного` (позиции с 1; 0, если релевантного в выдаче нет). Прогоны с пустым `relevant` в среднее не входят; если таких прогонов не осталось, вернуть `null`.',
            en: 'Write three functions. `ranked` is an array of ids in result order, `relevant` an array of relevant ids.\n\n- Repeats in `relevant` are ignored. A repeated id in `ranked` after its first occurrence is dropped and **does not take a position** (remove repeats first, then take the top-k and count positions).\n- `recallAtK(ranked, relevant, k)` is the share of relevant ids in the first `k` positions; `null` when `relevant` is empty.\n- `precisionAtK(ranked, relevant, k)` is the number of relevant ids in the first `k` positions divided by `k` (even if the list is shorter than `k`).\n- `mrr(runs)`, where `runs = [{ ranked, relevant }]`: the mean of `1 / position of the first relevant id` (positions from 1; 0 when no relevant id is in the list). Runs with an empty `relevant` are left out of the mean; if no runs remain, return `null`.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: String.raw`function recallAtK(ranked, relevant, k) {
  const hits = ranked.slice(0, k).filter((id) => relevant.includes(id)).length;
  return hits / relevant.length;
}

function precisionAtK(ranked, relevant, k) {
  const top = ranked.slice(0, k);
  return top.filter((id) => relevant.includes(id)).length / top.length;
}

function mrr(runs) {
  let total = 0;
  for (const { ranked, relevant } of runs) {
    const index = ranked.findIndex((id) => relevant.includes(id));
    total += index === -1 ? 0 : 1 / (index + 1);
  }
  return total / runs.length;
}
`,
          solution: String.raw`function topK(ranked, k) {
  return [...new Set(ranked)].slice(0, k);
}

function recallAtK(ranked, relevant, k) {
  const relevantSet = new Set(relevant);
  if (relevantSet.size === 0) return null;
  const hits = topK(ranked, k).filter((id) => relevantSet.has(id)).length;
  return hits / relevantSet.size;
}

function precisionAtK(ranked, relevant, k) {
  const relevantSet = new Set(relevant);
  return topK(ranked, k).filter((id) => relevantSet.has(id)).length / k;
}

function mrr(runs) {
  const reciprocal = runs
    .filter((run) => new Set(run.relevant).size > 0)
    .map(({ ranked, relevant }) => {
      const relevantSet = new Set(relevant);
      const index = [...new Set(ranked)].findIndex((id) => relevantSet.has(id));
      return index === -1 ? 0 : 1 / (index + 1);
    });
  if (reciprocal.length === 0) return null;
  return reciprocal.reduce((sum, value) => sum + value, 0) / reciprocal.length;
}
`,
          tests: String.raw`test('recall@k counts relevant ids in the top k', () => {
  expect(recallAtK(['a', 'x', 'c', 'y', 'z'], ['a', 'b', 'c', 'd'], 5)).toBe(0.5);
  expect(recallAtK(['a', 'x', 'c'], ['a', 'b', 'c', 'd'], 1)).toBe(0.25);
});

test('recall@k is null without relevant ids', () => {
  expect(recallAtK(['a', 'b'], [], 2)).toBeNull();
});

test('duplicates do not inflate recall or take positions', () => {
  expect(recallAtK(['a', 'a', 'b'], ['a', 'b'], 2)).toBe(1);
  expect(recallAtK(['a', 'b'], ['a', 'a', 'c'], 2)).toBe(0.5);
});

test('precision@k divides by k', () => {
  expect(precisionAtK(['a', 'x', 'c', 'y', 'z'], ['a', 'b', 'c', 'd'], 5)).toBe(0.4);
  expect(precisionAtK(['a'], ['a'], 4)).toBe(0.25);
  expect(precisionAtK(['a', 'a', 'x'], ['a'], 2)).toBe(0.5);
});

test('MRR averages reciprocal ranks, counting misses as zero', () => {
  const value = mrr([
    { ranked: ['a', 'b'], relevant: ['a'] },
    { ranked: ['x', 'y', 'z', 'b'], relevant: ['b'] },
    { ranked: ['x', 'y'], relevant: ['q'] },
  ]);
  expect(value).toBeCloseTo((1 + 0.25 + 0) / 3, 10);
});

test('MRR skips runs without relevant ids and ignores duplicate positions', () => {
  const value = mrr([
    { ranked: ['x', 'x', 'b'], relevant: ['b'] },
    { ranked: ['a'], relevant: [] },
  ]);
  expect(value).toBe(0.5);
  expect(mrr([{ ranked: ['a'], relevant: [] }])).toBeNull();
});
`,
          hints: [
            {
              ru: '`[...new Set(ranked)]` убирает повторы и сохраняет порядок первых вхождений.',
              en: '`[...new Set(ranked)]` removes repeats and keeps the order of first occurrences.',
            },
          ],
        },
      ],
    },
    {
      id: 'agentic-and-graph-rag',
      title: { ru: 'Agentic RAG и Graph RAG', en: 'Agentic RAG and Graph RAG' },
      summary: {
        ru: 'Когда однопроходного RAG мало: поиск как инструмент агента, маршрутизация запросов и когда оправдан граф знаний.',
        en: 'When single-shot RAG is not enough: retrieval as an agent tool, query routing and when a knowledge graph is justified.',
      },
      sources: [buildingAgents, graphRag],
      quiz: [
        {
          id: 'multi-hop',
          kind: 'single',
          prompt: {
            ru: 'Вопрос: «Какие поставщики нашего крупнейшего по выручке клиента упоминаются в отчётах об инцидентах за 2024 год?» Однопроходный RAG отвечает неполно. Что подходит лучше?',
            en: 'The question: "Which suppliers of our largest customer by revenue are mentioned in the 2024 incident reports?" Single-shot RAG answers incompletely. What fits better?',
          },
          options: [
            { id: 'a', text: { ru: 'Увеличить k до 200 в одном поиске', en: 'Raise k to 200 in one search' } },
            { id: 'b', text: { ru: 'Agentic RAG: найти клиента, затем его поставщиков, затем искать отчёты по каждому', en: 'Agentic RAG: find the customer, then its suppliers, then search reports for each' } },
            { id: 'c', text: { ru: 'Заменить BM25 плотным поиском', en: 'Replace BM25 with dense search' } },
            { id: 'd', text: { ru: 'Сделать чанки крупнее', en: 'Make chunks larger' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Это многошаговый вопрос: следующий запрос зависит от результата предыдущего (сначала нужно узнать клиента). Один поиск, даже с огромным k, не знает имён поставщиков и тонет в шуме.',
            en: 'This is a multi-hop question: the next query depends on the previous result (the customer must be found first). One search, even with a huge k, does not know the supplier names and drowns in noise.',
          },
          difficulty: 1,
        },
        {
          id: 'router',
          kind: 'single',
          prompt: {
            ru: '95% запросов — простые справочные вопросы с требованием ответа за 2 секунды, 5% — сложные аналитические. Как устроить систему?',
            en: '95% of queries are simple lookups that must be answered within 2 seconds, 5% are complex analytical questions. How do you design the system?',
          },
          options: [
            { id: 'a', text: { ru: 'Всё через agentic RAG ради качества', en: 'Everything through agentic RAG for quality' } },
            { id: 'b', text: { ru: 'Всё через однопроходный RAG, сложные вопросы не поддерживать', en: 'Everything through single-shot RAG, do not support complex questions' } },
            { id: 'c', text: { ru: 'Дешёвый классификатор направляет простые вопросы в однопроходный RAG, а сложные — агенту с бюджетом', en: 'A cheap classifier routes simple questions to single-shot RAG and complex ones to an agent with a budget' } },
            { id: 'd', text: { ru: 'Пробовать агента, а при таймауте отвечать без контекста', en: 'Try the agent, and on timeout answer without context' } },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Маршрутизация даёт каждому классу запросов подходящий по цене и задержке путь. Агент для всех сломает требование в 2 секунды и умножит стоимость; ответ без контекста при таймауте — прямой путь к галлюцинациям.',
            en: 'Routing gives each class of query a path that fits its cost and latency. An agent for everything breaks the 2-second requirement and multiplies cost; answering without context on timeout is a direct path to hallucinations.',
          },
          difficulty: 2,
        },
        {
          id: 'agent-guards',
          kind: 'multiple',
          prompt: {
            ru: 'Какие ограничители нужны циклу agentic RAG?',
            en: 'Which guards does an agentic RAG loop need?',
          },
          options: [
            { id: 'a', text: { ru: 'Бюджет шагов и токенов', en: 'A step and token budget' } },
            { id: 'b', text: { ru: 'Обнаружение повторных одинаковых поисков', en: 'Detection of repeated identical searches' } },
            { id: 'c', text: { ru: 'Логирование каждого запроса и найденных id', en: 'Logging of every query and the retrieved ids' } },
            { id: 'd', text: { ru: 'Запрет на фильтры по метаданным', en: 'A ban on metadata filters' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Агентный поиск — обычный агентный цикл: без бюджета и детектора повторов он может искать бесконечно, а без логов провал не разобрать. Фильтры по метаданным, наоборот, полезны агенту: он сам выбирает юрисдикцию или период.',
            en: 'Agentic retrieval is an ordinary agent loop: without a budget and a repeat detector it can search forever, and without logs a failure cannot be traced. Metadata filters are useful to the agent: it chooses the jurisdiction or period itself.',
          },
          difficulty: 1,
        },
        {
          id: 'graph-justified',
          kind: 'single',
          prompt: {
            ru: 'Для какого набора вопросов Graph RAG оправдан скорее всего?',
            en: 'For which set of questions is Graph RAG most likely justified?',
          },
          options: [
            { id: 'a', text: { ru: '«Что значит термин X в глоссарии?», «Какой срок поставки в договоре Y?»', en: '"What does term X mean in the glossary?", "What is the delivery period in contract Y?"' } },
            { id: 'b', text: { ru: 'Новости, которые обновляются каждые несколько минут, и вопросы «что нового»', en: 'News that updates every few minutes and "what is new" questions' } },
            { id: 'c', text: { ru: '«Через какие компании X владеет Y?», «Какие основные темы во всех жалобах за год?»', en: '"Through which companies does X own Y?", "What are the main themes across all complaints this year?"' } },
            { id: 'd', text: { ru: 'Поиск по номеру документа', en: 'Lookup by document number' } },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Цепочки владения — вопросы о связях, темы по всему корпусу — глобальная агрегация; ни то ни другое не решается поиском одного фрагмента. Справочные вопросы и поиск по номеру решает гибридный поиск, а быстро меняющийся корпус делает поддержку графа дорогой.',
            en: 'Ownership chains are relationship questions, and themes across the corpus are global aggregation; neither is solved by retrieving one passage. Lookups and number search are solved by hybrid search, and a fast-changing corpus makes maintaining a graph expensive.',
          },
          difficulty: 2,
        },
        {
          id: 'graphrag-precompute',
          kind: 'single',
          prompt: {
            ru: 'Что GraphRAG (Edge и др., 2024) вычисляет заранее, при индексации?',
            en: 'What does GraphRAG (Edge et al., 2024) precompute at indexing time?',
          },
          options: [
            { id: 'a', text: { ru: 'Ответы на все возможные вопросы', en: 'Answers to every possible question' } },
            { id: 'b', text: { ru: 'Оценки cross-encoder для всех пар документов', en: 'Cross-encoder scores for every document pair' } },
            { id: 'c', text: { ru: 'Только BM25-индекс', en: 'Only a BM25 index' } },
            { id: 'd', text: { ru: 'Граф сущностей и связей и сводки сообществ тесно связанных сущностей', en: 'An entity and relationship graph and summaries of communities of closely related entities' } },
          ],
          correct: ['d'],
          explanation: {
            ru: 'LLM извлекает сущности и связи, сущности группируются в сообщества, и для каждого заранее пишется сводка. На глобальный вопрос отвечают частичными ответами по сводкам, которые затем объединяются. Ответы на все вопросы заранее не вычислить, а попарные оценки cross-encoder для корпуса неподъёмны.',
            en: 'An LLM extracts entities and relationships, entities are grouped into communities, and a summary is written for each in advance. A global question is answered with partial answers from the summaries, which are then combined. Answers to every question cannot be precomputed, and pairwise cross-encoder scores over a corpus are unaffordable.',
          },
          difficulty: 2,
        },
      ],
    },
    {
      id: 'rag-in-production',
      title: { ru: 'RAG в продакшене: юридический корпус', en: 'RAG in production: a legal corpus' },
      summary: {
        ru: 'Миллионы документов: метаданные и права доступа, редакции и даты, актуальность без полной переиндексации, проверяемые цитаты.',
        en: 'Millions of documents: metadata and access control, versions and dates, freshness without full reindexing, checkable citations.',
      },
      sources: [citations, contextualRetrieval],
      quiz: [
        {
          id: 'acl-post-filter',
          kind: 'single',
          prompt: {
            ru: 'Поиск возвращает top-50, затем код выбрасывает документы, недоступные пользователю. Юристы небольших дел часто получают «ничего не найдено», хотя их документы есть. Почему и что делать?',
            en: 'Search returns the top-50, then code drops documents the user may not see. Lawyers on small matters often get "nothing found" although their documents exist. Why, and what do you do?',
          },
          options: [
            { id: 'a', text: { ru: 'Top-50 заполняют чужие документы; применять фильтр ACL внутри поиска, до отбора top-k', en: 'The top-50 is filled with documents of other matters; apply the ACL filter inside the search, before the top-k is taken' } },
            { id: 'b', text: { ru: 'Поднять k до 5000 и оставить фильтр после поиска', en: 'Raise k to 5000 and keep the filter after the search' } },
            { id: 'c', text: { ru: 'Убрать ACL для поиска и проверять доступ только при открытии документа', en: 'Drop ACL for search and check access only when a document is opened' } },
            { id: 'd', text: { ru: 'Заменить модель эмбеддингов', en: 'Replace the embedding model' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'При пост-фильтрации нужные документы могут не попасть в top-50 вовсе, и после фильтра ничего не остаётся. Фильтр внутри поиска ищет только среди разрешённого. Большое k лишь маскирует проблему, а снятие ACL отправит закрытый текст в промпт.',
            en: 'With post-filtering the right documents may not make the top-50 at all, and nothing remains after the filter. A filter inside the search ranks only what is allowed. A huge k only hides the problem, and dropping ACL sends restricted text into the prompt.',
          },
          difficulty: 2,
        },
        {
          id: 'freshness',
          kind: 'single',
          prompt: {
            ru: 'Из 3 млн документов ежедневно меняется около 5000, часть отзывается. Как поддерживать индекс актуальным?',
            en: 'Out of 3 million documents about 5000 change daily, and some are revoked. How do you keep the index fresh?',
          },
          options: [
            { id: 'a', text: { ru: 'Полная переиндексация каждую ночь', en: 'A full reindex every night' } },
            { id: 'b', text: { ru: 'Только добавлять новые документы, изменения игнорировать', en: 'Only add new documents, ignore edits' } },
            { id: 'c', text: { ru: 'Стабильные id чанков и хеши содержимого: upsert изменённых чанков, удаление исчезнувших, tombstone для отозванных', en: 'Stable chunk ids and content hashes: upsert changed chunks, delete vanished ones, tombstone revoked documents' } },
            { id: 'd', text: { ru: 'Увеличить k, чтобы старые версии не мешали', en: 'Raise k so old versions do not get in the way' } },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Инкрементальное обновление трогает только изменившиеся чанки, а tombstone сразу убирает отозванное из выдачи. Ночная перестройка тратит ресурсы на 99,8% неизменных документов и оставляет отозванное видимым до утра; игнорирование правок даёт устаревшие ответы.',
            en: 'Incremental updates touch only changed chunks, and a tombstone removes revoked content from results immediately. A nightly rebuild spends resources on the 99.8% of unchanged documents and keeps revoked content visible until morning; ignoring edits gives stale answers.',
          },
          difficulty: 2,
        },
        {
          id: 'full-reindex',
          kind: 'single',
          prompt: { ru: 'Когда полной переиндексации корпуса не избежать?', en: 'When is a full reindex of the corpus unavoidable?' },
          options: [
            { id: 'a', text: { ru: 'Изменились права доступа к тысяче документов', en: 'Access rights changed for a thousand documents' } },
            { id: 'b', text: { ru: 'Сменилась модель эмбеддингов', en: 'The embedding model changed' } },
            { id: 'c', text: { ru: 'Добавились 10 000 новых документов', en: '10,000 new documents were added' } },
            { id: 'd', text: { ru: 'Изменился один раздел одного договора', en: 'One section of one contract changed' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Векторы разных моделей лежат в несравнимых пространствах, поэтому запрос новой моделью нельзя искать по старым векторам. Права доступа меняются в метаданных, а новые и изменённые документы обновляются инкрементально.',
            en: 'Vectors from different models live in incomparable spaces, so a query embedded by the new model cannot search old vectors. Access rights change in metadata, and new or edited documents are updated incrementally.',
          },
          difficulty: 1,
        },
        {
          id: 'citation-checks',
          kind: 'multiple',
          prompt: {
            ru: 'Какие проверки кодом ловят выдуманные ссылки в ответе?',
            en: 'Which code checks catch invented references in an answer?',
          },
          options: [
            { id: 'a', text: { ru: 'Каждый процитированный id есть среди фрагментов, реально переданных в промпт', en: 'Every cited id is among the passages actually provided in the prompt' } },
            { id: 'b', text: { ru: 'Спросить модель «ты уверен в ссылках?»', en: 'Ask the model "are you sure about the references?"' } },
            { id: 'c', text: { ru: 'Каждая цитата встречается в указанном фрагменте после нормализации пробелов', en: 'Every quote occurs in the cited passage after whitespace normalisation' } },
            { id: 'd', text: { ru: 'Проверить, что ссылки соответствуют формату `[doc-N]`', en: 'Check that references match the `[doc-N]` format' } },
          ],
          correct: ['a', 'c'],
          explanation: {
            ru: 'Сверка id с переданными фрагментами и поиск цитаты в тексте источника детерминированно ловят выдумки. Вопрос модели — не проверка, а ещё одна генерация; проверка формата пропустит правильно оформленную, но несуществующую ссылку.',
            en: 'Matching ids against the provided passages and finding the quote in the source text catch inventions deterministically. Asking the model is not a check but another generation; a format check passes a well-formed reference to a source that does not exist.',
          },
          difficulty: 1,
        },
        {
          id: 'api-citations-guarantee',
          kind: 'single',
          prompt: {
            ru: 'Вы включили `citations: { enabled: true }` для документов в Claude API. Что это гарантирует?',
            en: 'You enabled `citations: { enabled: true }` on documents in the Claude API. What does it guarantee?',
          },
          options: [
            { id: 'a', text: { ru: 'Что каждое утверждение ответа логически следует из процитированного текста', en: 'That every claim in the answer logically follows from the cited text' } },
            { id: 'b', text: { ru: 'Что `cited_text` указывает на существующее место в переданных документах', en: 'That `cited_text` points to a valid location in the provided documents' } },
            { id: 'c', text: { ru: 'Что `cited_text` оплачивается как выходные токены', en: 'That `cited_text` is billed as output tokens' } },
            { id: 'd', text: { ru: 'Что ответ не будет содержать текста без цитат', en: 'That the answer will contain no uncited text' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'API сам извлекает цитируемый текст, поэтому указатели на документы гарантированно корректны, а `cited_text` не считается в выходных токенах. Следует ли утверждение из цитаты — вопрос faithfulness, его нужно оценивать отдельно.',
            en: 'The API extracts the cited text itself, so pointers into the documents are guaranteed valid, and `cited_text` does not count toward output tokens. Whether a claim follows from the quote is a faithfulness question that must be evaluated separately.',
          },
          difficulty: 2,
        },
        {
          id: 'as-of-date',
          kind: 'single',
          prompt: {
            ru: 'Пользователь спрашивает: «Что говорила статья 450 на 1 марта 2022 года?» В корпусе несколько редакций статьи. Как это обеспечить?',
            en: 'A user asks: "What did Article 450 say on 1 March 2022?" The corpus holds several versions of the article. How do you support this?',
          },
          options: [
            { id: 'a', text: { ru: 'Хранить только последнюю редакцию', en: 'Keep only the latest version' } },
            { id: 'b', text: { ru: 'Попросить модель выбрать подходящую редакцию из всех найденных', en: 'Ask the model to pick the right version among everything retrieved' } },
            { id: 'c', text: { ru: 'Сортировать редакции по дате и брать верхнюю', en: 'Sort versions by date and take the top one' } },
            { id: 'd', text: { ru: 'Хранить редакции с датами действия и фильтровать `effectiveFrom ≤ дата < effectiveTo` внутри поиска', en: 'Store versions with validity dates and filter `effectiveFrom ≤ date < effectiveTo` inside the search' } },
          ],
          correct: ['d'],
          explanation: {
            ru: 'Дата действия — жёсткое условие, его проверяет фильтр, а не модель. Если отдать модели все редакции, она может смешать их; сортировка по дате вернёт самую новую, а не действовавшую на нужную дату.',
            en: 'The validity date is a hard condition checked by a filter, not by the model. Given all versions, the model may mix them; sorting by date returns the newest version, not the one in force on the date.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'verify-citations',
          title: { ru: 'Проверка цитат в ответе', en: 'Verifying citations in an answer' },
          description: {
            ru: 'Напишите `verifyCitations(answer, sources)`, где `sources` — объект `{ [id]: text }`.\n\n- Маркер ссылки — `[doc-<цифры>]`, например `[doc-3]`.\n- Цитата — текст в двойных кавычках `"…"`, за которым (через необязательные пробелы) идёт один или несколько маркеров: `"текст" [doc-1][doc-2]`. Кавычки без маркеров после них не проверяются.\n- Цитата подтверждена, если она встречается хотя бы в одном из её **известных** источников после нормализации: пробельные символы схлопываются в один пробел, края обрезаются; регистр учитывается.\n\nВернуть `{ valid, citedIds, unknownIds, unsupportedQuotes }`:\n- `citedIds` — все id из маркеров по всему ответу, без повторов, в порядке первого появления;\n- `unknownIds` — те из них, которых нет в `sources`;\n- `unsupportedQuotes` — `[{ quote, ids }]` для неподтверждённых цитат (`quote` — текст между кавычками как есть, `ids` — id её маркеров по порядку);\n- `valid` — `true`, только если оба списка пусты.',
            en: 'Write `verifyCitations(answer, sources)`, where `sources` is an object `{ [id]: text }`.\n\n- A citation marker is `[doc-<digits>]`, e.g. `[doc-3]`.\n- A quote is text in double quotes `"…"` followed (after optional whitespace) by one or more markers: `"text" [doc-1][doc-2]`. Quotes without markers after them are not checked.\n- A quote is supported if it occurs in at least one of its **known** sources after normalisation: whitespace runs collapse to one space and ends are trimmed; case matters.\n\nReturn `{ valid, citedIds, unknownIds, unsupportedQuotes }`:\n- `citedIds` — all ids from markers across the answer, without repeats, in order of first appearance;\n- `unknownIds` — those of them missing from `sources`;\n- `unsupportedQuotes` — `[{ quote, ids }]` for unsupported quotes (`quote` is the text between the quotes as is, `ids` its marker ids in order);\n- `valid` — `true` only when both lists are empty.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: String.raw`function verifyCitations(answer, sources) {
  const citedIds = [...answer.matchAll(/\[(doc-\d+)\]/g)].map((match) => match[1]);
  const unknownIds = citedIds.filter((id) => !(id in sources));
  return { valid: unknownIds.length === 0, citedIds, unknownIds, unsupportedQuotes: [] };
}
`,
          solution: String.raw`function normalize(text) {
  return text.replace(/\s+/g, ' ').trim();
}

function verifyCitations(answer, sources) {
  const markerIds = (text) => [...text.matchAll(/\[(doc-\d+)\]/g)].map((match) => match[1]);
  const isKnown = (id) => Object.prototype.hasOwnProperty.call(sources, id);
  const citedIds = [...new Set(markerIds(answer))];
  const unknownIds = citedIds.filter((id) => !isKnown(id));

  const unsupportedQuotes = [];
  for (const match of answer.matchAll(/"([^"]+)"\s*((?:\[doc-\d+\]\s*)+)/g)) {
    const quote = match[1];
    const ids = markerIds(match[2]);
    const needle = normalize(quote);
    const supported = ids.some((id) => isKnown(id) && normalize(sources[id]).includes(needle));
    if (!supported) unsupportedQuotes.push({ quote, ids });
  }

  return { valid: unknownIds.length === 0 && unsupportedQuotes.length === 0, citedIds, unknownIds, unsupportedQuotes };
}
`,
          tests: String.raw`const sources = {
  'doc-1': 'The lease may be terminated with\n  three months notice.',
  'doc-2': 'Rent is due on the first day of each month.',
};

test('accepts supported quotes and known ids', () => {
  const answer = 'Termination: "terminated with three months notice" [doc-1]. Rent: "due on the first day" [doc-2].';
  expect(verifyCitations(answer, sources)).toEqual({
    valid: true,
    citedIds: ['doc-1', 'doc-2'],
    unknownIds: [],
    unsupportedQuotes: [],
  });
});

test('reports unknown ids once, in order of appearance', () => {
  const answer = 'See [doc-7] and [doc-1], again [doc-7].';
  const result = verifyCitations(answer, sources);
  expect(result.citedIds).toEqual(['doc-7', 'doc-1']);
  expect(result.unknownIds).toEqual(['doc-7']);
  expect(result.valid).toBe(false);
});

test('reports a quote that is not in the cited source', () => {
  const answer = 'Notice is "six months notice" [doc-1].';
  const result = verifyCitations(answer, sources);
  expect(result.unsupportedQuotes).toEqual([{ quote: 'six months notice', ids: ['doc-1'] }]);
  expect(result.valid).toBe(false);
});

test('a quote from the wrong source is unsupported', () => {
  const answer = '"due on the first day" [doc-1]';
  expect(verifyCitations(answer, sources).unsupportedQuotes).toEqual([{ quote: 'due on the first day', ids: ['doc-1'] }]);
});

test('a quote is supported by any of its known sources', () => {
  const answer = '"due on the first day" [doc-1][doc-2]';
  expect(verifyCitations(answer, sources).valid).toBe(true);
});

test('a quote citing only unknown sources is unsupported', () => {
  const answer = '"three months notice" [doc-9]';
  const result = verifyCitations(answer, sources);
  expect(result.unknownIds).toEqual(['doc-9']);
  expect(result.unsupportedQuotes).toEqual([{ quote: 'three months notice', ids: ['doc-9'] }]);
});

test('normalises whitespace but keeps case', () => {
  expect(verifyCitations('"terminated  with three\nmonths" [doc-1]', sources).valid).toBe(true);
  expect(verifyCitations('"The Lease" [doc-1]', sources).valid).toBe(false);
});

test('quotes without markers are not checked', () => {
  expect(verifyCitations('He said "anything goes" and cited [doc-2].', sources).valid).toBe(true);
});
`,
          hints: [
            {
              ru: 'Одно регулярное выражение может захватить и цитату, и группу маркеров за ней: `/"([^"]+)"\\s*((?:\\[doc-\\d+\\]\\s*)+)/g`.',
              en: 'One regular expression can capture both the quote and the group of markers after it: `/"([^"]+)"\\s*((?:\\[doc-\\d+\\]\\s*)+)/g`.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'legal-pipeline-order',
      kind: 'single',
      prompt: {
        ru: 'В каком порядке выстроить этапы ответа в юридическом RAG?',
        en: 'In which order do you arrange the answer stages of a legal RAG system?',
      },
      options: [
        {
          id: 'a',
          text: {
            ru: 'Генерация → поиск по ответу → фильтр ACL → проверка цитат',
            en: 'Generate → search by the answer → ACL filter → citation check',
          },
        },
        {
          id: 'b',
          text: {
            ru: 'Переписать запрос → гибридный поиск ~150 кандидатов с фильтрами ACL и дат → RRF → reranking → top-20 модели → генерация с цитатами → проверка цитат',
            en: 'Rewrite the query → hybrid search of ~150 candidates with ACL and date filters → RRF → reranking → top-20 to the model → generation with citations → citation check',
          },
        },
        {
          id: 'c',
          text: {
            ru: 'Гибридный поиск top-20 → reranking → фильтр ACL → генерация',
            en: 'Hybrid search top-20 → reranking → ACL filter → generation',
          },
        },
        {
          id: 'd',
          text: {
            ru: 'Reranking всего корпуса → RRF → генерация без цитат',
            en: 'Rerank the whole corpus → RRF → generation without citations',
          },
        },
      ],
      correct: ['b'],
      explanation: {
        ru: 'Фильтры работают внутри поиска, слияние идёт до reranking, reranker видит широкий пул кандидатов, а цитаты проверяются кодом после генерации. В варианте c фильтр ACL стоит после отбора top-20 и съедает выдачу; в d reranking всего корпуса невозможен по цене.',
        en: 'Filters run inside the search, fusion comes before reranking, the reranker sees a wide candidate pool, and citations are checked by code after generation. Option c puts the ACL filter after the top-20 is taken and empties the results; option d reranks the whole corpus, which is unaffordable.',
      },
      difficulty: 2,
    },
    {
      id: 'diagnose-identifier-recall',
      kind: 'multiple',
      prompt: {
        ru: 'recall@20 высокий на вопросах-перефразированиях и низкий на вопросах вида «что сказано в ст. 450 п. 2». Поиск чисто плотный, при нарезке путь заголовков выбрасывается. Что вероятно поможет?',
        en: 'recall@20 is high on paraphrase questions and low on questions like "what does Art. 450(2) say". Search is purely dense, and chunking throws the heading path away. What is likely to help?',
      },
      options: [
        { id: 'a', text: { ru: 'Добавить BM25 и слияние через RRF', en: 'Add BM25 and fuse with RRF' } },
        { id: 'b', text: { ru: 'Повысить temperature генератора', en: 'Raise the generator temperature' } },
        { id: 'c', text: { ru: 'Сохранять путь заголовков с номером статьи в тексте чанка', en: 'Keep the heading path with the article number in the chunk text' } },
        { id: 'd', text: { ru: 'Перейти на Graph RAG', en: 'Switch to Graph RAG' } },
      ],
      correct: ['a', 'c'],
      explanation: {
        ru: 'Номер статьи не попадает в текст чанка, и плотный поиск плохо различает такие идентификаторы. Путь заголовков возвращает номер в индекс, а BM25 находит его буквально. Temperature касается генерации, а не recall; граф решает вопросы о связях, а не поиск по номеру.',
        en: 'The article number never reaches the chunk text, and dense search separates such identifiers poorly. The heading path puts the number back into the index, and BM25 matches it literally. Temperature affects generation, not recall; a graph solves relationship questions, not number lookup.',
      },
      difficulty: 2,
    },
    {
      id: 'prove-chunking-change',
      kind: 'single',
      prompt: {
        ru: 'Команда поменяла нарезку и утверждает, что ответы «стали лучше» по десятку ручных примеров. Как доказать улучшение?',
        en: 'A team changed the chunking and claims answers "got better" on a dozen hand-picked examples. How do you prove the improvement?',
      },
      options: [
        { id: 'a', text: { ru: 'Попросить модель сравнить старые и новые ответы на тех же примерах', en: 'Ask the model to compare old and new answers on the same examples' } },
        { id: 'b', text: { ru: 'Посмотреть, что среднее косинусное сходство в выдаче выросло', en: 'Check that the average cosine similarity in results went up' } },
        { id: 'c', text: { ru: 'Прогнать размеченный набор: recall@k при реальном k и faithfulness до и после, на отложенной части, которую не использовали при настройке', en: 'Run the labelled set: recall@k at the real k and faithfulness before and after, on a holdout part not used for tuning' } },
        { id: 'd', text: { ru: 'Выкатить и подождать жалоб', en: 'Ship it and wait for complaints' } },
      ],
      correct: ['c'],
      explanation: {
        ru: 'Нужны метрики поиска и генерации на одном и том же размеченном наборе, причём на части, по которой ничего не подбирали, — иначе это подгонка. Сходство в выдаче зависит от длины чанков и не говорит о релевантности; десяток ручных примеров — не выборка.',
        en: 'You need retrieval and generation metrics on the same labelled set, on a part nothing was tuned on, or it is overfitting. Similarity in results depends on chunk length and says nothing about relevance; a dozen hand-picked examples is not a sample.',
      },
      difficulty: 2,
    },
    {
      id: 'next-step-contracts',
      kind: 'single',
      prompt: {
        ru: 'Корпус — 2 млн договоров. Разбор провалов показывает: вопросы локальные («какой срок оплаты у поставщика X»), но найденные чанки двусмысленны — «Поставщик обязуется…» без названия договора и сторон. Какой следующий шаг разумнее всего?',
        en: 'The corpus is 2 million contracts. Failure analysis shows: questions are local ("what are the payment terms of supplier X"), but retrieved chunks are ambiguous — "The Supplier shall…" without the contract name or parties. What is the most sensible next step?',
      },
      options: [
        { id: 'a', text: { ru: 'Построить граф знаний по всем договорам', en: 'Build a knowledge graph over all contracts' } },
        { id: 'b', text: { ru: 'Добавлять к каждому чанку контекст (договор, стороны, раздел) для эмбеддинга и BM25 и проверить recall на размеченном наборе', en: 'Prepend context (contract, parties, section) to each chunk for embedding and BM25 and check recall on the labelled set' } },
        { id: 'c', text: { ru: 'Перевести всё на agentic RAG', en: 'Move everything to agentic RAG' } },
        { id: 'd', text: { ru: 'Уменьшить чанки до одного предложения', en: 'Shrink chunks to one sentence' } },
      ],
      correct: ['b'],
      explanation: {
        ru: 'Провалы вызваны потерей контекста в чанке, а не связями между сущностями или многошаговостью. Контекстный текст чанка (contextual retrieval) бьёт прямо в причину и дёшев благодаря prompt caching. Граф и агент добавляют стоимость, не устраняя двусмысленности; более мелкие чанки её усиливают.',
        en: 'The failures come from lost context in the chunk, not from entity relationships or multiple hops. Contextual chunk text (contextual retrieval) targets the cause directly and is cheap thanks to prompt caching. A graph or an agent add cost without removing the ambiguity; smaller chunks make it worse.',
      },
      difficulty: 3,
    },
  ],
};
