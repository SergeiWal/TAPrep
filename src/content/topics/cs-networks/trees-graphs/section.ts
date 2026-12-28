import type { SectionDef } from '../../../types';

export const treesGraphs: SectionDef = {
  id: 'trees-graphs',
  title: { ru: 'Деревья и графы', en: 'Trees and graphs' },
  summary: {
    ru: 'Деревья поиска и баланс, кучи, префиксные деревья, обходы графов, топологическая сортировка и Дейкстра.',
    en: 'Search trees and balance, heaps, tries, graph traversal, topological sort and Dijkstra.',
  },
  articles: [
    {
      id: 'binary-search-trees',
      title: { ru: 'Деревья поиска и сбалансированные деревья', en: 'Binary search trees and balanced trees' },
      summary: {
        ru: 'Инвариант BST, обходы, вырождение в список, AVL, красно-чёрные и B-деревья.',
        en: 'The BST invariant, traversals, degeneration into a list, AVL, red-black and B-trees.',
      },
      sources: [
        { title: 'Wikipedia — Binary search tree', url: 'https://en.wikipedia.org/wiki/Binary_search_tree' },
        { title: 'Wikipedia — B-tree', url: 'https://en.wikipedia.org/wiki/B-tree' },
        { title: 'PostgreSQL — B-Tree indexes', url: 'https://www.postgresql.org/docs/current/btree.html' },
      ],
      quiz: [
        {
          id: 'invariant',
          kind: 'single',
          prompt: {
            ru: 'Является ли дерево корректным BST?\n\n```\n      10\n     /  \\\n    5    15\n        /  \\\n       6    20\n```',
            en: 'Is this a valid BST?\n\n```\n      10\n     /  \\\n    5    15\n        /  \\\n       6    20\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Да: каждый ребёнок правильно расположен относительно родителя', en: 'Yes: every child is on the correct side of its parent' } },
            { id: 'b', text: { ru: 'Нет: 6 лежит в правом поддереве 10, но меньше 10', en: 'No: 6 is in the right subtree of 10 but smaller than 10' } },
            { id: 'c', text: { ru: 'Нет: дерево не сбалансировано', en: 'No: the tree is not balanced' } },
            { id: 'd', text: { ru: 'Нет: у 5 нет детей', en: 'No: 5 has no children' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Инвариант касается целых поддеревьев: все ключи справа от 10 должны быть больше 10. Проверка «ребёнок против родителя» (6 < 15) пропускает эту ошибку. Баланс к корректности BST отношения не имеет.',
            en: 'The invariant is about whole subtrees: every key right of 10 must be greater than 10. Checking only child against parent (6 < 15) misses this. Balance has nothing to do with BST validity.',
          },
          difficulty: 2,
        },
        {
          id: 'degenerate',
          kind: 'single',
          prompt: {
            ru: 'В пустое несбалансированное BST вставили ключи `1, 2, 3, …, n` по порядку. Сколько стоит поиск?',
            en: 'Keys `1, 2, 3, …, n` are inserted in order into an empty unbalanced BST. What does a lookup cost?',
          },
          options: [
            { id: 'a', text: '`O(1)`' },
            { id: 'b', text: '`O(log n)`' },
            { id: 'c', text: '`O(n)`' },
            { id: 'd', text: '`O(n log n)`' },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Каждый новый ключ больше всех предыдущих и уходит вправо — дерево вырождается в цепочку высоты `n`. `O(log n)` гарантируют только сбалансированные деревья.',
            en: 'Each new key is larger than all previous ones and goes right, so the tree degenerates into a chain of height `n`. Only balanced trees guarantee `O(log n)`.',
          },
          difficulty: 1,
        },
        {
          id: 'inorder',
          kind: 'single',
          prompt: {
            ru: 'Какой обход BST выдаёт ключи по возрастанию?',
            en: 'Which BST traversal yields the keys in ascending order?',
          },
          options: [
            { id: 'a', text: { ru: 'Прямой (pre-order)', en: 'Pre-order' } },
            { id: 'b', text: { ru: 'Симметричный (in-order)', en: 'In-order' } },
            { id: 'c', text: { ru: 'Обратный (post-order)', en: 'Post-order' } },
            { id: 'd', text: { ru: 'По уровням', en: 'Level-order' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'In-order посещает левое поддерево (меньшие ключи), затем узел, затем правое (большие) — это сортированный порядок. Остальные обходы его не дают.',
            en: 'In-order visits the left subtree (smaller keys), then the node, then the right subtree (larger keys), which is sorted order. The other traversals do not give it.',
          },
          difficulty: 1,
        },
        {
          id: 'btree-db',
          kind: 'single',
          prompt: {
            ru: 'Почему индексы баз данных обычно строят на B-деревьях, а не на двоичных деревьях?',
            en: 'Why are database indexes usually B-trees rather than binary trees?',
          },
          options: [
            { id: 'a', text: { ru: 'Узел B-дерева хранит много ключей и соответствует странице диска, поэтому дерево низкое и поиск читает мало страниц', en: 'A B-tree node holds many keys and matches a disk page, so the tree is shallow and a lookup reads few pages' } },
            { id: 'b', text: { ru: 'B-деревья дают поиск за O(1)', en: 'B-trees give O(1) lookups' } },
            { id: 'c', text: { ru: 'B-деревья не требуют балансировки', en: 'B-trees need no balancing' } },
            { id: 'd', text: { ru: 'Двоичные деревья не умеют хранить строки', en: 'Binary trees cannot store strings' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Узким местом является чтение с диска. Широкие узлы делают высоту очень малой (3–4 уровня на миллиарды строк). Поиск по-прежнему логарифмический, и B-деревья балансируются (расщеплением и слиянием узлов).',
            en: 'The bottleneck is disk reads. Wide nodes keep the height tiny (3–4 levels for billions of rows). Lookups are still logarithmic, and B-trees do rebalance (by splitting and merging nodes).',
          },
          difficulty: 2,
        },
        {
          id: 'bst-vs-hash',
          kind: 'multiple',
          prompt: {
            ru: 'Какие запросы сбалансированное BST выполняет эффективно, а хеш-таблица — нет?',
            en: 'Which queries does a balanced BST answer efficiently while a hash table does not?',
          },
          options: [
            { id: 'a', text: { ru: 'Наименьший ключ ≥ x', en: 'Smallest key ≥ x' } },
            { id: 'b', text: { ru: 'Все ключи в диапазоне [a, b]', en: 'All keys in the range [a, b]' } },
            { id: 'c', text: { ru: 'Есть ли ключ x', en: 'Whether key x exists' } },
            { id: 'd', text: { ru: 'Обход ключей по порядку', en: 'Iterating keys in order' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Дерево хранит ключи упорядоченными, поэтому преемник, диапазоны и упорядоченный обход стоят `O(log n)` (+k). Точный поиск хеш-таблица делает даже быстрее — в среднем за O(1).',
            en: 'A tree keeps keys ordered, so successor, range and ordered iteration cost `O(log n)` (+k). Exact lookup is something a hash table does even faster, O(1) on average.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'validate-bst',
          title: { ru: 'Проверка BST', en: 'Validate a BST' },
          description: {
            ru: 'Напишите `isValidBST(root)` для узлов `{ value, left, right }` (`left`/`right` могут быть `null`). Вернуть `true`, если для каждого узла все значения левого поддерева строго меньше, а правого — строго больше. Пустое дерево корректно.',
            en: 'Write `isValidBST(root)` for nodes `{ value, left, right }` (`left`/`right` may be `null`). Return `true` if for every node all values in the left subtree are strictly smaller and all values in the right subtree are strictly greater. An empty tree is valid.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function isValidBST(root) {\n  if (!root) return true;\n  if (root.left && root.left.value >= root.value) return false;\n  if (root.right && root.right.value <= root.value) return false;\n  return isValidBST(root.left) && isValidBST(root.right);\n}\n',
          solution:
            'function isValidBST(root, min = -Infinity, max = Infinity) {\n  if (!root) return true;\n  if (root.value <= min || root.value >= max) return false;\n  return isValidBST(root.left, min, root.value) && isValidBST(root.right, root.value, max);\n}\n',
          tests: `
const n = (value, left = null, right = null) => ({ value, left, right });

test('accepts valid trees', () => {
  expect(isValidBST(null)).toBe(true);
  expect(isValidBST(n(2, n(1), n(3)))).toBe(true);
  expect(isValidBST(n(8, n(3, n(1), n(6, n(4), n(7))), n(10, null, n(14))))).toBe(true);
});

test('rejects a direct violation', () => {
  expect(isValidBST(n(5, n(6), n(7)))).toBe(false);
});

test('rejects a violation deeper in a subtree', () => {
  expect(isValidBST(n(10, n(5), n(15, n(6), n(20))))).toBe(false);
  expect(isValidBST(n(8, n(3, n(1), n(9))))).toBe(false);
});

test('rejects duplicates', () => {
  expect(isValidBST(n(2, n(2)))).toBe(false);
  expect(isValidBST(n(2, null, n(2)))).toBe(false);
});
`,
          hints: [
            { ru: 'Передавайте вниз допустимый диапазон `(min, max)`: левому ребёнку — `(min, value)`, правому — `(value, max)`.', en: 'Pass the allowed `(min, max)` range down: `(min, value)` to the left child and `(value, max)` to the right.' },
          ],
        },
      ],
    },
    {
      id: 'heaps-priority-queues',
      title: { ru: 'Кучи и очереди с приоритетом', en: 'Heaps and priority queues' },
      summary: {
        ru: 'Двоичная куча в массиве, просеивание, heapify за O(n) и задачи top-k.',
        en: 'A binary heap in an array, sifting, O(n) heapify and top-k problems.',
      },
      sources: [
        { title: 'Wikipedia — Binary heap', url: 'https://en.wikipedia.org/wiki/Binary_heap' },
        { title: 'Wikipedia — Priority queue', url: 'https://en.wikipedia.org/wiki/Priority_queue' },
        { title: 'Big-O Cheat Sheet', url: 'https://www.bigocheatsheet.com/' },
      ],
      quiz: [
        {
          id: 'children-index',
          kind: 'single',
          prompt: {
            ru: 'Куча хранится в массиве с нуля. Какие индексы у детей узла с индексом 4?',
            en: 'A heap is stored in a zero-based array. What are the indexes of the children of the node at index 4?',
          },
          options: [
            { id: 'a', text: '`8, 9`' },
            { id: 'b', text: '`9, 10`' },
            { id: 'c', text: '`5, 6`' },
            { id: 'd', text: '`1, 2`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Дети — `2i + 1 = 9` и `2i + 2 = 10`. Ответ `8, 9` соответствует нумерации с единицы (`2i`, `2i + 1`).',
            en: 'The children are `2i + 1 = 9` and `2i + 2 = 10`. `8, 9` is the one-based formula (`2i`, `2i + 1`).',
          },
          difficulty: 1,
        },
        {
          id: 'is-sorted',
          kind: 'single',
          prompt: {
            ru: 'Массив `[1, 3, 2, 7, 4]` — корректная min-куча?',
            en: 'Is the array `[1, 3, 2, 7, 4]` a valid min-heap?',
          },
          options: [
            { id: 'a', text: { ru: 'Да: каждый родитель не больше своих детей', en: 'Yes: every parent is no larger than its children' } },
            { id: 'b', text: { ru: 'Нет: массив не отсортирован', en: 'No: the array is not sorted' } },
            { id: 'c', text: { ru: 'Нет: 3 больше 2', en: 'No: 3 is greater than 2' } },
            { id: 'd', text: { ru: 'Нет: 7 должно быть последним', en: 'No: 7 must be last' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Пары родитель–ребёнок: 1→3, 1→2, 3→7, 3→4 — свойство кучи выполнено. Куча не обязана быть отсортированной, а братья (3 и 2) между собой не упорядочены.',
            en: 'Parent–child pairs: 1→3, 1→2, 3→7, 3→4 all satisfy the heap property. A heap need not be sorted, and siblings (3 and 2) are not ordered relative to each other.',
          },
          difficulty: 2,
        },
        {
          id: 'heapify-cost',
          kind: 'single',
          prompt: {
            ru: 'Сколько стоит построение кучи из готового массива алгоритмом heapify (просеивание вниз от последнего родителя к корню)?',
            en: 'What does building a heap from an existing array with heapify (sift down from the last parent to the root) cost?',
          },
          options: [
            { id: 'a', text: '`O(log n)`' },
            { id: 'b', text: '`O(n)`' },
            { id: 'c', text: '`O(n log n)`' },
            { id: 'd', text: '`O(n²)`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Большинство узлов находятся у листьев и опускаются на 0–2 уровня; сумма высот даёт `O(n)`. `O(n log n)` — это стоимость `n` последовательных вставок.',
            en: 'Most nodes are near the leaves and sink 0–2 levels; summing the heights gives `O(n)`. `O(n log n)` is the cost of `n` successive pushes.',
          },
          difficulty: 2,
        },
        {
          id: 'top-k',
          kind: 'single',
          prompt: {
            ru: 'Из потока в миллиард чисел нужно держать 100 наибольших. Какая структура лучше?',
            en: 'From a stream of a billion numbers you must keep the 100 largest. Which structure is best?',
          },
          options: [
            { id: 'a', text: { ru: 'Min-куча размера 100: новое число вытесняет минимум, если больше его', en: 'A min-heap of size 100: a new number replaces the minimum if it is larger' } },
            { id: 'b', text: { ru: 'Max-куча из всех чисел', en: 'A max-heap of all numbers' } },
            { id: 'c', text: { ru: 'Сортировать весь поток в конце', en: 'Sort the whole stream at the end' } },
            { id: 'd', text: { ru: 'Хеш-таблица чисел', en: 'A hash table of numbers' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Min-куча размера k хранит k наибольших и сравнивает новое число с её минимумом: `O(n log k)` времени и `O(k)` памяти. Max-куча или сортировка всего потока требуют `O(n)` памяти, которой на миллиард чисел может не быть.',
            en: 'A min-heap of size k holds the k largest and compares each new number with its minimum: `O(n log k)` time and `O(k)` memory. A max-heap of everything or sorting the stream needs `O(n)` memory, which a billion numbers may not fit in.',
          },
          difficulty: 2,
        },
        {
          id: 'heap-ops',
          kind: 'multiple',
          prompt: {
            ru: 'Какие операции двоичной min-кучи стоят `O(log n)`?',
            en: 'Which operations of a binary min-heap cost `O(log n)`?',
          },
          options: [
            { id: 'a', text: { ru: 'Вставка', en: 'Insert' } },
            { id: 'b', text: { ru: 'Извлечение минимума', en: 'Extract the minimum' } },
            { id: 'c', text: { ru: 'Чтение минимума (peek)', en: 'Read the minimum (peek)' } },
            { id: 'd', text: { ru: 'Поиск произвольного значения', en: 'Search for an arbitrary value' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Вставка и извлечение проходят путь от листа к корню или обратно — `O(log n)`. Peek читает корень за `O(1)`. Поиск произвольного значения — `O(n)`: куча не упорядочена для этого.',
            en: 'Insert and extract walk one leaf-to-root path, `O(log n)`. Peek reads the root in `O(1)`. Searching an arbitrary value is `O(n)`: a heap is not ordered for that.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'min-heap',
          title: { ru: 'Min-куча с компаратором', en: 'Min-heap with a comparator' },
          description: {
            ru: 'Реализуйте `class MinHeap` с конструктором `new MinHeap(compare = (a, b) => a - b)` и методами `push(value)`, `pop()` (наименьший элемент или `undefined`), `peek()` и геттером `size`. Используйте двоичную кучу на массиве: `push` и `pop` — `O(log n)`. Сортировать массив целиком нельзя.',
            en: 'Implement `class MinHeap` with a `new MinHeap(compare = (a, b) => a - b)` constructor and methods `push(value)`, `pop()` (the smallest item or `undefined`), `peek()` and a `size` getter. Use an array-based binary heap: `push` and `pop` are `O(log n)`. Sorting the whole array is not allowed.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'class MinHeap {\n  constructor(compare = (a, b) => a - b) {\n    this.compare = compare;\n    this.items = [];\n  }\n  push(value) {\n    this.items.push(value);\n  }\n  pop() {\n    return this.items.shift();\n  }\n  peek() {\n    return this.items[0];\n  }\n  get size() {\n    return this.items.length;\n  }\n}\n',
          solution:
            'class MinHeap {\n  constructor(compare = (a, b) => a - b) {\n    this.compare = compare;\n    this.items = [];\n  }\n  get size() {\n    return this.items.length;\n  }\n  peek() {\n    return this.items[0];\n  }\n  push(value) {\n    const a = this.items;\n    a.push(value);\n    let i = a.length - 1;\n    while (i > 0) {\n      const parent = (i - 1) >> 1;\n      if (this.compare(a[parent], a[i]) <= 0) break;\n      [a[parent], a[i]] = [a[i], a[parent]];\n      i = parent;\n    }\n  }\n  pop() {\n    const a = this.items;\n    if (a.length === 0) return undefined;\n    const top = a[0];\n    const last = a.pop();\n    if (a.length > 0) {\n      a[0] = last;\n      let i = 0;\n      for (;;) {\n        const l = 2 * i + 1;\n        const r = l + 1;\n        let best = i;\n        if (l < a.length && this.compare(a[l], a[best]) < 0) best = l;\n        if (r < a.length && this.compare(a[r], a[best]) < 0) best = r;\n        if (best === i) break;\n        [a[best], a[i]] = [a[i], a[best]];\n        i = best;\n      }\n    }\n    return top;\n  }\n}\n',
          tests: `
const drain = (heap) => { const out = []; while (heap.size) out.push(heap.pop()); return out; };

test('pops numbers in ascending order', () => {
  const heap = new MinHeap();
  [5, 3, 8, 1, 9, 2, 7].forEach((x) => heap.push(x));
  expect(heap.peek()).toBe(1);
  expect(drain(heap)).toEqual([1, 2, 3, 5, 7, 8, 9]);
  expect(heap.pop()).toBeUndefined();
});

test('uses the comparator', () => {
  const heap = new MinHeap((a, b) => a.priority - b.priority);
  heap.push({ id: 'low', priority: 5 });
  heap.push({ id: 'high', priority: 1 });
  heap.push({ id: 'mid', priority: 3 });
  expect(drain(heap).map((x) => x.id)).toEqual(['high', 'mid', 'low']);
});

test('works as a max-heap with a reversed comparator', () => {
  const heap = new MinHeap((a, b) => b - a);
  [4, 10, 1].forEach((x) => heap.push(x));
  expect(drain(heap)).toEqual([10, 4, 1]);
});

test('handles interleaved operations on many items', () => {
  const heap = new MinHeap();
  let seed = 7;
  const next = () => (seed = (seed * 1103515245 + 12345) % 2147483648);
  const values = Array.from({ length: 2000 }, next);
  values.forEach((x) => heap.push(x));
  const firstTen = Array.from({ length: 10 }, () => heap.pop());
  expect(firstTen).toEqual([...values].sort((a, b) => a - b).slice(0, 10));
  expect(heap.size).toBe(1990);
});

test('keeps the heap property in the array', () => {
  const heap = new MinHeap();
  [9, 8, 7, 6, 5, 4, 3, 2, 1].forEach((x) => heap.push(x));
  const a = heap.items;
  for (let i = 1; i < a.length; i++) expect(a[(i - 1) >> 1]).toBeLessThanOrEqual(a[i]);
});
`,
          hints: [
            { ru: 'Родитель `i` — `(i - 1) >> 1`, дети — `2i + 1` и `2i + 2`. После `push` просеивайте вверх, после `pop` — вниз.', en: 'The parent of `i` is `(i - 1) >> 1`, the children are `2i + 1` and `2i + 2`. Sift up after `push`, sift down after `pop`.' },
          ],
        },
      ],
    },
    {
      id: 'tries',
      title: { ru: 'Префиксные деревья (trie)', en: 'Tries' },
      summary: {
        ru: 'Поиск по префиксу за O(L), автодополнение, сжатые деревья и longest-prefix match.',
        en: 'Prefix search in O(L), autocomplete, radix trees and longest-prefix match.',
      },
      sources: [
        { title: 'Wikipedia — Trie', url: 'https://en.wikipedia.org/wiki/Trie' },
        { title: 'Wikipedia — Radix tree', url: 'https://en.wikipedia.org/wiki/Radix_tree' },
        { title: 'find-my-way (Fastify router)', url: 'https://github.com/delvedor/find-my-way' },
      ],
      quiz: [
        {
          id: 'trie-cost',
          kind: 'single',
          prompt: {
            ru: 'От чего зависит стоимость поиска слова в trie?',
            en: 'What does the cost of looking up a word in a trie depend on?',
          },
          options: [
            { id: 'a', text: { ru: 'От длины слова', en: 'The length of the word' } },
            { id: 'b', text: { ru: 'От числа слов в trie', en: 'The number of words in the trie' } },
            { id: 'c', text: { ru: 'От логарифма числа слов', en: 'The logarithm of the number of words' } },
            { id: 'd', text: { ru: 'От размера алфавита в квадрате', en: 'The square of the alphabet size' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Поиск спускается на один уровень за символ — `O(L)` независимо от того, сколько слов хранится. Это и делает trie удобным для префиксных запросов.',
            en: 'A lookup descends one level per character — `O(L)` regardless of how many words are stored. That is what makes tries good for prefix queries.',
          },
          difficulty: 1,
        },
        {
          id: 'trie-vs-set',
          kind: 'single',
          prompt: {
            ru: 'В чём главное преимущество trie перед `Set` строк?',
            en: 'What is the main advantage of a trie over a `Set` of strings?',
          },
          options: [
            { id: 'a', text: { ru: 'Быстрые запросы по префиксу: «есть ли слова на `ca`» и «перечислить их»', en: 'Fast prefix queries: "are there words starting with `ca`" and "list them"' } },
            { id: 'b', text: { ru: 'Меньший расход памяти', en: 'Lower memory use' } },
            { id: 'c', text: { ru: 'Точный поиск асимптотически быстрее', en: 'Asymptotically faster exact lookup' } },
            { id: 'd', text: { ru: 'Отсутствие коллизий делает trie безопаснее', en: 'No collisions make a trie more secure' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Точный поиск в обоих случаях `O(L)`, а память у trie обычно больше (узел на символ). Выигрыш — в префиксных запросах, которые `Set` выполняет только полным перебором.',
            en: 'Exact lookup is `O(L)` in both, and a trie usually uses more memory (a node per character). The win is prefix queries, which a `Set` can only answer by scanning everything.',
          },
          difficulty: 1,
        },
        {
          id: 'end-flag',
          kind: 'single',
          prompt: {
            ru: 'В trie вставили только `cart`. Зачем узлу нужен флаг «конец слова», если путь `c-a-r` существует?',
            en: 'Only `cart` was inserted into a trie. Why does a node need an "end of word" flag if the path `c-a-r` exists?',
          },
          options: [
            { id: 'a', text: { ru: 'Чтобы `has("car")` вернул `false`: путь есть, но слово `car` не вставлялось', en: 'So that `has("car")` returns `false`: the path exists but `car` was never inserted' } },
            { id: 'b', text: { ru: 'Чтобы ускорить вставку', en: 'To speed up inserts' } },
            { id: 'c', text: { ru: 'Флаг нужен только для удаления', en: 'The flag is only needed for deletion' } },
            { id: 'd', text: { ru: 'Чтобы хранить частоту слова', en: 'To store word frequency' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Наличие пути означает лишь, что это префикс какого-то слова. Флаг отличает «слово целиком» от «префикса». Без него `car` ошибочно считался бы вставленным.',
            en: 'An existing path only means it is a prefix of some word. The flag distinguishes "a whole word" from "a prefix". Without it `car` would wrongly count as inserted.',
          },
          difficulty: 1,
        },
        {
          id: 'trie-uses',
          kind: 'multiple',
          prompt: {
            ru: 'Где применяются префиксные деревья или их сжатые варианты?',
            en: 'Where are tries or their compressed variants used?',
          },
          options: [
            { id: 'a', text: { ru: 'Сопоставление URL-путей в роутерах веб-фреймворков', en: 'Matching URL paths in web framework routers' } },
            { id: 'b', text: { ru: 'Поиск наиболее длинного префикса в таблицах IP-маршрутизации', en: 'Longest-prefix match in IP routing tables' } },
            { id: 'c', text: { ru: 'Автодополнение в поисковой строке', en: 'Autocomplete in a search box' } },
            { id: 'd', text: { ru: 'Сортировка чисел с плавающей точкой', en: 'Sorting floating-point numbers' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Роутеры (radix tree), IP-маршрутизация (двоичный trie по битам адреса) и автодополнение — классические применения. Для сортировки чисел с плавающей точкой trie не используют.',
            en: 'Routers (radix trees), IP routing (a binary trie over address bits) and autocomplete are the classic uses. Tries are not used to sort floating-point numbers.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'trie-autocomplete',
          title: { ru: 'Trie с автодополнением', en: 'Trie with autocomplete' },
          description: {
            ru: 'Реализуйте `class Trie` с методами `insert(word)`, `has(word)` (было ли вставлено именно это слово) и `autocomplete(prefix, limit = Infinity)` — массив вставленных слов с данным префиксом в лексикографическом порядке, не длиннее `limit`. Повторная вставка слова не создаёт дубликатов. Пустой префикс возвращает все слова.',
            en: 'Implement `class Trie` with `insert(word)`, `has(word)` (whether exactly this word was inserted) and `autocomplete(prefix, limit = Infinity)` — an array of inserted words with that prefix in lexicographic order, at most `limit` long. Inserting a word twice creates no duplicates. An empty prefix returns all words.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'class Trie {\n  insert(word) {}\n  has(word) {\n    return false;\n  }\n  autocomplete(prefix, limit = Infinity) {\n    return [];\n  }\n}\n',
          solution:
            'class Trie {\n  constructor() {\n    this.root = { children: new Map(), end: false };\n  }\n  insert(word) {\n    let node = this.root;\n    for (const char of word) {\n      if (!node.children.has(char)) node.children.set(char, { children: new Map(), end: false });\n      node = node.children.get(char);\n    }\n    node.end = true;\n  }\n  #walk(prefix) {\n    let node = this.root;\n    for (const char of prefix) {\n      node = node.children.get(char);\n      if (!node) return null;\n    }\n    return node;\n  }\n  has(word) {\n    const node = this.#walk(word);\n    return node !== null && node.end;\n  }\n  autocomplete(prefix, limit = Infinity) {\n    const result = [];\n    const start = this.#walk(prefix);\n    const dfs = (node, path) => {\n      if (result.length >= limit) return;\n      if (node.end) result.push(path);\n      for (const char of [...node.children.keys()].sort()) dfs(node.children.get(char), path + char);\n    };\n    if (start) dfs(start, prefix);\n    return result;\n  }\n}\n',
          tests: `
const make = (...words) => { const t = new Trie(); words.forEach((w) => t.insert(w)); return t; };

test('has distinguishes words from prefixes', () => {
  const t = make('cart', 'cat');
  expect(t.has('cart')).toBe(true);
  expect(t.has('car')).toBe(false);
  expect(t.has('dog')).toBe(false);
});

test('autocomplete returns sorted completions', () => {
  const t = make('dog', 'cat', 'cart', 'car', 'care', 'door');
  expect(t.autocomplete('car')).toEqual(['car', 'care', 'cart']);
  expect(t.autocomplete('do')).toEqual(['dog', 'door']);
  expect(t.autocomplete('x')).toEqual([]);
});

test('autocomplete respects the limit', () => {
  const t = make('apple', 'app', 'apply', 'apt', 'ape');
  expect(t.autocomplete('ap', 2)).toEqual(['ape', 'app']);
});

test('empty prefix and duplicate inserts', () => {
  const t = make('b', 'a', 'a', 'ab');
  expect(t.autocomplete('')).toEqual(['a', 'ab', 'b']);
});
`,
          hints: [
            { ru: 'Спуститесь к узлу префикса, затем обойдите поддерево в глубину, перебирая детей в отсортированном порядке.', en: 'Walk down to the prefix node, then DFS its subtree visiting children in sorted order.' },
          ],
        },
      ],
    },
    {
      id: 'graph-traversal',
      title: { ru: 'Графы: представление, BFS и DFS', en: 'Graphs: representation, BFS and DFS' },
      summary: {
        ru: 'Список и матрица смежности, BFS для кратчайших путей без весов, DFS, циклы и задачи на сетке.',
        en: 'Adjacency lists and matrices, BFS for unweighted shortest paths, DFS, cycles and grid problems.',
      },
      sources: [
        { title: 'Wikipedia — Breadth-first search', url: 'https://en.wikipedia.org/wiki/Breadth-first_search' },
        { title: 'Wikipedia — Depth-first search', url: 'https://en.wikipedia.org/wiki/Depth-first_search' },
        { title: 'MIT OCW 6.006 — Introduction to Algorithms', url: 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/' },
      ],
      quiz: [
        {
          id: 'bfs-shortest',
          kind: 'single',
          prompt: {
            ru: 'Почему BFS находит кратчайший путь (по числу рёбер) в невзвешенном графе?',
            en: 'Why does BFS find the shortest path (in edges) in an unweighted graph?',
          },
          options: [
            { id: 'a', text: { ru: 'Он обрабатывает вершины слоями по расстоянию, поэтому первое достижение вершины — по кратчайшему пути', en: 'It processes vertices in layers by distance, so the first time it reaches a vertex is via a shortest path' } },
            { id: 'b', text: { ru: 'Он перебирает все пути и выбирает кратчайший', en: 'It enumerates all paths and picks the shortest' } },
            { id: 'c', text: { ru: 'Он использует стек', en: 'It uses a stack' } },
            { id: 'd', text: { ru: 'Он сортирует рёбра по весу', en: 'It sorts edges by weight' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Очередь гарантирует, что все вершины на расстоянии k обработаны раньше вершин на расстоянии k+1. Перебора всех путей нет — это `O(V + E)`. Стек даёт DFS, который кратчайших путей не гарантирует.',
            en: 'The queue guarantees every vertex at distance k is processed before any at distance k+1. It does not enumerate paths: it is `O(V + E)`. A stack gives DFS, which does not guarantee shortest paths.',
          },
          difficulty: 1,
        },
        {
          id: 'mark-on-enqueue',
          kind: 'single',
          prompt: {
            ru: 'В BFS вершину отмечают посещённой при извлечении из очереди, а не при добавлении. Что произойдёт?',
            en: 'A BFS marks a vertex visited when it is dequeued rather than when it is enqueued. What happens?',
          },
          options: [
            { id: 'a', text: { ru: 'Ничего: результат и сложность те же', en: 'Nothing: same result and complexity' } },
            { id: 'b', text: { ru: 'Одна вершина может попасть в очередь много раз, работа и память растут', en: 'A vertex can enter the queue many times, increasing work and memory' } },
            { id: 'c', text: { ru: 'BFS превратится в DFS', en: 'BFS turns into DFS' } },
            { id: 'd', text: { ru: 'Расстояния станут неверными для всех вершин', en: 'Distances become wrong for every vertex' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Пока вершина ждёт в очереди, её могут добавить снова через других соседей. На плотных графах очередь раздувается до `O(E)` элементов. Порядок обхода остаётся слоевым.',
            en: 'While a vertex waits in the queue, other neighbours can enqueue it again. On dense graphs the queue grows to `O(E)` entries. The traversal stays layer by layer.',
          },
          difficulty: 2,
        },
        {
          id: 'representation',
          kind: 'single',
          prompt: {
            ru: 'Социальный граф: 10 млн пользователей, в среднем 200 друзей. Какое представление выбрать?',
            en: 'A social graph has 10 million users with 200 friends on average. Which representation do you pick?',
          },
          options: [
            { id: 'a', text: { ru: 'Матрица смежности', en: 'Adjacency matrix' } },
            { id: 'b', text: { ru: 'Список смежности', en: 'Adjacency list' } },
            { id: 'c', text: { ru: 'Без разницы', en: 'It does not matter' } },
            { id: 'd', text: { ru: 'Двоичная куча', en: 'Binary heap' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Граф разреженный: E ≈ 10⁹, а V² = 10¹⁴. Список смежности занимает `O(V + E)`, матрица — `O(V²)` и не поместится в память.',
            en: 'The graph is sparse: E ≈ 10⁹ while V² = 10¹⁴. An adjacency list takes `O(V + E)`; a matrix takes `O(V²)` and will not fit in memory.',
          },
          difficulty: 1,
        },
        {
          id: 'directed-cycle',
          kind: 'single',
          prompt: {
            ru: 'Как DFS обнаруживает цикл в ориентированном графе?',
            en: 'How does DFS detect a cycle in a directed graph?',
          },
          options: [
            { id: 'a', text: { ru: 'Находит ребро в вершину, которая сейчас на стеке обхода (серую)', en: 'It finds an edge to a vertex that is currently on the DFS path (grey)' } },
            { id: 'b', text: { ru: 'Находит ребро в любую ранее посещённую вершину', en: 'It finds an edge to any previously visited vertex' } },
            { id: 'c', text: { ru: 'Считает, что рёбер больше, чем вершин', en: 'It checks whether there are more edges than vertices' } },
            { id: 'd', text: { ru: 'Сравнивает глубину рекурсии с числом вершин', en: 'It compares the recursion depth with the vertex count' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'В ориентированном графе ребро в уже завершённую (чёрную) вершину — не цикл: например, `a → b, a → c, c → b`. Цикл означает только обратное ребро в серую вершину на текущем пути.',
            en: 'In a directed graph an edge to a finished (black) vertex is not a cycle: for example `a → b, a → c, c → b`. Only a back edge to a grey vertex on the current path means a cycle.',
          },
          difficulty: 3,
        },
        {
          id: 'bfs-or-dfs',
          kind: 'multiple',
          prompt: {
            ru: 'Для каких задач подходит именно BFS (а DFS не гарантирует правильный ответ)?',
            en: 'Which problems specifically need BFS (DFS does not guarantee a correct answer)?',
          },
          options: [
            { id: 'a', text: { ru: 'Минимальное число ходов коня до клетки', en: 'Minimum number of knight moves to a square' } },
            { id: 'b', text: { ru: 'Расстояние от каждой клетки до ближайшего выхода (несколько стартов)', en: 'Distance from every cell to the nearest exit (multiple sources)' } },
            { id: 'c', text: { ru: 'Подсчёт числа островов на карте', en: 'Counting islands on a map' } },
            { id: 'd', text: { ru: 'Проверка, достижима ли вершина', en: 'Checking whether a vertex is reachable' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Минимум шагов и расстояния до ближайшей цели — задачи кратчайшего пути без весов, их решает BFS (для нескольких стартов — с ними всеми в начальной очереди). Острова и достижимость решаются любым обходом.',
            en: 'Minimum steps and distance to the nearest target are unweighted shortest-path problems solved by BFS (multi-source: all starts in the initial queue). Islands and reachability work with either traversal.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'grid-shortest-path',
          title: { ru: 'Кратчайший путь на сетке', en: 'Shortest path on a grid' },
          description: {
            ru: 'Напишите `shortestPath(grid, start, end)`. `grid` — массив строк из `.` (проход) и `#` (стена), `start` и `end` — пары `[row, col]`. Ходить можно на 4 соседние клетки. Вернуть минимальное число шагов или `-1`, если цель недостижима. Если `start` совпадает с `end`, ответ `0`.',
            en: 'Write `shortestPath(grid, start, end)`. `grid` is an array of strings of `.` (open) and `#` (wall); `start` and `end` are `[row, col]` pairs. Moves go to the 4 neighbouring cells. Return the minimum number of steps, or `-1` if the target is unreachable. If `start` equals `end`, the answer is `0`.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function shortestPath(grid, start, end) {\n  return Math.abs(start[0] - end[0]) + Math.abs(start[1] - end[1]);\n}\n',
          solution:
            "function shortestPath(grid, start, end) {\n  const rows = grid.length;\n  const cols = grid[0].length;\n  const dist = Array.from({ length: rows }, () => new Array(cols).fill(-1));\n  dist[start[0]][start[1]] = 0;\n  const queue = [start];\n  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];\n  for (let head = 0; head < queue.length; head++) {\n    const [r, c] = queue[head];\n    if (r === end[0] && c === end[1]) return dist[r][c];\n    for (const [dr, dc] of dirs) {\n      const nr = r + dr;\n      const nc = c + dc;\n      if (nr < 0 || nc < 0 || nr >= rows || nc >= cols) continue;\n      if (grid[nr][nc] === '#' || dist[nr][nc] !== -1) continue;\n      dist[nr][nc] = dist[r][c] + 1;\n      queue.push([nr, nc]);\n    }\n  }\n  return -1;\n}\n",
          tests: `
test('open grid uses the Manhattan distance', () => {
  expect(shortestPath(['...', '...', '...'], [0, 0], [2, 2])).toBe(4);
});

test('goes around walls', () => {
  const grid = [
    '.#...',
    '.#.#.',
    '...#.',
  ];
  expect(shortestPath(grid, [0, 0], [0, 4])).toBe(8);
});

test('returns -1 when the target is walled off', () => {
  expect(shortestPath(['.#.', '##.', '...'], [0, 0], [2, 2])).toBe(-1);
});

test('start equals end', () => {
  expect(shortestPath(['.'], [0, 0], [0, 0])).toBe(0);
});

test('handles a large open grid quickly', () => {
  const grid = Array.from({ length: 300 }, () => '.'.repeat(300));
  expect(shortestPath(grid, [0, 0], [299, 299])).toBe(598);
});
`,
          hints: [
            { ru: 'BFS от старта с матрицей расстояний; отмечайте клетку при добавлении в очередь.', en: 'BFS from the start with a distance matrix; mark a cell when you enqueue it.' },
          ],
        },
      ],
    },
    {
      id: 'topological-sort-dijkstra',
      title: { ru: 'Топологическая сортировка и алгоритм Дейкстры', en: 'Topological sort and Dijkstra' },
      summary: {
        ru: 'Алгоритм Кана и DFS-вариант, обнаружение циклов, Дейкстра с кучей и выбор алгоритма кратчайшего пути.',
        en: "Kahn's algorithm and the DFS variant, cycle detection, Dijkstra with a heap and choosing a shortest-path algorithm.",
      },
      sources: [
        { title: 'Wikipedia — Topological sorting', url: 'https://en.wikipedia.org/wiki/Topological_sorting' },
        { title: "Wikipedia — Dijkstra's algorithm", url: 'https://en.wikipedia.org/wiki/Dijkstra%27s_algorithm' },
        { title: 'Cloudflare — What is routing?', url: 'https://www.cloudflare.com/learning/network-layer/what-is-routing/' },
      ],
      quiz: [
        {
          id: 'topo-exists',
          kind: 'single',
          prompt: {
            ru: 'Алгоритм Кана завершился, обработав 7 вершин из 9. Что это значит?',
            en: "Kahn's algorithm finished after processing 7 of 9 vertices. What does that mean?",
          },
          options: [
            { id: 'a', text: { ru: 'В графе есть цикл, и топологического порядка нет', en: 'The graph has a cycle and no topological order exists' } },
            { id: 'b', text: { ru: 'Две вершины изолированы', en: 'Two vertices are isolated' } },
            { id: 'c', text: { ru: 'Граф несвязный, но порядок всё равно найден', en: 'The graph is disconnected but the order was still found' } },
            { id: 'd', text: { ru: 'Очередь переполнилась', en: 'The queue overflowed' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Вершины на цикле никогда не получат полустепень захода 0 и не попадут в очередь. Изолированные вершины имеют полустепень 0 и обрабатываются сразу, так что несвязность сама по себе не мешает.',
            en: 'Vertices on a cycle never reach in-degree 0 and never enter the queue. Isolated vertices have in-degree 0 and are processed immediately, so disconnection alone is not a problem.',
          },
          difficulty: 2,
        },
        {
          id: 'topo-many',
          kind: 'multiple',
          prompt: {
            ru: 'Рёбра: `a → c`, `b → c`, `c → d`. Какие порядки топологические?',
            en: 'Edges: `a → c`, `b → c`, `c → d`. Which orders are topological?',
          },
          options: [
            { id: 'a', text: '`a, b, c, d`' },
            { id: 'b', text: '`b, a, c, d`' },
            { id: 'c', text: '`a, c, b, d`' },
            { id: 'd', text: '`d, c, b, a`' },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: '`a` и `b` должны идти до `c`, а `c` — до `d`; порядок между `a` и `b` свободен. В `a, c, b, d` ребро `b → c` идёт назад.',
            en: '`a` and `b` must precede `c`, and `c` must precede `d`; `a` and `b` can go in either order. In `a, c, b, d` the edge `b → c` points backwards.',
          },
          difficulty: 1,
        },
        {
          id: 'negative-edge',
          kind: 'single',
          prompt: {
            ru: 'Рёбра: `s → a` (2), `s → b` (3), `b → a` (−2). Какое расстояние до `a` вернёт классический Дейкстра (вершина не обновляется после фиксации)?',
            en: 'Edges: `s → a` (2), `s → b` (3), `b → a` (−2). What distance to `a` does classic Dijkstra return (a settled vertex is never updated)?',
          },
          options: [
            { id: 'a', text: '`1`' },
            { id: 'b', text: '`2`' },
            { id: 'c', text: '`3`' },
            { id: 'd', text: '`-2`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Дейкстра фиксирует `a` первой с расстоянием 2, потому что это минимум. Путь `s → b → a` стоит 1, но к моменту его нахождения `a` уже зафиксирована. Для отрицательных весов нужен Беллман — Форд.',
            en: 'Dijkstra settles `a` first at distance 2 because it is the minimum. The path `s → b → a` costs 1, but by then `a` is settled. Negative weights need Bellman-Ford.',
          },
          difficulty: 2,
        },
        {
          id: 'dijkstra-complexity',
          kind: 'single',
          prompt: {
            ru: 'Какова сложность Дейкстры с двоичной кучей и ленивыми вставками?',
            en: 'What is the complexity of Dijkstra with a binary heap and lazy inserts?',
          },
          options: [
            { id: 'a', text: '`O(V + E)`' },
            { id: 'b', text: '`O((V + E) log V)`' },
            { id: 'c', text: '`O(V · E)`' },
            { id: 'd', text: '`O(V³)`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Каждое ребро может добавить запись в кучу, а операция с кучей стоит логарифм: `O((V + E) log V)`. `O(V + E)` — это BFS без весов, `O(V · E)` — Беллман — Форд.',
            en: 'Each edge can add a heap entry and each heap operation is logarithmic: `O((V + E) log V)`. `O(V + E)` is unweighted BFS and `O(V · E)` is Bellman-Ford.',
          },
          difficulty: 2,
        },
        {
          id: 'stale-entries',
          kind: 'single',
          prompt: {
            ru: 'Зачем в Дейкстре с ленивыми вставками строка `if (d > dist[u]) continue`?',
            en: 'Why does a lazy-insert Dijkstra have the line `if (d > dist[u]) continue`?',
          },
          options: [
            { id: 'a', text: { ru: 'Пропустить устаревшую запись: вершину уже извлекли с меньшим расстоянием', en: 'To skip a stale entry: the vertex was already popped with a smaller distance' } },
            { id: 'b', text: { ru: 'Обнаружить отрицательный цикл', en: 'To detect a negative cycle' } },
            { id: 'c', text: { ru: 'Остановиться, когда найдена цель', en: 'To stop once the target is found' } },
            { id: 'd', text: { ru: 'Избежать переполнения стека', en: 'To avoid a stack overflow' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Вместо decrease-key в кучу кладут новую запись с меньшим расстоянием; старая остаётся и всплывает позже. Её надо пропустить, иначе соседи будут релаксироваться повторно.',
            en: 'Instead of decrease-key a new, smaller entry is pushed; the old one stays and surfaces later. It must be skipped, or neighbours get relaxed again for nothing.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'topo-sort',
          title: { ru: 'Топологическая сортировка', en: 'Topological sort' },
          description: {
            ru: 'Напишите `topoSort(nodes, edges)`: `nodes` — массив имён, `edges` — массив пар `[from, to]` («`from` должен идти раньше `to`»). Вернуть массив всех вершин в топологическом порядке. Если в графе есть цикл, выбросить `Error`. Тесты проверяют корректность порядка, а не конкретный вариант.',
            en: 'Write `topoSort(nodes, edges)`: `nodes` is an array of names, `edges` is an array of `[from, to]` pairs ("`from` must come before `to`"). Return all vertices in a topological order. If the graph has a cycle, throw an `Error`. The tests check the order is valid, not one specific answer.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function topoSort(nodes, edges) {\n  return [...nodes];\n}\n',
          solution:
            "function topoSort(nodes, edges) {\n  const indegree = new Map(nodes.map((n) => [n, 0]));\n  const next = new Map(nodes.map((n) => [n, []]));\n  for (const [u, v] of edges) {\n    next.get(u).push(v);\n    indegree.set(v, indegree.get(v) + 1);\n  }\n  const queue = nodes.filter((n) => indegree.get(n) === 0);\n  const order = [];\n  for (let head = 0; head < queue.length; head++) {\n    const u = queue[head];\n    order.push(u);\n    for (const v of next.get(u)) {\n      indegree.set(v, indegree.get(v) - 1);\n      if (indegree.get(v) === 0) queue.push(v);\n    }\n  }\n  if (order.length !== nodes.length) throw new Error('Graph has a cycle');\n  return order;\n}\n",
          tests: `
const isValidOrder = (nodes, edges, order) => {
  if (order.length !== nodes.length || new Set(order).size !== nodes.length) return false;
  const position = new Map(order.map((n, i) => [n, i]));
  return edges.every(([u, v]) => position.get(u) < position.get(v));
};

test('orders a build graph', () => {
  const nodes = ['app', 'ui', 'utils', 'api', 'types'];
  const edges = [['types', 'utils'], ['utils', 'ui'], ['utils', 'api'], ['ui', 'app'], ['api', 'app']];
  expect(isValidOrder(nodes, edges, topoSort(nodes, edges))).toBe(true);
});

test('handles nodes listed in reverse dependency order', () => {
  const nodes = ['d', 'c', 'b', 'a'];
  const edges = [['a', 'b'], ['b', 'c'], ['c', 'd']];
  expect(topoSort(nodes, edges)).toEqual(['a', 'b', 'c', 'd']);
});

test('includes isolated nodes', () => {
  const nodes = ['x', 'y', 'z'];
  const edges = [['z', 'x']];
  expect(isValidOrder(nodes, edges, topoSort(nodes, edges))).toBe(true);
});

test('throws on a cycle', () => {
  expect(() => topoSort(['a', 'b', 'c'], [['a', 'b'], ['b', 'c'], ['c', 'a']])).toThrow();
});
`,
          hints: [
            { ru: 'Алгоритм Кана: посчитайте полустепени захода и обрабатывайте вершины с нулевой полустепенью; если обработаны не все — цикл.', en: "Kahn's algorithm: count in-degrees and process vertices with in-degree zero; if not all get processed, there is a cycle." },
          ],
        },
        {
          id: 'dijkstra',
          title: { ru: 'Алгоритм Дейкстры', en: "Dijkstra's algorithm" },
          description: {
            ru: 'Напишите `dijkstra(graph, source)`. `graph` — объект `{ [vertex]: [[neighbour, weight], ...] }` с неотрицательными весами; каждая вершина есть среди ключей. Вернуть объект расстояний от `source` до каждой вершины, `Infinity` для недостижимых. Решение должно справляться с графом из 5 000 вершин и 50 000 рёбер.',
            en: 'Write `dijkstra(graph, source)`. `graph` is an object `{ [vertex]: [[neighbour, weight], ...] }` with non-negative weights; every vertex is a key. Return an object of distances from `source` to every vertex, `Infinity` for unreachable ones. The solution must handle a graph with 5 000 vertices and 50 000 edges.',
          },
          difficulty: 3,
          language: 'javascript',
          starter: 'function dijkstra(graph, source) {\n  const dist = {};\n  for (const v of Object.keys(graph)) dist[v] = Infinity;\n  dist[source] = 0;\n  for (const [v, w] of graph[source]) dist[v] = Math.min(dist[v], w);\n  return dist;\n}\n',
          solution:
            'function dijkstra(graph, source) {\n  const dist = {};\n  for (const v of Object.keys(graph)) dist[v] = Infinity;\n  dist[source] = 0;\n  const heap = [[0, source]];\n  const push = (item) => {\n    heap.push(item);\n    let i = heap.length - 1;\n    while (i > 0) {\n      const p = (i - 1) >> 1;\n      if (heap[p][0] <= heap[i][0]) break;\n      [heap[p], heap[i]] = [heap[i], heap[p]];\n      i = p;\n    }\n  };\n  const pop = () => {\n    const top = heap[0];\n    const last = heap.pop();\n    if (heap.length) {\n      heap[0] = last;\n      let i = 0;\n      for (;;) {\n        const l = 2 * i + 1;\n        const r = l + 1;\n        let m = i;\n        if (l < heap.length && heap[l][0] < heap[m][0]) m = l;\n        if (r < heap.length && heap[r][0] < heap[m][0]) m = r;\n        if (m === i) break;\n        [heap[m], heap[i]] = [heap[i], heap[m]];\n        i = m;\n      }\n    }\n    return top;\n  };\n  while (heap.length) {\n    const [d, u] = pop();\n    if (d > dist[u]) continue;\n    for (const [v, w] of graph[u]) {\n      if (d + w < dist[v]) {\n        dist[v] = d + w;\n        push([dist[v], v]);\n      }\n    }\n  }\n  return dist;\n}\n',
          tests: `
test('finds shortest distances', () => {
  const graph = {
    a: [['b', 4], ['c', 1]],
    b: [['d', 1]],
    c: [['b', 2], ['d', 5]],
    d: [],
  };
  expect(dijkstra(graph, 'a')).toEqual({ a: 0, b: 3, c: 1, d: 4 });
});

test('marks unreachable vertices with Infinity', () => {
  const graph = { a: [['b', 1]], b: [], c: [['a', 1]] };
  expect(dijkstra(graph, 'a')).toEqual({ a: 0, b: 1, c: Infinity });
});

test('prefers a longer path with a smaller total weight', () => {
  const graph = { s: [['t', 10], ['x', 1]], x: [['y', 1]], y: [['t', 1]], t: [] };
  expect(dijkstra(graph, 's').t).toBe(3);
});

test('handles zero-weight edges', () => {
  const graph = { a: [['b', 0]], b: [['c', 0]], c: [] };
  expect(dijkstra(graph, 'a')).toEqual({ a: 0, b: 0, c: 0 });
});

test('scales to a larger graph', () => {
  const graph = {};
  const n = 5000;
  for (let i = 0; i < n; i++) graph['v' + i] = [];
  let seed = 42;
  const rand = () => (seed = (seed * 48271) % 2147483647);
  for (let i = 0; i < n - 1; i++) graph['v' + i].push(['v' + (i + 1), 10]);
  for (let k = 0; k < 45000; k++) graph['v' + (rand() % n)].push(['v' + (rand() % n), 5 + (rand() % 100)]);
  const dist = dijkstra(graph, 'v0');
  expect(dist.v1).toBeLessThanOrEqual(10);
  expect(Number.isFinite(dist['v' + (n - 1)])).toBe(true);
});
`,
          hints: [
            { ru: 'Нужна min-куча пар `[distance, vertex]`. Пропускайте извлечённые записи, если `distance` больше уже известного.', en: 'You need a min-heap of `[distance, vertex]` pairs. Skip popped entries whose `distance` is larger than the known one.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'which-algorithm',
      kind: 'single',
      prompt: {
        ru: 'Нужно найти маршрут с минимальным временем в пути по дорожной сети (время на дорогах положительное). Что выбрать?',
        en: 'You need the fastest route through a road network (travel times are positive). What do you use?',
      },
      options: [
        { id: 'a', text: { ru: 'Дейкстра с очередью с приоритетом', en: 'Dijkstra with a priority queue' } },
        { id: 'b', text: { ru: 'BFS', en: 'BFS' } },
        { id: 'c', text: { ru: 'DFS', en: 'DFS' } },
        { id: 'd', text: { ru: 'Топологическая сортировка', en: 'Topological sort' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Веса разные и неотрицательные — это задача Дейкстры. BFS минимизирует число рёбер, а не сумму весов; DFS кратчайших путей не ищет; топологическая сортировка требует DAG, а дороги содержат циклы.',
        en: 'Weights differ and are non-negative, which is Dijkstra. BFS minimises the edge count, not the weight sum; DFS does not find shortest paths; topological sort needs a DAG and roads have cycles.',
      },
      difficulty: 1,
    },
    {
      id: 'heap-in-algorithms',
      kind: 'multiple',
      prompt: {
        ru: 'В каких алгоритмах естественно используется очередь с приоритетом (куча)?',
        en: 'Which algorithms naturally use a priority queue (heap)?',
      },
      options: [
        { id: 'a', text: { ru: 'Дейкстра', en: 'Dijkstra' } },
        { id: 'b', text: { ru: 'Слияние k отсортированных списков', en: 'Merging k sorted lists' } },
        { id: 'c', text: { ru: 'BFS на невзвешенном графе', en: 'BFS on an unweighted graph' } },
        { id: 'd', text: { ru: 'Пирамидальная сортировка', en: 'Heap sort' } },
      ],
      correct: ['a', 'b', 'd'],
      explanation: {
        ru: 'Дейкстра извлекает ближайшую вершину, слияние k списков — наименьшую из голов, heap sort построен на куче. BFS обходится обычной FIFO-очередью: все рёбра стоят одинаково.',
        en: 'Dijkstra extracts the closest vertex, k-way merge extracts the smallest head, and heap sort is built on a heap. BFS only needs a plain FIFO queue because all edges cost the same.',
      },
      difficulty: 2,
    },
    {
      id: 'tree-is-graph',
      kind: 'single',
      prompt: {
        ru: 'Обход дерева по уровням (level-order) — это частный случай какого алгоритма?',
        en: 'Level-order traversal of a tree is a special case of which algorithm?',
      },
      options: [
        { id: 'a', text: { ru: 'BFS', en: 'BFS' } },
        { id: 'b', text: { ru: 'DFS', en: 'DFS' } },
        { id: 'c', text: { ru: 'Дейкстры', en: 'Dijkstra' } },
        { id: 'd', text: { ru: 'Бинарного поиска', en: 'Binary search' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Дерево — граф, и обход по уровням идёт слоями через очередь, как BFS. Pre-, in- и post-order — варианты DFS.',
        en: 'A tree is a graph, and level-order goes layer by layer through a queue, exactly like BFS. Pre-, in- and post-order are DFS variants.',
      },
      difficulty: 1,
    },
    {
      id: 'ordered-structures',
      kind: 'single',
      prompt: {
        ru: 'Нужна структура, которая быстро отдаёт минимум, но не нужны ни поиск произвольного ключа, ни обход по порядку. Что проще и дешевле?',
        en: 'You need a structure that returns the minimum quickly, with no arbitrary-key lookup or ordered iteration. What is simplest and cheapest?',
      },
      options: [
        { id: 'a', text: { ru: 'Двоичная куча', en: 'Binary heap' } },
        { id: 'b', text: { ru: 'Сбалансированное BST', en: 'Balanced BST' } },
        { id: 'c', text: { ru: 'Trie', en: 'Trie' } },
        { id: 'd', text: { ru: 'Хеш-таблица', en: 'Hash table' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Куча даёт минимум за O(1) и вставку/извлечение за O(log n), живёт в массиве и проще BST. Сбалансированное дерево тоже справится, но сложнее и нужно, только если важен порядок. Хеш-таблица минимум не знает.',
        en: 'A heap gives the minimum in O(1) and push/pop in O(log n), lives in an array and is simpler than a BST. A balanced tree also works but is more complex and only needed when order matters. A hash table does not know its minimum.',
      },
      difficulty: 2,
    },
  ],
  tasks: [
    {
      id: 'merge-k-sorted',
      title: { ru: 'Слияние k отсортированных массивов', en: 'Merge k sorted arrays' },
      description: {
        ru: 'Напишите `mergeKSorted(arrays)`: на входе массив отсортированных по возрастанию массивов чисел, на выходе один отсортированный массив всех элементов. Используйте min-кучу из текущих голов массивов: `O(N log k)`, где `N` — общее число элементов. Конкатенация с последующей сортировкой не принимается.',
        en: 'Write `mergeKSorted(arrays)`: the input is an array of ascending number arrays, the output is one sorted array of all elements. Use a min-heap of the current heads: `O(N log k)` where `N` is the total element count. Concatenating and then sorting is not accepted.',
      },
      difficulty: 3,
      language: 'javascript',
      starter: 'function mergeKSorted(arrays) {\n  return [].concat(...arrays);\n}\n',
      solution:
        'function mergeKSorted(arrays) {\n  const heap = [];\n  const less = (x, y) => x[0] < y[0];\n  const push = (item) => {\n    heap.push(item);\n    let i = heap.length - 1;\n    while (i > 0) {\n      const p = (i - 1) >> 1;\n      if (!less(heap[i], heap[p])) break;\n      [heap[p], heap[i]] = [heap[i], heap[p]];\n      i = p;\n    }\n  };\n  const pop = () => {\n    const top = heap[0];\n    const last = heap.pop();\n    if (heap.length) {\n      heap[0] = last;\n      let i = 0;\n      for (;;) {\n        const l = 2 * i + 1;\n        const r = l + 1;\n        let m = i;\n        if (l < heap.length && less(heap[l], heap[m])) m = l;\n        if (r < heap.length && less(heap[r], heap[m])) m = r;\n        if (m === i) break;\n        [heap[m], heap[i]] = [heap[i], heap[m]];\n        i = m;\n      }\n    }\n    return top;\n  };\n  arrays.forEach((arr, k) => {\n    if (arr.length) push([arr[0], k, 0]);\n  });\n  const result = [];\n  while (heap.length) {\n    const [value, k, i] = pop();\n    result.push(value);\n    if (i + 1 < arrays[k].length) push([arrays[k][i + 1], k, i + 1]);\n  }\n  return result;\n}\n',
      tests: `
test('merges several arrays', () => {
  expect(mergeKSorted([[1, 4, 7], [2, 5, 8], [3, 6, 9]])).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
});

test('handles empty arrays and duplicates', () => {
  expect(mergeKSorted([[], [1, 1, 3], [], [1, 2]])).toEqual([1, 1, 1, 2, 3]);
  expect(mergeKSorted([])).toEqual([]);
});

test('handles negative numbers and uneven lengths', () => {
  expect(mergeKSorted([[-5, 0, 10, 20, 30], [-10], [15]])).toEqual([-10, -5, 0, 10, 15, 20, 30]);
});

test('does not sort the concatenation', () => {
  expect(source).not.toMatch(/\\.sort\\(/);
});
`,
      hints: [
        { ru: 'Храните в куче тройки `[value, arrayIndex, elementIndex]`; после извлечения добавляйте следующий элемент того же массива.', en: 'Keep `[value, arrayIndex, elementIndex]` triples in the heap; after a pop, push the next element of the same array.' },
      ],
    },
  ],
};
