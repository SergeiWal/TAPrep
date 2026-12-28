import type { SectionDef } from '../../../types';

export const complexityLinear: SectionDef = {
  id: 'complexity-linear',
  title: { ru: 'Сложность и линейные структуры данных', en: 'Complexity and linear data structures' },
  summary: {
    ru: 'Big-O и амортизированный анализ, массивы и связные списки, стеки, очереди, деки и хеш-таблицы.',
    en: 'Big-O and amortised analysis, arrays and linked lists, stacks, queues, deques and hash tables.',
  },
  articles: [
    {
      id: 'big-o',
      title: { ru: 'Асимптотическая сложность и амортизация', en: 'Big-O and amortised analysis' },
      summary: {
        ru: 'Как оценивать рост времени и памяти, чем отличаются O, Ω и Θ и почему push в массив стоит O(1) амортизированно.',
        en: 'How to estimate the growth of time and memory, how O, Ω and Θ differ and why array push is amortised O(1).',
      },
      sources: [
        { title: 'Big-O Cheat Sheet', url: 'https://www.bigocheatsheet.com/' },
        { title: 'MIT OCW 6.006 — Introduction to Algorithms', url: 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/' },
        { title: 'Wikipedia — Amortized analysis', url: 'https://en.wikipedia.org/wiki/Amortized_analysis' },
      ],
      quiz: [
        {
          id: 'nested-from-i',
          kind: 'single',
          prompt: {
            ru: 'Какова временная сложность?\n\n```js\nfor (let i = 0; i < n; i++) {\n  for (let j = i; j < n; j++) {\n    count++;\n  }\n}\n```',
            en: 'What is the time complexity?\n\n```js\nfor (let i = 0; i < n; i++) {\n  for (let j = i; j < n; j++) {\n    count++;\n  }\n}\n```',
          },
          options: [
            { id: 'a', text: '`O(n)`' },
            { id: 'b', text: '`O(n log n)`' },
            { id: 'c', text: '`O(n²)`' },
            { id: 'd', text: '`O(2ⁿ)`' },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Внутренний цикл делает `n + (n−1) + … + 1 = n(n+1)/2` итераций. Деление на 2 — константа, поэтому это `O(n²)`. То, что внутренний цикл короче, не делает его логарифмическим.',
            en: 'The inner loop runs `n + (n−1) + … + 1 = n(n+1)/2` times. Dividing by 2 is a constant, so this is `O(n²)`. A shrinking inner loop does not make it logarithmic.',
          },
          difficulty: 1,
        },
        {
          id: 'halving-loop',
          kind: 'single',
          prompt: {
            ru: 'Какова сложность?\n\n```js\nlet steps = 0;\nfor (let k = n; k > 1; k = Math.floor(k / 2)) steps++;\n```',
            en: 'What is the complexity?\n\n```js\nlet steps = 0;\nfor (let k = n; k > 1; k = Math.floor(k / 2)) steps++;\n```',
          },
          options: [
            { id: 'a', text: '`O(1)`' },
            { id: 'b', text: '`O(log n)`' },
            { id: 'c', text: '`O(n)`' },
            { id: 'd', text: '`O(√n)`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Каждый шаг делит `k` пополам, значит до 1 доходим примерно за `log₂ n` шагов. `O(n)` было бы при уменьшении на константу, а не в разы.',
            en: 'Each step halves `k`, so it reaches 1 in about `log₂ n` steps. `O(n)` would be the answer if `k` decreased by a constant, not by a factor.',
          },
          difficulty: 1,
        },
        {
          id: 'amortised-meaning',
          kind: 'single',
          prompt: {
            ru: 'Что означает «`push` в динамический массив стоит O(1) амортизированно»?',
            en: 'What does "`push` on a dynamic array is amortised O(1)" mean?',
          },
          options: [
            { id: 'a', text: { ru: 'Каждый отдельный `push` гарантированно выполняется за O(1)', en: 'Every single `push` is guaranteed to take O(1)' } },
            { id: 'b', text: { ru: 'Любая последовательность из `n` вызовов `push` стоит O(n) суммарно, хотя отдельный вызов может стоить O(n)', en: 'Any sequence of `n` pushes costs O(n) in total, although one push may cost O(n)' } },
            { id: 'c', text: { ru: 'В среднем по случайным входным данным `push` стоит O(1)', en: 'On average over random inputs `push` costs O(1)' } },
            { id: 'd', text: { ru: 'Массив заранее выделяет память под все элементы', en: 'The array preallocates memory for all elements' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Амортизация — гарантия на любую последовательность операций: редкие дорогие копирования при удвоении оплачиваются множеством дешёвых вставок. Это не вероятностное «в среднем по входам», и отдельный `push` при расширении стоит O(n).',
            en: 'Amortisation is a guarantee for any sequence of operations: rare expensive copies on doubling are paid for by many cheap pushes. It is not a probabilistic average over inputs, and the single push that triggers a resize costs O(n).',
          },
          difficulty: 2,
        },
        {
          id: 'constant-growth',
          kind: 'single',
          prompt: {
            ru: 'Динамический массив при заполнении увеличивает буфер не вдвое, а на 100 ячеек. Какова суммарная стоимость `n` вставок?',
            en: 'A dynamic array grows its buffer by 100 slots instead of doubling it when full. What is the total cost of `n` pushes?',
          },
          options: [
            { id: 'a', text: '`O(n)`' },
            { id: 'b', text: '`O(n log n)`' },
            { id: 'c', text: '`O(n²)`' },
            { id: 'd', text: '`O(100n)`' },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Копирования происходят на размерах 100, 200, 300, … — их `n/100`, и в сумме копируется порядка `n²/200` элементов, то есть `O(n²)`. Только рост в константное число раз даёт амортизированное O(1). `O(100n)` — это просто `O(n)` и не подходит.',
            en: 'Copies happen at sizes 100, 200, 300, … — there are `n/100` of them, copying about `n²/200` elements in total, which is `O(n²)`. Only growth by a constant factor gives amortised O(1). `O(100n)` is just `O(n)` and is wrong here.',
          },
          difficulty: 2,
        },
        {
          id: 'hidden-linear',
          kind: 'multiple',
          prompt: {
            ru: 'Какие операции над массивом `arr` длины `n` стоят `O(n)`?',
            en: 'Which operations on an array `arr` of length `n` cost `O(n)`?',
          },
          options: [
            { id: 'a', text: '`arr.includes(x)`' },
            { id: 'b', text: '`arr.shift()`' },
            { id: 'c', text: '`arr[arr.length - 1]`' },
            { id: 'd', text: '`[...arr]`' },
            { id: 'e', text: '`arr.pop()`' },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: '`includes` — линейный поиск, `shift` сдвигает все индексы, spread копирует массив. Доступ к последнему элементу и `pop` работают с концом за O(1).',
            en: '`includes` is a linear search, `shift` renumbers every index, spread copies the array. Reading the last element and `pop` work at the end in O(1).',
          },
          difficulty: 1,
        },
        {
          id: 'recursion-space',
          kind: 'single',
          prompt: {
            ru: 'Сколько дополнительной памяти использует рекурсивная функция суммы списка длины `n`?\n\n```js\nconst sum = (node) => (node ? node.value + sum(node.next) : 0);\n```',
            en: 'How much extra memory does this recursive list sum use for a list of length `n`?\n\n```js\nconst sum = (node) => (node ? node.value + sum(node.next) : 0);\n```',
          },
          options: [
            { id: 'a', text: '`O(1)`' },
            { id: 'b', text: '`O(log n)`' },
            { id: 'c', text: '`O(n)`' },
            { id: 'd', text: '`O(n²)`' },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Каждый вызов ждёт результата следующего, поэтому на стеке одновременно лежит `n` кадров — `O(n)` памяти. Явных выделений нет, но стек вызовов тоже считается. Итеративный цикл дал бы `O(1)`.',
            en: 'Each call waits for the next one, so `n` frames sit on the stack at once — `O(n)` memory. There are no explicit allocations, but the call stack counts too. An iterative loop would use `O(1)`.',
          },
          difficulty: 2,
        },
      ],
    },
    {
      id: 'arrays-linked-lists',
      title: { ru: 'Массивы и связные списки', en: 'Arrays and linked lists' },
      summary: {
        ru: 'Непрерывная память против узлов с указателями: стоимость операций, локальность кэша и приёмы со списками.',
        en: 'Contiguous memory versus nodes with pointers: operation costs, cache locality and list techniques.',
      },
      sources: [
        { title: 'MDN — Array', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array' },
        { title: 'V8 — Elements kinds', url: 'https://v8.dev/blog/elements-kinds' },
        { title: 'Wikipedia — Linked list', url: 'https://en.wikipedia.org/wiki/Linked_list' },
      ],
      quiz: [
        {
          id: 'index-cost',
          kind: 'single',
          prompt: {
            ru: 'Почему доступ к `k`-му элементу связного списка стоит `O(k)`?',
            en: 'Why does reaching the `k`-th element of a linked list cost `O(k)`?',
          },
          options: [
            { id: 'a', text: { ru: 'Узлы не лежат подряд, адрес нельзя вычислить — приходится пройти `k` указателей', en: 'Nodes are not contiguous, the address cannot be computed — you must follow `k` pointers' } },
            { id: 'b', text: { ru: 'Список хранит элементы отсортированными', en: 'The list keeps its elements sorted' } },
            { id: 'c', text: { ru: 'Каждый узел хранит хеш следующего', en: 'Each node stores the hash of the next one' } },
            { id: 'd', text: { ru: 'Список сжимает данные', en: 'The list compresses its data' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'У массива адрес элемента — `base + i · size`. У списка такой формулы нет: узлы разбросаны по куче, известна только ссылка на следующий, поэтому нужен проход.',
            en: 'An array computes the address as `base + i · size`. A list has no such formula: nodes are scattered across the heap and each one only knows the next, so you have to walk.',
          },
          difficulty: 1,
        },
        {
          id: 'doubly-remove',
          kind: 'single',
          prompt: {
            ru: 'У вас есть ссылка на произвольный узел. В какой структуре его можно удалить за `O(1)`?',
            en: 'You hold a reference to an arbitrary node. In which structure can it be removed in `O(1)`?',
          },
          options: [
            { id: 'a', text: { ru: 'Динамический массив', en: 'Dynamic array' } },
            { id: 'b', text: { ru: 'Односвязный список', en: 'Singly linked list' } },
            { id: 'c', text: { ru: 'Двусвязный список', en: 'Doubly linked list' } },
            { id: 'd', text: { ru: 'Отсортированный массив', en: 'Sorted array' } },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Узел двусвязного списка знает и предыдущего, и следующего, поэтому перешить ссылки можно сразу. В односвязном нужен предшественник, а его поиск — `O(n)`. Массивы сдвигают элементы.',
            en: 'A doubly linked node knows both neighbours, so the links can be rewired immediately. A singly linked list needs the predecessor, and finding it is `O(n)`. Arrays shift elements.',
          },
          difficulty: 1,
        },
        {
          id: 'cache-locality',
          kind: 'single',
          prompt: {
            ru: 'Обе структуры содержат миллион чисел, сумма считается за `O(n)` в обоих случаях. Почему проход по массиву обычно в разы быстрее, чем по связному списку?',
            en: 'Both structures hold a million numbers and summing is `O(n)` in both. Why is the array scan usually several times faster than the linked-list scan?',
          },
          options: [
            { id: 'a', text: { ru: 'Массив занимает непрерывную память, и процессор подгружает соседние элементы кэш-линиями', en: 'The array is contiguous, and the CPU loads neighbouring elements in cache lines' } },
            { id: 'b', text: { ru: 'У массива асимптотика лучше', en: 'The array has a better asymptotic complexity' } },
            { id: 'c', text: { ru: 'Сборщик мусора не трогает массивы', en: 'The garbage collector never touches arrays' } },
            { id: 'd', text: { ru: 'Числа в списке хранятся как строки', en: 'Numbers in a list are stored as strings' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Асимптотика одинаковая. Разницу дают константы: соседние элементы массива приходят в кэш вместе, а узлы списка разбросаны, и почти каждый переход — промах кэша.',
            en: 'The complexity is the same. The constants differ: neighbouring array elements arrive in cache together, while list nodes are scattered and almost every hop is a cache miss.',
          },
          difficulty: 2,
        },
        {
          id: 'floyd',
          kind: 'single',
          prompt: {
            ru: 'Как обнаружить цикл в односвязном списке за `O(n)` времени и `O(1)` памяти?',
            en: 'How do you detect a cycle in a singly linked list in `O(n)` time and `O(1)` memory?',
          },
          options: [
            { id: 'a', text: { ru: 'Складывать посещённые узлы в `Set`', en: 'Put visited nodes into a `Set`' } },
            { id: 'b', text: { ru: 'Два указателя: медленный на 1 шаг, быстрый на 2; если цикл есть, они встретятся', en: 'Two pointers: slow moves 1 step, fast moves 2; if there is a cycle they meet' } },
            { id: 'c', text: { ru: 'Отсортировать узлы по значению', en: 'Sort the nodes by value' } },
            { id: 'd', text: { ru: 'Пройти список рекурсивно', en: 'Walk the list recursively' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Алгоритм Флойда («черепаха и заяц»): внутри цикла быстрый указатель догоняет медленный на один узел за шаг. `Set` тоже работает, но требует `O(n)` памяти, как и рекурсия (стек).',
            en: "Floyd's algorithm (tortoise and hare): inside a cycle the fast pointer gains one node per step on the slow one. A `Set` works too but needs `O(n)` memory, and so does recursion (the stack).",
          },
          difficulty: 2,
        },
        {
          id: 'list-wins',
          kind: 'multiple',
          prompt: {
            ru: 'В каких случаях связный список оправдан?',
            en: 'When is a linked list justified?',
          },
          options: [
            { id: 'a', text: { ru: 'LRU-кэш: нужно за `O(1)` переносить узел в начало по ссылке из хеш-таблицы', en: 'An LRU cache: a node found through a hash map must move to the front in `O(1)`' } },
            { id: 'b', text: { ru: 'Частый случайный доступ по индексу', en: 'Frequent random access by index' } },
            { id: 'c', text: { ru: 'Очередь, где элементы часто вставляются и удаляются у известных узлов', en: 'A queue where items are often inserted and removed at known nodes' } },
            { id: 'd', text: { ru: 'Бинарный поиск по отсортированным данным', en: 'Binary search over sorted data' } },
          ],
          correct: ['a', 'c'],
          explanation: {
            ru: 'Список хорош, когда есть ссылки на узлы и нужны перестановки за O(1). Случайный доступ и бинарный поиск требуют индексации за O(1) — это сильная сторона массива.',
            en: 'A list pays off when you hold node references and need O(1) reordering. Random access and binary search need O(1) indexing, which is what arrays are good at.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'reverse-list',
          title: { ru: 'Разворот связного списка', en: 'Reverse a linked list' },
          description: {
            ru: 'Напишите `reverseList(head)`, которая разворачивает односвязный список из узлов `{ value, next }` **на месте** и возвращает новую голову. Пустой список (`null`) возвращается как `null`. Не создавайте новые узлы.',
            en: 'Write `reverseList(head)` that reverses a singly linked list of `{ value, next }` nodes **in place** and returns the new head. An empty list (`null`) returns `null`. Do not create new nodes.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'function reverseList(head) {\n  // your code\n}\n',
          solution:
            'function reverseList(head) {\n  let prev = null;\n  let current = head;\n  while (current) {\n    const next = current.next;\n    current.next = prev;\n    prev = current;\n    current = next;\n  }\n  return prev;\n}\n',
          tests: `
const build = (values) => values.reduceRight((next, value) => ({ value, next }), null);
const toArray = (head) => { const out = []; for (let n = head; n; n = n.next) out.push(n.value); return out; };

test('reverses several nodes', () => {
  expect(toArray(reverseList(build([1, 2, 3, 4])))).toEqual([4, 3, 2, 1]);
});

test('handles empty and single-node lists', () => {
  expect(reverseList(null)).toBeNull();
  expect(toArray(reverseList(build([7])))).toEqual([7]);
});

test('reuses the original nodes', () => {
  const head = build([1, 2, 3]);
  const tail = head.next.next;
  const reversed = reverseList(head);
  expect(reversed).toBe(tail);
  expect(head.next).toBeNull();
});
`,
          hints: [
            { ru: 'Держите три указателя: `prev`, `current` и сохранённый `next`.', en: 'Keep three pointers: `prev`, `current` and a saved `next`.' },
          ],
        },
      ],
    },
    {
      id: 'stacks-queues-deques',
      title: { ru: 'Стеки, очереди и деки', en: 'Stacks, queues and deques' },
      summary: {
        ru: 'LIFO и FIFO, стек вызовов, очередь на двух стеках, кольцевой буфер и почему `shift` медленный.',
        en: 'LIFO and FIFO, the call stack, a queue from two stacks, a ring buffer and why `shift` is slow.',
      },
      sources: [
        { title: 'MDN — Array.prototype.shift()', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/shift' },
        { title: 'Wikipedia — Circular buffer', url: 'https://en.wikipedia.org/wiki/Circular_buffer' },
        { title: 'Wikipedia — Double-ended queue', url: 'https://en.wikipedia.org/wiki/Double-ended_queue' },
      ],
      quiz: [
        {
          id: 'stack-order',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nconst s = [];\ns.push(1); s.push(2); s.pop(); s.push(3); s.push(4);\nconsole.log(s.pop(), s.pop());\n```',
            en: 'What does the code print?\n\n```js\nconst s = [];\ns.push(1); s.push(2); s.pop(); s.push(3); s.push(4);\nconsole.log(s.pop(), s.pop());\n```',
          },
          options: [
            { id: 'a', text: '`4 3`' },
            { id: 'b', text: '`1 3`' },
            { id: 'c', text: '`3 4`' },
            { id: 'd', text: '`4 1`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'После операций стек — `[1, 3, 4]`. `pop` снимает с вершины: сначала `4`, затем `3`. Порядок LIFO.',
            en: 'After the operations the stack is `[1, 3, 4]`. `pop` takes from the top: `4` first, then `3`. LIFO order.',
          },
          difficulty: 1,
        },
        {
          id: 'shift-bfs',
          kind: 'single',
          prompt: {
            ru: 'BFS по графу из `V` вершин использует массив с `push` и `shift` как очередь. Чем это плохо?',
            en: 'A BFS over a graph with `V` vertices uses an array with `push` and `shift` as its queue. What is wrong with that?',
          },
          options: [
            { id: 'a', text: { ru: 'Порядок обхода станет LIFO', en: 'The traversal order becomes LIFO' } },
            { id: 'b', text: { ru: '`shift` перенумеровывает индексы за `O(n)`, и обход в худшем случае становится квадратичным', en: '`shift` renumbers indexes in `O(n)`, so the traversal can become quadratic' } },
            { id: 'c', text: { ru: '`shift` не работает с объектами', en: '`shift` does not work with objects' } },
            { id: 'd', text: { ru: 'Ничем: `shift` стоит `O(1)`', en: 'Nothing: `shift` is `O(1)`' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Порядок остаётся FIFO, но каждый `shift` сдвигает оставшиеся элементы. На больших очередях это `O(V²)`. Решения: индекс головы, два стека или кольцевой буфер.',
            en: 'The order stays FIFO, but each `shift` moves the remaining items. With large queues that is `O(V²)`. Fixes: a head index, two stacks or a ring buffer.',
          },
          difficulty: 2,
        },
        {
          id: 'two-stacks-amortised',
          kind: 'single',
          prompt: {
            ru: 'Очередь на двух стеках перекладывает всё из `inbox` в `outbox`, когда `outbox` пуст. Почему `dequeue` стоит амортизированно `O(1)`?',
            en: 'A two-stack queue moves everything from `inbox` to `outbox` when `outbox` is empty. Why is `dequeue` amortised `O(1)`?',
          },
          options: [
            { id: 'a', text: { ru: 'Перекладывание всегда переносит один элемент', en: 'A transfer always moves one item' } },
            { id: 'b', text: { ru: 'Каждый элемент переносится из `inbox` в `outbox` не больше одного раза за жизнь', en: 'Each item moves from `inbox` to `outbox` at most once in its lifetime' } },
            { id: 'c', text: { ru: 'Стеки хранятся в хеш-таблице', en: 'The stacks are stored in a hash table' } },
            { id: 'd', text: { ru: 'Движок JS оптимизирует `pop`', en: 'The JS engine optimises `pop`' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Отдельное перекладывание может стоить `O(n)`, но каждый элемент делает максимум один `push` в `inbox`, один перенос и один `pop` из `outbox`. На `n` операций — `O(n)` работы.',
            en: 'A single transfer can cost `O(n)`, but each item does at most one push into `inbox`, one transfer and one pop from `outbox`. For `n` operations that is `O(n)` work.',
          },
          difficulty: 2,
        },
        {
          id: 'which-structure',
          kind: 'multiple',
          prompt: {
            ru: 'Какие задачи естественно решаются стеком (LIFO)?',
            en: 'Which problems are naturally solved with a stack (LIFO)?',
          },
          options: [
            { id: 'a', text: { ru: 'Проверка правильности скобок', en: 'Checking bracket balance' } },
            { id: 'b', text: { ru: 'Отмена последнего действия (undo)', en: 'Undoing the last action' } },
            { id: 'c', text: { ru: 'Обход графа в ширину', en: 'Breadth-first graph traversal' } },
            { id: 'd', text: { ru: 'Обработка задач в порядке поступления', en: 'Processing jobs in arrival order' } },
            { id: 'e', text: { ru: 'Итеративный обход в глубину', en: 'Iterative depth-first traversal' } },
          ],
          correct: ['a', 'b', 'e'],
          explanation: {
            ru: 'Скобки, undo и DFS завершают работу в порядке, обратном началу. BFS и обработка в порядке поступления — это FIFO, нужна очередь.',
            en: 'Brackets, undo and DFS finish work in reverse order of starting it. BFS and arrival-order processing are FIFO and need a queue.',
          },
          difficulty: 1,
        },
        {
          id: 'ring-buffer-index',
          kind: 'single',
          prompt: {
            ru: 'Кольцевой буфер ёмкости 8, `head = 6`, в нём 5 элементов. В какую ячейку запишет `pushBack`?',
            en: 'A ring buffer has capacity 8, `head = 6` and holds 5 items. Which slot does `pushBack` write to?',
          },
          options: [
            { id: 'a', text: '`11`' },
            { id: 'b', text: '`3`' },
            { id: 'c', text: '`5`' },
            { id: 'd', text: '`0`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Следующая ячейка — `(head + length) % capacity = (6 + 5) % 8 = 3`. Индекс `11` вышел бы за границы: кольцевой буфер заворачивает индексы по модулю.',
            en: 'The next slot is `(head + length) % capacity = (6 + 5) % 8 = 3`. Index `11` would be out of bounds: a ring buffer wraps indexes modulo the capacity.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'balanced-brackets',
          title: { ru: 'Сбалансированные скобки', en: 'Balanced brackets' },
          description: {
            ru: 'Напишите `isBalanced(text)`: вернуть `true`, если скобки `()`, `[]`, `{}` в строке правильно вложены и закрыты. Остальные символы игнорируются.',
            en: 'Write `isBalanced(text)`: return `true` if the brackets `()`, `[]`, `{}` in the string are properly nested and closed. Other characters are ignored.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'function isBalanced(text) {\n  // your code\n}\n',
          solution:
            "function isBalanced(text) {\n  const pairs = { ')': '(', ']': '[', '}': '{' };\n  const stack = [];\n  for (const char of text) {\n    if (char === '(' || char === '[' || char === '{') stack.push(char);\n    else if (char in pairs && stack.pop() !== pairs[char]) return false;\n  }\n  return stack.length === 0;\n}\n",
          tests: `
test('accepts balanced strings', () => {
  expect(isBalanced('')).toBe(true);
  expect(isBalanced('([]{})')).toBe(true);
  expect(isBalanced('fn(a[0], { b: (1 + 2) })')).toBe(true);
});

test('rejects wrong nesting', () => {
  expect(isBalanced('([)]')).toBe(false);
  expect(isBalanced('{[}]')).toBe(false);
});

test('rejects unclosed and unopened brackets', () => {
  expect(isBalanced('((')).toBe(false);
  expect(isBalanced('())')).toBe(false);
  expect(isBalanced(']')).toBe(false);
});
`,
          hints: [
            { ru: 'Кладите открывающие скобки в стек и сверяйте закрывающую с вершиной.', en: 'Push opening brackets onto a stack and compare each closing bracket with the top.' },
          ],
        },
        {
          id: 'queue-two-stacks',
          title: { ru: 'Очередь на двух стеках', en: 'Queue from two stacks' },
          description: {
            ru: 'Реализуйте `class Queue` на двух массивах, используемых только как стеки (`push`/`pop`). Методы: `enqueue(value)`, `dequeue()` (возвращает `undefined` для пустой очереди), `peek()` и геттер `size`. `shift`, `unshift` и `splice` использовать нельзя — `dequeue` должен быть амортизированно `O(1)`.',
            en: 'Implement `class Queue` on two arrays used only as stacks (`push`/`pop`). Methods: `enqueue(value)`, `dequeue()` (returns `undefined` when empty), `peek()` and a `size` getter. Do not use `shift`, `unshift` or `splice`: `dequeue` must be amortised `O(1)`.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'class Queue {\n  enqueue(value) {}\n  dequeue() {}\n  peek() {}\n  get size() { return 0; }\n}\n',
          solution:
            'class Queue {\n  #inbox = [];\n  #outbox = [];\n  enqueue(value) {\n    this.#inbox.push(value);\n  }\n  #refill() {\n    if (this.#outbox.length === 0) {\n      while (this.#inbox.length) this.#outbox.push(this.#inbox.pop());\n    }\n  }\n  dequeue() {\n    this.#refill();\n    return this.#outbox.pop();\n  }\n  peek() {\n    this.#refill();\n    return this.#outbox[this.#outbox.length - 1];\n  }\n  get size() {\n    return this.#inbox.length + this.#outbox.length;\n  }\n}\n',
          tests: `
test('keeps FIFO order', () => {
  const q = new Queue();
  q.enqueue(1); q.enqueue(2); q.enqueue(3);
  expect(q.dequeue()).toBe(1);
  expect(q.dequeue()).toBe(2);
});

test('interleaves enqueue and dequeue', () => {
  const q = new Queue();
  q.enqueue('a'); q.enqueue('b');
  expect(q.dequeue()).toBe('a');
  q.enqueue('c');
  expect(q.peek()).toBe('b');
  expect(q.size).toBe(2);
  expect(q.dequeue()).toBe('b');
  expect(q.dequeue()).toBe('c');
  expect(q.dequeue()).toBeUndefined();
  expect(q.size).toBe(0);
});

test('handles many items', () => {
  const q = new Queue();
  for (let i = 0; i < 100000; i++) q.enqueue(i);
  let sum = 0;
  while (q.size) sum += q.dequeue();
  expect(sum).toBe(4999950000);
});

test('does not use shift, unshift or splice', () => {
  expect(source).not.toMatch(/\\.(shift|unshift|splice)\\(/);
});
`,
          hints: [
            { ru: 'Перекладывайте элементы из входного стека в выходной, только когда выходной пуст.', en: 'Move items from the input stack to the output stack only when the output stack is empty.' },
          ],
        },
      ],
    },
    {
      id: 'hash-tables',
      title: { ru: 'Хеш-таблицы', en: 'Hash tables' },
      summary: {
        ru: 'Хеш-функция, коллизии (цепочки и открытая адресация), коэффициент заполнения, расширение и `Map` в JS.',
        en: 'Hash functions, collisions (chaining and open addressing), load factor, resizing and `Map` in JS.',
      },
      sources: [
        { title: 'Wikipedia — Hash table', url: 'https://en.wikipedia.org/wiki/Hash_table' },
        { title: 'MDN — Map', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map' },
        { title: 'MIT OCW 6.006 — Introduction to Algorithms', url: 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/' },
      ],
      quiz: [
        {
          id: 'load-factor',
          kind: 'single',
          prompt: {
            ru: 'В хеш-таблице 16 корзин и 12 записей. Чему равен коэффициент заполнения?',
            en: 'A hash table has 16 buckets and 12 entries. What is the load factor?',
          },
          options: [
            { id: 'a', text: '`0.75`' },
            { id: 'b', text: '`1.33`' },
            { id: 'c', text: '`12`' },
            { id: 'd', text: '`4`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Коэффициент заполнения — `n / m = 12 / 16 = 0,75`. `1,33` — обратное отношение. При пороге «больше 0,75» (как в Java `HashMap`) следующая вставка вызовет расширение.',
            en: 'The load factor is `n / m = 12 / 16 = 0.75`. `1.33` is the inverse. With a "more than 0.75" threshold (as in Java `HashMap`) the next insert triggers a resize.',
          },
          difficulty: 1,
        },
        {
          id: 'worst-case',
          kind: 'single',
          prompt: {
            ru: 'Когда поиск в хеш-таблице с цепочками деградирует до `O(n)`?',
            en: 'When does a lookup in a chained hash table degrade to `O(n)`?',
          },
          options: [
            { id: 'a', text: { ru: 'Когда много ключей попадают в одну корзину из-за плохого или атакованного хеша', en: 'When many keys land in one bucket because of a poor or attacked hash' } },
            { id: 'b', text: { ru: 'Когда ключи — строки', en: 'When the keys are strings' } },
            { id: 'c', text: { ru: 'Сразу после расширения таблицы', en: 'Right after the table resizes' } },
            { id: 'd', text: { ru: 'Никогда, поиск всегда `O(1)`', en: 'Never, lookup is always `O(1)`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'O(1) — среднее значение при равномерном хеше. Если все ключи сталкиваются, поиск проходит всю цепочку. После расширения цепочки как раз становятся короче.',
            en: 'O(1) is an average under a uniform hash. If all keys collide, a lookup walks the whole chain. After a resize chains actually get shorter.',
          },
          difficulty: 1,
        },
        {
          id: 'rehash-why',
          kind: 'single',
          prompt: {
            ru: 'Почему при расширении хеш-таблицы нельзя просто скопировать корзины в новый массив по тем же индексам?',
            en: 'Why can a resizing hash table not just copy the buckets to the same indexes in the new array?',
          },
          options: [
            { id: 'a', text: { ru: 'Индекс равен `hash(key) mod m`, а `m` изменилось — ключи должны оказаться в других корзинах', en: 'The index is `hash(key) mod m` and `m` changed, so keys belong in different buckets' } },
            { id: 'b', text: { ru: 'Хеш-функция меняется при каждом расширении', en: 'The hash function changes on every resize' } },
            { id: 'c', text: { ru: 'Старые корзины удаляет сборщик мусора', en: 'The garbage collector deletes the old buckets' } },
            { id: 'd', text: { ru: 'Можно, так и делают', en: 'It can; that is how it is done' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Номер корзины зависит от их количества. Если не перехешировать, поиск после расширения будет вычислять новый индекс и не находить ключи, лежащие по старому.',
            en: 'The bucket number depends on the bucket count. Without rehashing, lookups after the resize compute the new index and miss keys stored under the old one.',
          },
          difficulty: 2,
        },
        {
          id: 'chaining-vs-open',
          kind: 'multiple',
          prompt: {
            ru: 'Какие утверждения об открытой адресации верны?',
            en: 'Which statements about open addressing are true?',
          },
          options: [
            { id: 'a', text: { ru: 'Записи хранятся прямо в массиве, при коллизии ищется другая ячейка', en: 'Entries live in the array itself; a collision probes another slot' } },
            { id: 'b', text: { ru: 'Коэффициент заполнения должен оставаться меньше 1', en: 'The load factor must stay below 1' } },
            { id: 'c', text: { ru: 'Удаление обычно требует надгробий (tombstones)', en: 'Deletion usually needs tombstones' } },
            { id: 'd', text: { ru: 'Каждая корзина хранит связный список', en: 'Each bucket holds a linked list' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'В открытой адресации всё лежит в массиве, поэтому записей не может быть больше ячеек, а удаление без надгробий оборвёт цепочку проб. Списки в корзинах — это метод цепочек.',
            en: 'With open addressing everything is in the array, so there cannot be more entries than slots, and deleting without tombstones breaks probe sequences. Lists in buckets are separate chaining.',
          },
          difficulty: 2,
        },
        {
          id: 'map-vs-object',
          kind: 'multiple',
          prompt: {
            ru: 'Что верно для `Map` по сравнению с обычным объектом-словарём?',
            en: 'What is true of `Map` compared with a plain object used as a dictionary?',
          },
          options: [
            { id: 'a', text: { ru: 'Ключом может быть объект, сравнение по ссылке', en: 'A key can be an object, compared by reference' } },
            { id: 'b', text: { ru: "Ключи `1` и `'1'` различаются", en: "Keys `1` and `'1'` are different" } },
            { id: 'c', text: { ru: 'Обход идёт в порядке вставки', en: 'Iteration follows insertion order' } },
            { id: 'd', text: { ru: 'Два объекта `{ a: 1 }` с одинаковым содержимым считаются одним ключом', en: 'Two `{ a: 1 }` objects with the same content are the same key' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: '`Map` сравнивает ключи по SameValueZero: объекты — по ссылке, числа и строки не смешиваются, порядок обхода — порядок вставки. Объекты с одинаковым содержимым — разные ключи.',
            en: '`Map` compares keys with SameValueZero: objects by reference, numbers and strings are not mixed, iteration order is insertion order. Objects with equal content are different keys.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'two-sum',
          title: { ru: 'Two Sum за O(n)', en: 'Two Sum in O(n)' },
          description: {
            ru: 'Напишите `twoSum(nums, target)`: вернуть индексы `[i, j]` (`i < j`) двух элементов, сумма которых равна `target`, или `null`, если пары нет. Если пар несколько, верните пару с минимальным `j`, а при равных `j` — с минимальным `i`. Решение должно работать за `O(n)`: на массиве из 50 000 элементов квадратичный перебор не уложится в лимит.',
            en: 'Write `twoSum(nums, target)`: return the indexes `[i, j]` (`i < j`) of two elements that add up to `target`, or `null` if there is no pair. If several pairs exist, return the one with the smallest `j`, and for equal `j` the smallest `i`. The solution must be `O(n)`: on a 50 000-element array a quadratic scan will not fit the time limit.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'function twoSum(nums, target) {\n  // your code\n}\n',
          solution:
            'function twoSum(nums, target) {\n  const indexByValue = new Map();\n  for (let j = 0; j < nums.length; j++) {\n    const i = indexByValue.get(target - nums[j]);\n    if (i !== undefined) return [i, j];\n    if (!indexByValue.has(nums[j])) indexByValue.set(nums[j], j);\n  }\n  return null;\n}\n',
          tests: `
test('finds a pair', () => {
  expect(twoSum([2, 7, 11, 15], 9)).toEqual([0, 1]);
  expect(twoSum([3, 2, 4], 6)).toEqual([1, 2]);
});

test('handles duplicates and negatives', () => {
  expect(twoSum([3, 3], 6)).toEqual([0, 1]);
  expect(twoSum([-1, 6, -4, 8], 4)).toEqual([2, 3]);
});

test('returns null without a pair', () => {
  expect(twoSum([1, 2, 3], 100)).toBeNull();
});

test('returns the pair with the smallest j', () => {
  expect(twoSum([1, 4, 3, 2], 5)).toEqual([0, 1]);
  expect(twoSum([3, 1, 4, 2], 5)).toEqual([1, 2]);
});

test('is linear on a large input', () => {
  const nums = Array.from({ length: 50000 }, (_, i) => i * 2);
  const started = Date.now();
  expect(twoSum(nums, 1)).toBeNull();
  expect(Date.now() - started).toBeLessThan(1000);
});
`,
          hints: [
            { ru: 'Для каждого элемента ищите в `Map` его «дополнение» `target - x` среди уже просмотренных.', en: 'For each element look up its complement `target - x` among the already seen values in a `Map`.' },
          ],
        },
        {
          id: 'chained-hash-map',
          title: { ru: 'Хеш-таблица с цепочками', en: 'Hash map with chaining' },
          description: {
            ru: 'Реализуйте `class HashMap` со строковыми ключами без `Map`/`Set` и без объекта-словаря для хранения записей. Конструктор `new HashMap(capacity = 8)`. Методы: `set(key, value)`, `get(key)` (`undefined` при отсутствии), `has(key)`, `delete(key)` (возвращает `true`, если ключ был), геттеры `size` и `capacity` (число корзин). Коллизии — методом цепочек (массив записей в корзине). Когда после вставки `size / capacity > 0.75`, удвойте число корзин и перехешируйте записи.',
            en: 'Implement `class HashMap` with string keys, without `Map`/`Set` and without a plain object as the entry store. Constructor `new HashMap(capacity = 8)`. Methods: `set(key, value)`, `get(key)` (`undefined` when absent), `has(key)`, `delete(key)` (returns `true` if the key existed), getters `size` and `capacity` (the bucket count). Handle collisions with separate chaining (an array of entries per bucket). When `size / capacity > 0.75` after an insert, double the bucket count and rehash the entries.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'class HashMap {\n  constructor(capacity = 8) {}\n  set(key, value) {}\n  get(key) {}\n  has(key) { return false; }\n  delete(key) { return false; }\n  get size() { return 0; }\n  get capacity() { return 8; }\n}\n',
          solution:
            'class HashMap {\n  #buckets;\n  #size = 0;\n  constructor(capacity = 8) {\n    this.#buckets = Array.from({ length: capacity }, () => []);\n  }\n  #hash(key) {\n    let h = 0;\n    for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;\n    return h;\n  }\n  #bucket(key) {\n    return this.#buckets[this.#hash(key) % this.#buckets.length];\n  }\n  set(key, value) {\n    const bucket = this.#bucket(key);\n    const entry = bucket.find((e) => e[0] === key);\n    if (entry) {\n      entry[1] = value;\n      return;\n    }\n    bucket.push([key, value]);\n    this.#size++;\n    if (this.#size / this.#buckets.length > 0.75) this.#resize();\n  }\n  #resize() {\n    const entries = this.#buckets.flat();\n    this.#buckets = Array.from({ length: this.#buckets.length * 2 }, () => []);\n    for (const entry of entries) this.#bucket(entry[0]).push(entry);\n  }\n  get(key) {\n    const entry = this.#bucket(key).find((e) => e[0] === key);\n    return entry ? entry[1] : undefined;\n  }\n  has(key) {\n    return this.#bucket(key).some((e) => e[0] === key);\n  }\n  delete(key) {\n    const bucket = this.#bucket(key);\n    const index = bucket.findIndex((e) => e[0] === key);\n    if (index === -1) return false;\n    bucket[index] = bucket[bucket.length - 1];\n    bucket.pop();\n    this.#size--;\n    return true;\n  }\n  get size() {\n    return this.#size;\n  }\n  get capacity() {\n    return this.#buckets.length;\n  }\n}\n',
          tests: `
test('stores, updates and reads values', () => {
  const map = new HashMap();
  map.set('a', 1);
  map.set('b', 2);
  map.set('a', 3);
  expect(map.get('a')).toBe(3);
  expect(map.get('b')).toBe(2);
  expect(map.get('zzz')).toBeUndefined();
  expect(map.size).toBe(2);
});

test('deletes keys', () => {
  const map = new HashMap();
  map.set('x', 1);
  expect(map.delete('x')).toBe(true);
  expect(map.delete('x')).toBe(false);
  expect(map.has('x')).toBe(false);
  expect(map.size).toBe(0);
});

test('resizes when the load factor exceeds 0.75', () => {
  const map = new HashMap(8);
  for (let i = 0; i < 6; i++) map.set('k' + i, i);
  expect(map.capacity).toBe(8);
  map.set('k6', 6);
  expect(map.capacity).toBe(16);
  for (let i = 0; i < 7; i++) expect(map.get('k' + i)).toBe(i);
});

test('keeps all entries through many resizes', () => {
  const map = new HashMap(2);
  for (let i = 0; i < 1000; i++) map.set('key-' + i, i * i);
  expect(map.size).toBe(1000);
  expect(map.capacity).toBeGreaterThanOrEqual(1000 / 0.75);
  for (let i = 0; i < 1000; i += 37) expect(map.get('key-' + i)).toBe(i * i);
});

test('does not delegate to Map or Set', () => {
  expect(source).not.toMatch(/new (Map|Set|WeakMap)\\b/);
});
`,
          hints: [
            { ru: 'Индекс корзины — неотрицательный хеш строки по модулю числа корзин; при расширении заново разложите все записи.', en: 'The bucket index is a non-negative string hash modulo the bucket count; on resize redistribute every entry.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'lru-structures',
      kind: 'single',
      prompt: {
        ru: 'Какое сочетание структур даёт LRU-кэшу `get` и `put` за `O(1)`?',
        en: 'Which combination of structures gives an LRU cache `O(1)` `get` and `put`?',
      },
      options: [
        { id: 'a', text: { ru: 'Хеш-таблица + двусвязный список', en: 'Hash table + doubly linked list' } },
        { id: 'b', text: { ru: 'Отсортированный массив + бинарный поиск', en: 'Sorted array + binary search' } },
        { id: 'c', text: { ru: 'Хеш-таблица + массив с `splice`', en: 'Hash table + array with `splice`' } },
        { id: 'd', text: { ru: 'Стек + очередь', en: 'Stack + queue' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Хеш-таблица находит узел по ключу за O(1), двусвязный список переносит его в начало и вытесняет хвост за O(1). Массив со `splice` делает перестановку за O(n).',
        en: 'The hash table finds the node by key in O(1); the doubly linked list moves it to the front and evicts the tail in O(1). An array with `splice` reorders in O(n).',
      },
      difficulty: 2,
    },
    {
      id: 'amortised-family',
      kind: 'multiple',
      prompt: {
        ru: 'У каких операций стоимость O(1) именно амортизированная (отдельный вызов может стоить O(n))?',
        en: 'Which operations are O(1) only in the amortised sense (a single call may cost O(n))?',
      },
      options: [
        { id: 'a', text: { ru: '`push` в динамический массив', en: '`push` onto a dynamic array' } },
        { id: 'b', text: { ru: '`dequeue` в очереди на двух стеках', en: '`dequeue` on a two-stack queue' } },
        { id: 'c', text: { ru: 'Вставка в хеш-таблицу с удвоением при превышении коэффициента заполнения', en: 'Insert into a hash table that doubles on a load-factor threshold' } },
        { id: 'd', text: { ru: 'Вставка в начало связного списка', en: 'Insert at the head of a linked list' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Удвоение массива, перекладывание стеков и перехеширование изредка стоят O(n), но раскладываются на множество дешёвых операций. Вставка в голову списка — честное O(1) каждый раз.',
        en: 'Array doubling, stack transfer and rehashing occasionally cost O(n) but spread over many cheap operations. Inserting at a list head is a true O(1) every time.',
      },
      difficulty: 2,
    },
    {
      id: 'pick-structure',
      kind: 'single',
      prompt: {
        ru: 'Нужно хранить множество посещённых клеток сетки `(x, y)` и проверять принадлежность. Что выбрать в JS?',
        en: 'You need a set of visited grid cells `(x, y)` with membership checks. What do you use in JS?',
      },
      options: [
        { id: 'a', text: { ru: '`Set` строковых ключей вида `x + "," + y`', en: 'A `Set` of string keys like `x + "," + y`' } },
        { id: 'b', text: { ru: '`Set` объектов `{ x, y }`', en: 'A `Set` of `{ x, y }` objects' } },
        { id: 'c', text: { ru: 'Массив пар с `includes`', en: 'An array of pairs with `includes`' } },
        { id: 'd', text: { ru: 'Связный список клеток', en: 'A linked list of cells' } },
      ],
      correct: ['a'],
      explanation: {
        ru: '`Set` сравнивает объекты по ссылке, поэтому новый `{ x, y }` никогда не найдётся. Строковый ключ сравнивается по значению и даёт O(1) в среднем. Массив и список — O(n) на проверку.',
        en: '`Set` compares objects by reference, so a new `{ x, y }` is never found. A string key compares by value and gives O(1) on average. An array or a list costs O(n) per check.',
      },
      difficulty: 1,
    },
    {
      id: 'queue-impl-costs',
      kind: 'single',
      prompt: {
        ru: 'Какая реализация очереди даёт честное (не амортизированное) `O(1)` на `enqueue` и `dequeue`, пока не нужно расширение?',
        en: 'Which queue implementation gives a true (not amortised) `O(1)` for `enqueue` and `dequeue` as long as no resize is needed?',
      },
      options: [
        { id: 'a', text: { ru: 'Кольцевой буфер', en: 'Ring buffer' } },
        { id: 'b', text: { ru: 'Массив с `push` и `shift`', en: 'Array with `push` and `shift`' } },
        { id: 'c', text: { ru: 'Два стека', en: 'Two stacks' } },
        { id: 'd', text: { ru: 'Отсортированный массив', en: 'Sorted array' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Кольцевой буфер меняет только индексы `head` и `tail`, ничего не сдвигая. Два стека дают O(1) лишь амортизированно, `shift` стоит O(n).',
        en: 'A ring buffer only moves the `head` and `tail` indexes and shifts nothing. Two stacks give O(1) only amortised, and `shift` is O(n).',
      },
      difficulty: 2,
    },
  ],
  tasks: [
    {
      id: 'lru-cache',
      title: { ru: 'LRU-кэш', en: 'LRU cache' },
      description: {
        ru: 'Реализуйте `class LRUCache` с конструктором `new LRUCache(capacity)` и методами `get(key)` (значение или `-1`, обращение делает ключ самым свежим) и `put(key, value)` (вставка или обновление; обновление тоже делает ключ свежим; при превышении ёмкости вытесняется давно не использованный ключ). Обе операции — `O(1)`: хеш-таблица плюс двусвязный список или `Map` с его порядком вставки.',
        en: 'Implement `class LRUCache` with a `new LRUCache(capacity)` constructor and methods `get(key)` (the value or `-1`; access makes the key most recent) and `put(key, value)` (insert or update; an update also makes the key most recent; when capacity is exceeded the least recently used key is evicted). Both operations are `O(1)`: a hash table plus a doubly linked list, or a `Map` and its insertion order.',
      },
      difficulty: 2,
      language: 'javascript',
      starter: 'class LRUCache {\n  constructor(capacity) {\n    this.capacity = capacity;\n    this.items = new Map();\n  }\n  get(key) {\n    return this.items.has(key) ? this.items.get(key) : -1;\n  }\n  put(key, value) {\n    this.items.set(key, value);\n  }\n}\n',
      solution:
        'class LRUCache {\n  constructor(capacity) {\n    this.capacity = capacity;\n    this.items = new Map();\n  }\n  get(key) {\n    if (!this.items.has(key)) return -1;\n    const value = this.items.get(key);\n    this.items.delete(key);\n    this.items.set(key, value);\n    return value;\n  }\n  put(key, value) {\n    if (this.items.has(key)) this.items.delete(key);\n    this.items.set(key, value);\n    if (this.items.size > this.capacity) {\n      this.items.delete(this.items.keys().next().value);\n    }\n  }\n}\n',
      tests: `
test('evicts the least recently used key', () => {
  const cache = new LRUCache(2);
  cache.put(1, 'a');
  cache.put(2, 'b');
  cache.put(3, 'c');
  expect(cache.get(1)).toBe(-1);
  expect(cache.get(2)).toBe('b');
  expect(cache.get(3)).toBe('c');
});

test('get refreshes a key', () => {
  const cache = new LRUCache(2);
  cache.put(1, 1);
  cache.put(2, 2);
  cache.get(1);
  cache.put(3, 3);
  expect(cache.get(2)).toBe(-1);
  expect(cache.get(1)).toBe(1);
});

test('put on an existing key updates and refreshes it', () => {
  const cache = new LRUCache(2);
  cache.put('a', 1);
  cache.put('b', 2);
  cache.put('a', 10);
  cache.put('c', 3);
  expect(cache.get('a')).toBe(10);
  expect(cache.get('b')).toBe(-1);
});

test('capacity 1', () => {
  const cache = new LRUCache(1);
  cache.put('x', 1);
  cache.put('y', 2);
  expect(cache.get('x')).toBe(-1);
  expect(cache.get('y')).toBe(2);
});
`,
      hints: [
        { ru: '`Map` обходит ключи в порядке вставки: удалите и снова вставьте ключ, чтобы сделать его самым свежим; первый ключ — кандидат на вытеснение.', en: '`Map` iterates keys in insertion order: delete and re-insert a key to make it most recent; the first key is the eviction candidate.' },
      ],
    },
  ],
};
