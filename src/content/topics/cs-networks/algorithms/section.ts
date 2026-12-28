import type { SectionDef } from '../../../types';

export const algorithms: SectionDef = {
  id: 'algorithms',
  title: { ru: 'Сортировка, поиск и алгоритмические приёмы', en: 'Sorting, searching and techniques' },
  summary: {
    ru: 'Сортировки и устойчивость, бинарный поиск, рекурсия и динамическое программирование, два указателя, скользящее окно и битовые операции.',
    en: 'Sorting and stability, binary search, recursion and dynamic programming, two pointers, sliding windows and bit manipulation.',
  },
  articles: [
    {
      id: 'sorting',
      title: { ru: 'Сортировки', en: 'Sorting' },
      summary: {
        ru: 'Quicksort, слияние, пирамидальная, нижняя граница Ω(n log n), устойчивость и ловушки `Array.prototype.sort`.',
        en: 'Quicksort, merge sort, heap sort, the Ω(n log n) bound, stability and `Array.prototype.sort` gotchas.',
      },
      sources: [
        { title: 'MDN — Array.prototype.sort()', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort' },
        { title: 'V8 — Getting things sorted in V8', url: 'https://v8.dev/blog/array-sort' },
        { title: 'Big-O Cheat Sheet', url: 'https://www.bigocheatsheet.com/' },
      ],
      quiz: [
        {
          id: 'default-sort',
          kind: 'single',
          prompt: {
            ru: 'Что вернёт код?\n\n```js\n[10, 9, 1, 100].sort();\n```',
            en: 'What does this return?\n\n```js\n[10, 9, 1, 100].sort();\n```',
          },
          options: [
            { id: 'a', text: '`[1, 9, 10, 100]`' },
            { id: 'b', text: '`[1, 10, 100, 9]`' },
            { id: 'c', text: '`[100, 10, 9, 1]`' },
            { id: 'd', text: '`[10, 9, 1, 100]`' },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Без компаратора элементы сравниваются как строки: `"1" < "10" < "100" < "9"`. Для числовой сортировки нужен `(a, b) => a - b`.',
            en: 'Without a comparator elements are compared as strings: `"1" < "10" < "100" < "9"`. Numeric sorting needs `(a, b) => a - b`.',
          },
          difficulty: 1,
        },
        {
          id: 'quicksort-worst',
          kind: 'single',
          prompt: {
            ru: 'Quicksort всегда берёт первый элемент опорным. На каком входе он работает за `O(n²)`?',
            en: 'A quicksort always uses the first element as the pivot. On which input does it run in `O(n²)`?',
          },
          options: [
            { id: 'a', text: { ru: 'На уже отсортированном массиве', en: 'An already sorted array' } },
            { id: 'b', text: { ru: 'На случайном массиве', en: 'A random array' } },
            { id: 'c', text: { ru: 'На массиве из двух элементов', en: 'A two-element array' } },
            { id: 'd', text: { ru: 'Ни на каком: quicksort всегда `O(n log n)`', en: 'None: quicksort is always `O(n log n)`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'На отсортированном массиве первый элемент — минимум, и разбиение каждый раз отщепляет один элемент: глубина `n`, работа `O(n²)`. Случайный опорный или медиана трёх делают такой случай маловероятным.',
            en: 'On sorted input the first element is the minimum, so each partition splits off one element: depth `n`, work `O(n²)`. A random pivot or median-of-three makes this case unlikely.',
          },
          difficulty: 1,
        },
        {
          id: 'stable-sorts',
          kind: 'multiple',
          prompt: {
            ru: 'Какие сортировки устойчивы в своей стандартной реализации?',
            en: 'Which sorts are stable in their standard implementation?',
          },
          options: [
            { id: 'a', text: { ru: 'Слиянием', en: 'Merge sort' } },
            { id: 'b', text: { ru: 'Вставками', en: 'Insertion sort' } },
            { id: 'c', text: { ru: 'Пирамидальная', en: 'Heap sort' } },
            { id: 'd', text: { ru: 'Быстрая (с разбиением на месте)', en: 'Quicksort (in-place partition)' } },
            { id: 'e', text: '`Array.prototype.sort` (ES2019+)' },
          ],
          correct: ['a', 'b', 'e'],
          explanation: {
            ru: 'Слияние (при равенстве берёт из левой части) и вставки сохраняют порядок равных. С ES2019 спецификация требует устойчивости от `Array.prototype.sort`. Пирамидальная и быстрая с разбиением на месте переставляют равные элементы.',
            en: 'Merge sort (taking from the left on ties) and insertion sort keep equal elements in order. Since ES2019 the spec requires `Array.prototype.sort` to be stable. Heap sort and in-place quicksort reorder equal elements.',
          },
          difficulty: 2,
        },
        {
          id: 'lower-bound',
          kind: 'single',
          prompt: {
            ru: 'Почему сортировка подсчётом может работать быстрее `O(n log n)`?',
            en: 'Why can counting sort beat `O(n log n)`?',
          },
          options: [
            { id: 'a', text: { ru: 'Она не сравнивает элементы, а использует их значения как индексы в небольшом диапазоне', en: 'It does not compare elements; it uses their values as indexes in a small range' } },
            { id: 'b', text: { ru: 'Она использует несколько потоков', en: 'It uses multiple threads' } },
            { id: 'c', text: { ru: 'Нижняя граница Ω(n log n) верна только для связных списков', en: 'The Ω(n log n) bound only applies to linked lists' } },
            { id: 'd', text: { ru: 'Она сортирует только уже почти отсортированные данные', en: 'It only sorts nearly sorted data' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Граница Ω(n log n) касается сортировок сравнением. Подсчёт опирается на структуру ключей (целые из `[0, k)`) и работает за `O(n + k)`. При огромном `k` выигрыш исчезает.',
            en: 'The Ω(n log n) bound is for comparison sorts. Counting sort relies on key structure (integers in `[0, k)`) and runs in `O(n + k)`. With a huge `k` the advantage disappears.',
          },
          difficulty: 2,
        },
        {
          id: 'bad-comparator',
          kind: 'single',
          prompt: {
            ru: 'Что не так с компаратором?\n\n```js\nusers.sort((a, b) => a.age > b.age);\n```',
            en: 'What is wrong with this comparator?\n\n```js\nusers.sort((a, b) => a.age > b.age);\n```',
          },
          options: [
            { id: 'a', text: { ru: 'Он возвращает булево значение: `false` приводится к 0 («равны»), и порядок становится непредсказуемым', en: 'It returns a boolean: `false` becomes 0 ("equal"), so the order becomes unpredictable' } },
            { id: 'b', text: { ru: 'Ничего, это корректная сортировка по возрасту', en: 'Nothing, it sorts by age correctly' } },
            { id: 'c', text: { ru: 'Он сортирует по убыванию', en: 'It sorts in descending order' } },
            { id: 'd', text: { ru: '`sort` не принимает функции', en: '`sort` does not accept functions' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Компаратор должен возвращать отрицательное, ноль или положительное число. `true`/`false` дают 1/0 и никогда — отрицательное значение, так что алгоритм получает противоречивые ответы. Правильно: `a.age - b.age`.',
            en: 'A comparator must return a negative, zero or positive number. `true`/`false` become 1/0 and never negative, so the algorithm gets inconsistent answers. Correct: `a.age - b.age`.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'stable-merge-sort',
          title: { ru: 'Устойчивая сортировка слиянием', en: 'Stable merge sort' },
          description: {
            ru: 'Напишите `mergeSort(arr, compare = (a, b) => a - b)`: вернуть **новый** отсортированный массив, не меняя исходный. Сортировка должна быть устойчивой: элементы, для которых `compare` возвращает 0, сохраняют исходный порядок. Встроенный `sort`/`toSorted` использовать нельзя.',
            en: 'Write `mergeSort(arr, compare = (a, b) => a - b)`: return a **new** sorted array without changing the input. The sort must be stable: elements for which `compare` returns 0 keep their original order. Do not use the built-in `sort`/`toSorted`.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function mergeSort(arr, compare = (a, b) => a - b) {\n  // your code\n  return arr;\n}\n',
          solution:
            'function mergeSort(arr, compare = (a, b) => a - b) {\n  if (arr.length <= 1) return arr.slice();\n  const mid = arr.length >> 1;\n  const left = mergeSort(arr.slice(0, mid), compare);\n  const right = mergeSort(arr.slice(mid), compare);\n  const out = [];\n  let i = 0;\n  let j = 0;\n  while (i < left.length && j < right.length) {\n    out.push(compare(left[i], right[j]) <= 0 ? left[i++] : right[j++]);\n  }\n  while (i < left.length) out.push(left[i++]);\n  while (j < right.length) out.push(right[j++]);\n  return out;\n}\n',
          tests: `
test('sorts numbers', () => {
  expect(mergeSort([5, -1, 3, 3, 0, 10, 2])).toEqual([-1, 0, 2, 3, 3, 5, 10]);
  expect(mergeSort([])).toEqual([]);
});

test('does not mutate the input', () => {
  const input = [3, 1, 2];
  const output = mergeSort(input);
  expect(input).toEqual([3, 1, 2]);
  expect(output).not.toBe(input);
});

test('is stable', () => {
  const items = [
    { k: 2, id: 'a' }, { k: 1, id: 'b' }, { k: 2, id: 'c' },
    { k: 1, id: 'd' }, { k: 0, id: 'e' }, { k: 2, id: 'f' },
  ];
  const sorted = mergeSort(items, (x, y) => x.k - y.k);
  expect(sorted.map((x) => x.id).join('')).toBe('ebdacf');
});

test('uses the comparator for descending order', () => {
  expect(mergeSort([1, 4, 2], (a, b) => b - a)).toEqual([4, 2, 1]);
});

test('does not call the built-in sort', () => {
  expect(source).not.toMatch(/\\.(sort|toSorted)\\(/);
});
`,
          hints: [
            { ru: 'При слиянии на равенстве (`compare <= 0`) берите элемент из левой половины — это и даёт устойчивость.', en: 'When merging, take from the left half on ties (`compare <= 0`): that is what makes it stable.' },
          ],
        },
      ],
    },
    {
      id: 'binary-search',
      title: { ru: 'Бинарный поиск', en: 'Binary search' },
      summary: {
        ru: 'Инварианты, нижняя и верхняя граница, поиск по ответу и повёрнутый массив.',
        en: 'Invariants, lower and upper bound, search on the answer and the rotated array.',
      },
      sources: [
        { title: 'Wikipedia — Binary search algorithm', url: 'https://en.wikipedia.org/wiki/Binary_search_algorithm' },
        { title: 'cppreference — std::lower_bound', url: 'https://en.cppreference.com/w/cpp/algorithm/lower_bound' },
        { title: 'Git — git-bisect', url: 'https://git-scm.com/docs/git-bisect' },
      ],
      quiz: [
        {
          id: 'lower-bound-result',
          kind: 'single',
          prompt: {
            ru: 'Что вернёт `lowerBound([1, 3, 3, 3, 7], 3)` (первый индекс с `arr[i] >= x`)?',
            en: 'What does `lowerBound([1, 3, 3, 3, 7], 3)` return (the first index with `arr[i] >= x`)?',
          },
          options: [
            { id: 'a', text: '`1`' },
            { id: 'b', text: '`2`' },
            { id: 'c', text: '`3`' },
            { id: 'd', text: '`4`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Первый элемент, не меньший 3, стоит на индексе 1. Верхняя граница (`> 3`) дала бы 4, и `4 - 1 = 3` — количество троек.',
            en: 'The first element not less than 3 is at index 1. The upper bound (`> 3`) would be 4, and `4 - 1 = 3` is the count of threes.',
          },
          difficulty: 1,
        },
        {
          id: 'infinite-loop',
          kind: 'single',
          prompt: {
            ru: 'Почему этот цикл может не завершиться?\n\n```js\nwhile (lo < hi) {\n  const mid = Math.floor((lo + hi) / 2);\n  if (ok(mid)) hi = mid - 1;\n  else lo = mid;\n}\n```',
            en: 'Why can this loop run forever?\n\n```js\nwhile (lo < hi) {\n  const mid = Math.floor((lo + hi) / 2);\n  if (ok(mid)) hi = mid - 1;\n  else lo = mid;\n}\n```',
          },
          options: [
            { id: 'a', text: { ru: 'При `hi = lo + 1` середина равна `lo`, и `lo = mid` не меняет диапазон', en: 'With `hi = lo + 1` the middle equals `lo`, and `lo = mid` does not shrink the range' } },
            { id: 'b', text: { ru: '`Math.floor` возвращает дробь', en: '`Math.floor` returns a fraction' } },
            { id: 'c', text: { ru: 'Условие должно быть `lo <= hi`', en: 'The condition must be `lo <= hi`' } },
            { id: 'd', text: { ru: 'Цикл всегда завершается', en: 'The loop always terminates' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Середина округляется вниз, поэтому на двух элементах `mid === lo`. Ветка `lo = mid` ничего не меняет — бесконечный цикл. Правило: если середина округляется вниз, левая граница должна двигаться на `mid + 1`.',
            en: 'The middle rounds down, so with two elements `mid === lo`. The `lo = mid` branch changes nothing: an infinite loop. Rule: if the middle rounds down, the left bound must move to `mid + 1`.',
          },
          difficulty: 2,
        },
        {
          id: 'search-on-answer',
          kind: 'single',
          prompt: {
            ru: 'Нужна минимальная скорость `k`, при которой все задания успевают за `h` часов, а время работы не растёт с ростом `k`. Как найти `k` эффективно?',
            en: 'You need the minimum speed `k` at which all jobs finish within `h` hours, and the total time never grows as `k` grows. How do you find `k` efficiently?',
          },
          options: [
            { id: 'a', text: { ru: 'Бинарный поиск по `k`: предикат «успеваем» монотонен', en: 'Binary search over `k`: the predicate "finishes in time" is monotonic' } },
            { id: 'b', text: { ru: 'Перебрать все `k` от 1 до максимума', en: 'Try every `k` from 1 to the maximum' } },
            { id: 'c', text: { ru: 'Отсортировать задания и взять медиану', en: 'Sort the jobs and take the median' } },
            { id: 'd', text: { ru: 'Жадно брать самое большое задание', en: 'Greedily take the largest job' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Если скорость `k` подходит, подходит и любая большая — предикат монотонен, поэтому первое подходящее `k` находится бинарным поиском за `O(n log max)`. Перебор работает, но за `O(n · max)`.',
            en: 'If speed `k` works, every larger speed works, so the predicate is monotonic and the first working `k` is found by binary search in `O(n log max)`. Trying every `k` works but costs `O(n · max)`.',
          },
          difficulty: 2,
        },
        {
          id: 'requirements',
          kind: 'multiple',
          prompt: {
            ru: 'Какие условия нужны для бинарного поиска значения в массиве?',
            en: 'What is required to binary search a value in an array?',
          },
          options: [
            { id: 'a', text: { ru: 'Массив отсортирован по тому же ключу и порядку, что и сравнение', en: 'The array is sorted by the same key and order as the comparison' } },
            { id: 'b', text: { ru: 'Доступ по индексу за `O(1)`', en: '`O(1)` access by index' } },
            { id: 'c', text: { ru: 'Отсутствие дубликатов', en: 'No duplicates' } },
            { id: 'd', text: { ru: 'Длина массива — степень двойки', en: 'The array length is a power of two' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'Нужны упорядоченность и быстрый доступ к середине (на связном списке поиск теряет смысл). Дубликаты допустимы — их как раз обрабатывают нижняя и верхняя границы. Длина может быть любой.',
            en: 'You need order and fast access to the middle (on a linked list the search loses its point). Duplicates are fine; lower and upper bounds handle them. Any length works.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'search-range',
          title: { ru: 'Первое и последнее вхождение', en: 'First and last occurrence' },
          description: {
            ru: 'Напишите `searchRange(arr, x)` для отсортированного по возрастанию массива: вернуть `[first, last]` — индексы первого и последнего вхождения `x`, или `[-1, -1]`, если `x` нет. Работать нужно за `O(log n)` даже при миллионе одинаковых элементов (линейная «доводка» от найденного индекса не подойдёт).',
            en: 'Write `searchRange(arr, x)` for an ascending array: return `[first, last]`, the indexes of the first and last occurrence of `x`, or `[-1, -1]` if `x` is absent. It must be `O(log n)` even with a million equal elements (a linear walk from a found index is not acceptable).',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function searchRange(arr, x) {\n  return [arr.indexOf(x), arr.lastIndexOf(x)];\n}\n',
          solution:
            'function searchRange(arr, x) {\n  const bound = (strict) => {\n    let lo = 0;\n    let hi = arr.length;\n    while (lo < hi) {\n      const mid = (lo + hi) >> 1;\n      if (arr[mid] < x || (!strict && arr[mid] === x)) lo = mid + 1;\n      else hi = mid;\n    }\n    return lo;\n  };\n  const first = bound(true);\n  if (first === arr.length || arr[first] !== x) return [-1, -1];\n  return [first, bound(false) - 1];\n}\n',
          tests: `
test('finds a range of duplicates', () => {
  expect(searchRange([1, 2, 2, 2, 3, 5], 2)).toEqual([1, 3]);
});

test('single occurrence and edges', () => {
  expect(searchRange([1, 2, 3], 1)).toEqual([0, 0]);
  expect(searchRange(new Array(1000).fill(4), 4)).toEqual([0, 999]);
  expect(searchRange([1, 2, 3], 3)).toEqual([2, 2]);
  expect(searchRange([7, 7, 7], 7)).toEqual([0, 2]);
});

test('missing value', () => {
  expect(searchRange([1, 3, 5], 4)).toEqual([-1, -1]);
  expect(searchRange([], 1)).toEqual([-1, -1]);
  expect(searchRange([1, 3, 5], 9)).toEqual([-1, -1]);
});

test('reads only O(log n) elements', () => {
  const values = Array.from({ length: 1000000 }, (_, i) => (i < 500000 ? 0 : i < 500002 ? 5 : 9));
  let reads = 0;
  const arr = new Proxy(values, {
    get(target, prop) {
      if (typeof prop === 'string' && /^\\d+$/.test(prop)) reads++;
      return target[prop];
    },
  });
  expect(searchRange(arr, 5)).toEqual([500000, 500001]);
  expect(reads).toBeLessThan(200);
});
`,
          hints: [
            { ru: 'Сделайте два бинарных поиска: первый индекс с `arr[i] >= x` и первый индекс с `arr[i] > x`.', en: 'Run two binary searches: the first index with `arr[i] >= x` and the first index with `arr[i] > x`.' },
          ],
        },
        {
          id: 'search-rotated',
          title: { ru: 'Поиск в повёрнутом массиве', en: 'Search a rotated array' },
          description: {
            ru: 'Напишите `searchRotated(nums, target)`. `nums` — отсортированный по возрастанию массив **различных** чисел, повёрнутый на неизвестное число позиций (например, `[4, 5, 6, 7, 0, 1, 2]`). Вернуть индекс `target` или `-1` за `O(log n)`.',
            en: 'Write `searchRotated(nums, target)`. `nums` is an ascending array of **distinct** numbers rotated by an unknown amount (for example `[4, 5, 6, 7, 0, 1, 2]`). Return the index of `target` or `-1` in `O(log n)`.',
          },
          difficulty: 3,
          language: 'javascript',
          starter: 'function searchRotated(nums, target) {\n  let lo = 0;\n  let hi = nums.length - 1;\n  while (lo <= hi) {\n    const mid = (lo + hi) >> 1;\n    if (nums[mid] === target) return mid;\n    if (nums[mid] < target) lo = mid + 1;\n    else hi = mid - 1;\n  }\n  return -1;\n}\n',
          solution:
            'function searchRotated(nums, target) {\n  let lo = 0;\n  let hi = nums.length - 1;\n  while (lo <= hi) {\n    const mid = (lo + hi) >> 1;\n    if (nums[mid] === target) return mid;\n    if (nums[lo] <= nums[mid]) {\n      if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;\n      else lo = mid + 1;\n    } else {\n      if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;\n      else hi = mid - 1;\n    }\n  }\n  return -1;\n}\n',
          tests: `
test('finds values on both sides of the rotation', () => {
  const nums = [4, 5, 6, 7, 0, 1, 2];
  nums.forEach((value, index) => expect(searchRotated(nums, value)).toBe(index));
});

test('returns -1 for missing values', () => {
  expect(searchRotated([4, 5, 6, 7, 0, 1, 2], 3)).toBe(-1);
  expect(searchRotated([], 1)).toBe(-1);
});

test('works without rotation and with one element', () => {
  expect(searchRotated([1, 2, 3, 4, 5], 4)).toBe(3);
  expect(searchRotated([1], 1)).toBe(0);
});

test('works for every rotation', () => {
  const base = [1, 3, 5, 7, 9, 11, 13];
  for (let r = 0; r < base.length; r++) {
    const nums = [...base.slice(r), ...base.slice(0, r)];
    expect(searchRotated(nums, 1)).toBe(nums.indexOf(1));
    expect(searchRotated(nums, 13)).toBe(nums.indexOf(13));
    expect(searchRotated(nums, 8)).toBe(-1);
  }
});
`,
          hints: [
            { ru: 'При любом `mid` одна из половин отсортирована: проверьте, лежит ли цель в её границах.', en: 'At any `mid` one half is sorted: check whether the target lies within its bounds.' },
          ],
        },
      ],
    },
    {
      id: 'recursion-dynamic-programming',
      title: { ru: 'Рекурсия и динамическое программирование', en: 'Recursion and dynamic programming' },
      summary: {
        ru: 'Базовый случай и стек вызовов, перекрывающиеся подзадачи, мемоизация и табуляция, размен монет и LCS.',
        en: 'Base cases and the call stack, overlapping subproblems, memoization and tabulation, coin change and LCS.',
      },
      sources: [
        { title: 'MDN — Recursion', url: 'https://developer.mozilla.org/en-US/docs/Glossary/Recursion' },
        { title: 'Wikipedia — Dynamic programming', url: 'https://en.wikipedia.org/wiki/Dynamic_programming' },
        { title: 'Wikipedia — Longest common subsequence', url: 'https://en.wikipedia.org/wiki/Longest_common_subsequence' },
      ],
      quiz: [
        {
          id: 'dp-properties',
          kind: 'multiple',
          prompt: {
            ru: 'Какие свойства задачи указывают на динамическое программирование?',
            en: 'Which properties of a problem point to dynamic programming?',
          },
          options: [
            { id: 'a', text: { ru: 'Оптимальная подструктура', en: 'Optimal substructure' } },
            { id: 'b', text: { ru: 'Перекрывающиеся подзадачи', en: 'Overlapping subproblems' } },
            { id: 'c', text: { ru: 'Входные данные отсортированы', en: 'The input is sorted' } },
            { id: 'd', text: { ru: 'Независимые подзадачи без повторов', en: 'Independent subproblems that never repeat' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'DP нужно, когда оптимум строится из оптимумов подзадач и подзадачи повторяются. Если подзадачи не повторяются (как в сортировке слиянием), хватает обычного «разделяй и властвуй». Сортированность входа к DP не относится.',
            en: 'DP fits when the optimum is built from sub-optima and subproblems repeat. If they never repeat (as in merge sort), plain divide and conquer is enough. A sorted input is unrelated to DP.',
          },
          difficulty: 1,
        },
        {
          id: 'fib-complexity',
          kind: 'single',
          prompt: {
            ru: 'Какова сложность `fib(n)` с мемоизацией?\n\n```js\nconst memo = new Map();\nfunction fib(n) {\n  if (n < 2) return n;\n  if (!memo.has(n)) memo.set(n, fib(n - 1) + fib(n - 2));\n  return memo.get(n);\n}\n```',
            en: 'What is the complexity of `fib(n)` with memoization?\n\n```js\nconst memo = new Map();\nfunction fib(n) {\n  if (n < 2) return n;\n  if (!memo.has(n)) memo.set(n, fib(n - 1) + fib(n - 2));\n  return memo.get(n);\n}\n```',
          },
          options: [
            { id: 'a', text: { ru: '`O(n)` времени и `O(n)` памяти', en: '`O(n)` time and `O(n)` memory' } },
            { id: 'b', text: { ru: '`O(2ⁿ)` времени', en: '`O(2ⁿ)` time' } },
            { id: 'c', text: { ru: '`O(log n)` времени', en: '`O(log n)` time' } },
            { id: 'd', text: { ru: '`O(n)` времени и `O(1)` памяти', en: '`O(n)` time and `O(1)` memory' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Каждое значение от 2 до `n` вычисляется один раз — `O(n)`. Память: кэш на `n` значений и стек рекурсии глубины `n`. `O(1)` памяти даёт только итеративный вариант с двумя переменными.',
            en: 'Each value from 2 to `n` is computed once: `O(n)`. Memory: a cache of `n` values and a recursion stack of depth `n`. Only the iterative two-variable version uses `O(1)` memory.',
          },
          difficulty: 2,
        },
        {
          id: 'greedy-fails',
          kind: 'single',
          prompt: {
            ru: 'Монеты `[1, 3, 4]`, сумма 6. Сколько монет даст жадный алгоритм (сначала крупнейшая) и каков оптимум?',
            en: 'Coins `[1, 3, 4]`, amount 6. How many coins does greedy (largest first) use, and what is the optimum?',
          },
          options: [
            { id: 'a', text: { ru: 'Жадный 3 (4+1+1), оптимум 2 (3+3)', en: 'Greedy 3 (4+1+1), optimum 2 (3+3)' } },
            { id: 'b', text: { ru: 'Оба дают 2', en: 'Both give 2' } },
            { id: 'c', text: { ru: 'Жадный 2, оптимум 2', en: 'Greedy 2, optimum 2' } },
            { id: 'd', text: { ru: 'Жадный 6, оптимум 3', en: 'Greedy 6, optimum 3' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Жадный берёт 4 и добивает единицами — 3 монеты, хотя 3+3 даёт 2. Для произвольных номиналов нужен DP: `dp[a] = 1 + min(dp[a - c])`.',
            en: 'Greedy takes 4 and fills with ones: 3 coins, while 3+3 uses 2. Arbitrary denominations need DP: `dp[a] = 1 + min(dp[a - c])`.',
          },
          difficulty: 1,
        },
        {
          id: 'stack-overflow',
          kind: 'single',
          prompt: {
            ru: 'Рекурсивная мемоизированная функция падает с `RangeError: Maximum call stack size exceeded` при `n = 100000`. Как исправить, сохранив `O(n)`?',
            en: 'A memoized recursive function throws `RangeError: Maximum call stack size exceeded` at `n = 100000`. How do you fix it while keeping `O(n)`?',
          },
          options: [
            { id: 'a', text: { ru: 'Перейти на табуляцию: заполнять таблицу циклом от базовых случаев вверх', en: 'Switch to tabulation: fill the table with a loop from the base cases up' } },
            { id: 'b', text: { ru: 'Увеличить размер кэша', en: 'Increase the cache size' } },
            { id: 'c', text: { ru: 'Обернуть вызов в `try/catch`', en: 'Wrap the call in `try/catch`' } },
            { id: 'd', text: { ru: 'Заменить `Map` на объект', en: 'Replace the `Map` with an object' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Проблема в глубине стека, а не в кэше. Табуляция вычисляет те же подзадачи циклом, без рекурсии. `try/catch` лишь спрячет ошибку, не дав результата.',
            en: 'The problem is stack depth, not the cache. Tabulation computes the same subproblems in a loop without recursion. `try/catch` only hides the error and gives no result.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'coin-change',
          title: { ru: 'Размен монет', en: 'Coin change' },
          description: {
            ru: 'Напишите `coinChange(coins, amount)`: минимальное число монет из `coins` (каждого номинала сколько угодно), дающих ровно `amount`, или `-1`, если это невозможно. `coinChange(coins, 0) === 0`. Жадный алгоритм не подойдёт. `amount` может быть до 10 000.',
            en: 'Write `coinChange(coins, amount)`: the minimum number of coins from `coins` (unlimited of each) that make exactly `amount`, or `-1` if impossible. `coinChange(coins, 0) === 0`. Greedy will not work. `amount` can be up to 10 000.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function coinChange(coins, amount) {\n  const sorted = [...coins].sort((a, b) => b - a);\n  let count = 0;\n  for (const c of sorted) {\n    while (amount >= c) {\n      amount -= c;\n      count++;\n    }\n  }\n  return amount === 0 ? count : -1;\n}\n',
          solution:
            'function coinChange(coins, amount) {\n  const dp = new Array(amount + 1).fill(Infinity);\n  dp[0] = 0;\n  for (let a = 1; a <= amount; a++) {\n    for (const c of coins) {\n      if (c <= a && dp[a - c] + 1 < dp[a]) dp[a] = dp[a - c] + 1;\n    }\n  }\n  return dp[amount] === Infinity ? -1 : dp[amount];\n}\n',
          tests: `
test('basic cases', () => {
  expect(coinChange([1, 2, 5], 11)).toBe(3);
  expect(coinChange([2], 3)).toBe(-1);
  expect(coinChange([1], 0)).toBe(0);
});

test('beats greedy', () => {
  expect(coinChange([1, 3, 4], 6)).toBe(2);
  expect(coinChange([3, 7], 12)).toBe(4);
});

test('handles a large amount', () => {
  expect(coinChange([186, 419, 83, 408], 6249)).toBe(20);
});
`,
          hints: [
            { ru: '`dp[a]` — минимум монет для суммы `a`; `dp[a] = 1 + min(dp[a - c])` по всем подходящим монетам.', en: '`dp[a]` is the minimum coins for amount `a`; `dp[a] = 1 + min(dp[a - c])` over all coins that fit.' },
          ],
        },
        {
          id: 'lcs',
          title: { ru: 'Наибольшая общая подпоследовательность', en: 'Longest common subsequence' },
          description: {
            ru: 'Напишите `lcs(a, b)`: длина наибольшей общей подпоследовательности строк `a` и `b` (символы идут в том же порядке, но не обязательно подряд). Строки могут быть длиной до 2 000 символов, поэтому перебор не подойдёт.',
            en: 'Write `lcs(a, b)`: the length of the longest common subsequence of strings `a` and `b` (characters in the same order, not necessarily adjacent). Strings can be up to 2 000 characters long, so brute force will not do.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function lcs(a, b) {\n  // your code\n  return 0;\n}\n',
          solution:
            'function lcs(a, b) {\n  let prev = new Array(b.length + 1).fill(0);\n  for (let i = 1; i <= a.length; i++) {\n    const curr = new Array(b.length + 1).fill(0);\n    for (let j = 1; j <= b.length; j++) {\n      curr[j] = a[i - 1] === b[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], curr[j - 1]);\n    }\n    prev = curr;\n  }\n  return prev[b.length];\n}\n',
          tests: `
test('classic examples', () => {
  expect(lcs('abcde', 'ace')).toBe(3);
  expect(lcs('abc', 'abc')).toBe(3);
  expect(lcs('abc', 'def')).toBe(0);
  expect(lcs('', 'abc')).toBe(0);
});

test('order matters', () => {
  expect(lcs('ABCBDAB', 'BDCABA')).toBe(4);
});

test('handles long strings', () => {
  const a = 'ab'.repeat(1000);
  const b = 'ba'.repeat(1000);
  expect(lcs(a, b)).toBe(1999);
});
`,
          hints: [
            { ru: '`dp[i][j]` — LCS префиксов длины `i` и `j`. Совпали символы — `dp[i-1][j-1] + 1`, иначе максимум из двух соседей. Хватит двух строк таблицы.', en: '`dp[i][j]` is the LCS of prefixes of length `i` and `j`. Matching characters give `dp[i-1][j-1] + 1`, otherwise the max of the two neighbours. Two table rows are enough.' },
          ],
        },
      ],
    },
    {
      id: 'two-pointers-sliding-window',
      title: { ru: 'Два указателя и скользящее окно', en: 'Two pointers and sliding window' },
      summary: {
        ru: 'Пары в отсортированном массиве, быстрый и медленный указатели, окна фиксированного и переменного размера, слияние интервалов.',
        en: 'Pairs in a sorted array, fast and slow pointers, fixed and variable windows, merging intervals.',
      },
      sources: [
        { title: 'Wikipedia — Sliding window protocol (origin of the term)', url: 'https://en.wikipedia.org/wiki/Sliding_window_protocol' },
        { title: 'LeetCode — Merge Intervals', url: 'https://leetcode.com/problems/merge-intervals/' },
        { title: 'LeetCode — Longest Substring Without Repeating Characters', url: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/' },
      ],
      quiz: [
        {
          id: 'pair-sum-why',
          kind: 'single',
          prompt: {
            ru: 'Поиск пары с суммой в отсортированном массиве: сумма `arr[left] + arr[right]` меньше цели. Почему можно сдвинуть `left++`?',
            en: 'Pair-sum in a sorted array: `arr[left] + arr[right]` is below the target. Why is `left++` safe?',
          },
          options: [
            { id: 'a', text: { ru: 'Даже с наибольшим возможным партнёром `arr[right]` элемент `arr[left]` даёт слишком малую сумму, значит, он не входит ни в одну пару', en: 'Even with the largest possible partner `arr[right]`, `arr[left]` gives too small a sum, so it is in no valid pair' } },
            { id: 'b', text: { ru: 'Потому что `left` всегда меньше `right`', en: 'Because `left` is always less than `right`' } },
            { id: 'c', text: { ru: 'Это эвристика, она может пропустить ответ', en: 'It is a heuristic and may miss the answer' } },
            { id: 'd', text: { ru: 'Потому что массив не содержит дубликатов', en: 'Because the array has no duplicates' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Все остальные партнёры `arr[left]` не больше `arr[right]`, значит, суммы ещё меньше. Элемент можно отбросить без потерь — это и есть доказательство корректности.',
            en: 'Every other partner of `arr[left]` is at most `arr[right]`, so those sums are even smaller. The element can be discarded safely, which is the correctness argument.',
          },
          difficulty: 2,
        },
        {
          id: 'window-complexity',
          kind: 'single',
          prompt: {
            ru: 'В окне переменного размера внутренний `while` сдвигает `left`. Почему алгоритм всё равно `O(n)`?',
            en: 'In a variable sliding window an inner `while` moves `left`. Why is the algorithm still `O(n)`?',
          },
          options: [
            { id: 'a', text: { ru: '`left` и `right` только растут, каждый не больше `n` раз — суммарно `O(2n)` шагов', en: '`left` and `right` only increase, each at most `n` times, `O(2n)` steps total' } },
            { id: 'b', text: { ru: 'Внутренний цикл выполняется не больше одного раза', en: 'The inner loop runs at most once' } },
            { id: 'c', text: { ru: 'Это не так, сложность `O(n²)`', en: 'It is not; the complexity is `O(n²)`' } },
            { id: 'd', text: { ru: 'Окно не бывает больше `k`', en: 'The window never exceeds `k`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Это амортизированный довод: внутренний цикл может сделать много шагов за одну итерацию, но `left` никогда не возвращается назад, поэтому всего шагов не больше `n`.',
            en: 'It is an amortised argument: the inner loop can take many steps in one iteration, but `left` never moves back, so there are at most `n` such steps in total.',
          },
          difficulty: 2,
        },
        {
          id: 'negative-window',
          kind: 'single',
          prompt: {
            ru: 'Нужно найти число подмассивов с суммой ровно `k`, числа бывают отрицательными. Что подходит?',
            en: 'Count subarrays with sum exactly `k` when numbers can be negative. What works?',
          },
          options: [
            { id: 'a', text: { ru: 'Префиксные суммы и хеш-таблица счётчиков префиксов', en: 'Prefix sums and a hash map counting prefixes' } },
            { id: 'b', text: { ru: 'Скользящее окно переменного размера', en: 'A variable sliding window' } },
            { id: 'c', text: { ru: 'Два указателя с концов', en: 'Two pointers from both ends' } },
            { id: 'd', text: { ru: 'Бинарный поиск', en: 'Binary search' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'С отрицательными числами расширение окна может уменьшать сумму, и монотонность пропадает — окно не работает. Подмассив `(i, j]` имеет сумму `k`, если `prefix[j] - prefix[i] = k`, поэтому считаем, сколько раз встречался `prefix[j] - k`.',
            en: 'With negative numbers extending the window can decrease the sum, so monotonicity is lost and the window fails. Subarray `(i, j]` sums to `k` when `prefix[j] - prefix[i] = k`, so count how often `prefix[j] - k` occurred.',
          },
          difficulty: 3,
        },
        {
          id: 'merge-result',
          kind: 'single',
          prompt: {
            ru: 'Что вернёт слияние интервалов `[[1, 10], [2, 3], [4, 5], [11, 12]]`?',
            en: 'What does merging `[[1, 10], [2, 3], [4, 5], [11, 12]]` return?',
          },
          options: [
            { id: 'a', text: '`[[1, 10], [11, 12]]`' },
            { id: 'b', text: '`[[1, 3], [4, 5], [11, 12]]`' },
            { id: 'c', text: '`[[1, 12]]`' },
            { id: 'd', text: '`[[1, 5], [11, 12]]`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`[2, 3]` и `[4, 5]` целиком внутри `[1, 10]`, поэтому конец остаётся 10 (нужен `Math.max`, а не замена конца). `[11, 12]` начинается после 10 — отдельный интервал.',
            en: '`[2, 3]` and `[4, 5]` lie inside `[1, 10]`, so the end stays 10 (you need `Math.max`, not replacing the end). `[11, 12]` starts after 10 and stays separate.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'longest-unique-substring',
          title: { ru: 'Подстрока без повторов', en: 'Longest substring without repeats' },
          description: {
            ru: 'Напишите `lengthOfLongestSubstring(s)`: длина самой длинной подстроки (непрерывной) без повторяющихся символов. Решение за `O(n)`: строка может быть длиной 100 000.',
            en: 'Write `lengthOfLongestSubstring(s)`: the length of the longest substring (contiguous) without repeating characters. `O(n)` is required: the string can be 100 000 characters long.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function lengthOfLongestSubstring(s) {\n  return new Set(s).size;\n}\n',
          solution:
            'function lengthOfLongestSubstring(s) {\n  const lastIndex = new Map();\n  let left = 0;\n  let best = 0;\n  for (let right = 0; right < s.length; right++) {\n    const seen = lastIndex.get(s[right]);\n    if (seen !== undefined && seen >= left) left = seen + 1;\n    lastIndex.set(s[right], right);\n    best = Math.max(best, right - left + 1);\n  }\n  return best;\n}\n',
          tests: `
test('classic examples', () => {
  expect(lengthOfLongestSubstring('abcabcbb')).toBe(3);
  expect(lengthOfLongestSubstring('bbbbb')).toBe(1);
  expect(lengthOfLongestSubstring('pwwkew')).toBe(3);
  expect(lengthOfLongestSubstring('')).toBe(0);
});

test('a duplicate before the window start does not shrink it', () => {
  expect(lengthOfLongestSubstring('abba')).toBe(2);
  expect(lengthOfLongestSubstring('tmmzuxt')).toBe(5);
});

test('handles a long string', () => {
  const alphabet = 'abcdefghijklmnopqrstuvwxyz';
  const s = alphabet.repeat(4000);
  expect(lengthOfLongestSubstring(s)).toBe(26);
});
`,
          hints: [
            { ru: 'Храните последний индекс каждого символа; при повторе внутри окна сдвигайте `left` за него.', en: 'Store the last index of each character; on a repeat inside the window move `left` past it.' },
          ],
        },
        {
          id: 'merge-intervals',
          title: { ru: 'Слияние интервалов', en: 'Merge intervals' },
          description: {
            ru: 'Напишите `mergeIntervals(intervals)`: на входе массив пар `[start, end]` (`start <= end`) в произвольном порядке, на выходе — массив непересекающихся интервалов, отсортированный по началу. Интервалы, касающиеся концами (`[1, 3]` и `[3, 5]`), сливаются. Входной массив не изменять.',
            en: 'Write `mergeIntervals(intervals)`: the input is an array of `[start, end]` pairs (`start <= end`) in any order; the output is an array of non-overlapping intervals sorted by start. Intervals that touch at the ends (`[1, 3]` and `[3, 5]`) merge. Do not mutate the input.',
          },
          difficulty: 2,
          language: 'javascript',
          starter: 'function mergeIntervals(intervals) {\n  return intervals;\n}\n',
          solution:
            'function mergeIntervals(intervals) {\n  const sorted = intervals.map(([s, e]) => [s, e]).sort((a, b) => a[0] - b[0]);\n  const out = [];\n  for (const [start, end] of sorted) {\n    const last = out[out.length - 1];\n    if (last && start <= last[1]) last[1] = Math.max(last[1], end);\n    else out.push([start, end]);\n  }\n  return out;\n}\n',
          tests: `
test('merges overlaps', () => {
  expect(mergeIntervals([[1, 3], [2, 6], [8, 10], [15, 18]])).toEqual([[1, 6], [8, 10], [15, 18]]);
});

test('merges touching intervals and unsorted input', () => {
  expect(mergeIntervals([[4, 5], [1, 4]])).toEqual([[1, 5]]);
  expect(mergeIntervals([[5, 6], [1, 2], [3, 4]])).toEqual([[1, 2], [3, 4], [5, 6]]);
});

test('handles contained intervals', () => {
  expect(mergeIntervals([[1, 10], [2, 3], [4, 5], [11, 12]])).toEqual([[1, 10], [11, 12]]);
});

test('does not mutate the input', () => {
  const input = [[3, 4], [1, 3]];
  mergeIntervals(input);
  expect(input).toEqual([[3, 4], [1, 3]]);
  expect(mergeIntervals([])).toEqual([]);
});
`,
          hints: [
            { ru: 'Скопируйте и отсортируйте по началу, затем расширяйте последний интервал результата, пока следующий начинается не позже его конца.', en: 'Copy and sort by start, then extend the last result interval while the next one starts no later than its end.' },
          ],
        },
      ],
    },
    {
      id: 'bit-manipulation',
      title: { ru: 'Битовые операции', en: 'Bit manipulation' },
      summary: {
        ru: 'Операторы и 32-битные целые в JS, приёмы `x & (x - 1)` и XOR, маски как множества и флаги.',
        en: 'Operators and 32-bit integers in JS, `x & (x - 1)` and XOR tricks, masks as sets and flags.',
      },
      sources: [
        { title: 'MDN — Bitwise AND (&)', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Bitwise_AND' },
        { title: 'MDN — Unsigned right shift (>>>)', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Unsigned_right_shift' },
        { title: 'Bit Twiddling Hacks', url: 'https://graphics.stanford.edu/~seander/bithacks.html' },
      ],
      quiz: [
        {
          id: 'and-minus-one',
          kind: 'single',
          prompt: {
            ru: 'Чему равно `12 & 11`?',
            en: 'What is `12 & 11`?',
          },
          options: [
            { id: 'a', text: '`8`' },
            { id: 'b', text: '`4`' },
            { id: 'c', text: '`15`' },
            { id: 'd', text: '`0`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`12 = 1100`, `11 = 1011`, AND даёт `1000 = 8`. Это `x & (x - 1)`: он сбрасывает младший установленный бит (бит со значением 4).',
            en: '`12 = 1100`, `11 = 1011`, AND gives `1000 = 8`. This is `x & (x - 1)`: it clears the lowest set bit (the bit worth 4).',
          },
          difficulty: 1,
        },
        {
          id: 'js-32-bit',
          kind: 'single',
          prompt: {
            ru: 'Что выведет код?\n\n```js\nconsole.log(2 ** 31 | 0, (2 ** 31 | 0) >>> 0);\n```',
            en: 'What does the code print?\n\n```js\nconsole.log(2 ** 31 | 0, (2 ** 31 | 0) >>> 0);\n```',
          },
          options: [
            { id: 'a', text: '`-2147483648 2147483648`' },
            { id: 'b', text: '`2147483648 2147483648`' },
            { id: 'c', text: '`0 0`' },
            { id: 'd', text: '`-2147483648 -2147483648`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Побитовые операторы работают с 32-битными знаковыми целыми: `2³¹` — это знаковый бит, получается `-2147483648`. `>>> 0` трактует те же биты как беззнаковые и возвращает `2147483648`.',
            en: 'Bitwise operators work on 32-bit signed integers: `2³¹` is the sign bit, giving `-2147483648`. `>>> 0` reads the same bits as unsigned and returns `2147483648`.',
          },
          difficulty: 2,
        },
        {
          id: 'single-number',
          kind: 'single',
          prompt: {
            ru: 'Каждое число массива встречается дважды, кроме одного. Как найти его за `O(n)` времени и `O(1)` памяти?',
            en: 'Every number in an array appears twice except one. How do you find it in `O(n)` time and `O(1)` memory?',
          },
          options: [
            { id: 'a', text: { ru: 'XOR всех элементов', en: 'XOR all elements' } },
            { id: 'b', text: { ru: 'Сумма всех элементов', en: 'Sum all elements' } },
            { id: 'c', text: { ru: '`Set` встреченных чисел', en: 'A `Set` of seen numbers' } },
            { id: 'd', text: { ru: 'Отсортировать и сравнить соседей', en: 'Sort and compare neighbours' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`a ^ a = 0` и `a ^ 0 = a`, XOR коммутативен — пары взаимно уничтожаются. `Set` требует `O(n)` памяти, сортировка — `O(n log n)` времени, сумма без дополнительных данных ответа не даёт.',
            en: '`a ^ a = 0`, `a ^ 0 = a`, and XOR is commutative, so pairs cancel out. A `Set` needs `O(n)` memory, sorting costs `O(n log n)` time, and a plain sum does not identify the number.',
          },
          difficulty: 1,
        },
        {
          id: 'mask-ops',
          kind: 'multiple',
          prompt: {
            ru: 'Права хранятся маской: `READ = 1`, `WRITE = 2`, `DELETE = 4`. Какие выражения верны для `perms = READ | DELETE`?',
            en: 'Permissions are a mask: `READ = 1`, `WRITE = 2`, `DELETE = 4`. Which expressions are true for `perms = READ | DELETE`?',
          },
          options: [
            { id: 'a', text: '`perms === 5`' },
            { id: 'b', text: '`(perms & WRITE) === 0`' },
            { id: 'c', text: '`(perms & ~DELETE) === READ`' },
            { id: 'd', text: '`(perms ^ READ) === READ`' },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: '`1 | 4 = 5`; бита WRITE нет, поэтому AND даёт 0; `& ~DELETE` сбрасывает DELETE и оставляет READ. `perms ^ READ` снимает READ и даёт `4`, а не `1`.',
            en: '`1 | 4 = 5`; the WRITE bit is absent, so AND gives 0; `& ~DELETE` clears DELETE and leaves READ. `perms ^ READ` removes READ and gives `4`, not `1`.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'bit-tricks',
          title: { ru: 'Подсчёт битов и степень двойки', en: 'Count bits and power of two' },
          description: {
            ru: 'Напишите две функции для целых `0 <= n <= 2³¹ - 1`: `countBits(n)` — число единичных битов, и `isPowerOfTwo(n)` — является ли `n` степенью двойки (`1, 2, 4, …`; `0` — нет). Используйте битовые операции, а не `toString(2)`.',
            en: 'Write two functions for integers `0 <= n <= 2³¹ - 1`: `countBits(n)` — the number of set bits, and `isPowerOfTwo(n)` — whether `n` is a power of two (`1, 2, 4, …`; `0` is not). Use bit operations, not `toString(2)`.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'function countBits(n) {\n  return 0;\n}\n\nfunction isPowerOfTwo(n) {\n  return n % 2 === 0;\n}\n',
          solution:
            'function countBits(n) {\n  let count = 0;\n  while (n !== 0) {\n    n &= n - 1;\n    count++;\n  }\n  return count;\n}\n\nfunction isPowerOfTwo(n) {\n  return n > 0 && (n & (n - 1)) === 0;\n}\n',
          tests: `
test('countBits', () => {
  expect(countBits(0)).toBe(0);
  expect(countBits(1)).toBe(1);
  expect(countBits(11)).toBe(3);
  expect(countBits(255)).toBe(8);
  expect(countBits(2 ** 31 - 1)).toBe(31);
  expect(countBits(2 ** 30)).toBe(1);
});

test('isPowerOfTwo', () => {
  expect(isPowerOfTwo(0)).toBe(false);
  expect(isPowerOfTwo(1)).toBe(true);
  expect(isPowerOfTwo(64)).toBe(true);
  expect(isPowerOfTwo(6)).toBe(false);
  expect(isPowerOfTwo(2 ** 30)).toBe(true);
  expect(isPowerOfTwo(2 ** 30 + 2)).toBe(false);
});

test('does not convert to a binary string', () => {
  expect(source).not.toMatch(/toString\\(\\s*2\\s*\\)/);
});
`,
          hints: [
            { ru: '`n & (n - 1)` сбрасывает младший единичный бит. У степени двойки он единственный.', en: '`n & (n - 1)` clears the lowest set bit. A power of two has only one.' },
          ],
        },
        {
          id: 'permission-flags',
          title: { ru: 'Флаги прав доступа', en: 'Permission flags' },
          description: {
            ru: 'Даны константы `READ = 1`, `WRITE = 2`, `DELETE = 4`, `ADMIN = 8` (объявите их в своём коде). Напишите `addFlag(mask, flag)`, `removeFlag(mask, flag)`, `hasFlag(mask, flag)` (истинно, только если **все** биты `flag` установлены — `flag` может быть комбинацией) и `listFlags(mask)` — массив имён установленных флагов в порядке `READ, WRITE, DELETE, ADMIN`.',
            en: 'Given constants `READ = 1`, `WRITE = 2`, `DELETE = 4`, `ADMIN = 8` (declare them in your code), write `addFlag(mask, flag)`, `removeFlag(mask, flag)`, `hasFlag(mask, flag)` (true only if **all** bits of `flag` are set; `flag` may be a combination) and `listFlags(mask)` — the names of the set flags in the order `READ, WRITE, DELETE, ADMIN`.',
          },
          difficulty: 1,
          language: 'javascript',
          starter: 'const READ = 1;\nconst WRITE = 2;\nconst DELETE = 4;\nconst ADMIN = 8;\n\nfunction addFlag(mask, flag) {\n  return mask + flag;\n}\n\nfunction removeFlag(mask, flag) {\n  return mask - flag;\n}\n\nfunction hasFlag(mask, flag) {\n  return (mask & flag) !== 0;\n}\n\nfunction listFlags(mask) {\n  return [];\n}\n',
          solution:
            "const READ = 1;\nconst WRITE = 2;\nconst DELETE = 4;\nconst ADMIN = 8;\n\nfunction addFlag(mask, flag) {\n  return mask | flag;\n}\n\nfunction removeFlag(mask, flag) {\n  return mask & ~flag;\n}\n\nfunction hasFlag(mask, flag) {\n  return (mask & flag) === flag;\n}\n\nfunction listFlags(mask) {\n  const names = [['READ', READ], ['WRITE', WRITE], ['DELETE', DELETE], ['ADMIN', ADMIN]];\n  return names.filter(([, bit]) => (mask & bit) !== 0).map(([name]) => name);\n}\n",
          tests: `
test('add is idempotent', () => {
  expect(addFlag(0, WRITE)).toBe(2);
  expect(addFlag(addFlag(0, WRITE), WRITE)).toBe(2);
});

test('remove only clears present bits', () => {
  expect(removeFlag(READ | WRITE, WRITE)).toBe(READ);
  expect(removeFlag(READ, WRITE)).toBe(READ);
});

test('hasFlag requires all bits of a combination', () => {
  const mask = READ | DELETE;
  expect(hasFlag(mask, READ)).toBe(true);
  expect(hasFlag(mask, WRITE)).toBe(false);
  expect(hasFlag(mask, READ | DELETE)).toBe(true);
  expect(hasFlag(mask, READ | WRITE)).toBe(false);
});

test('listFlags', () => {
  expect(listFlags(0)).toEqual([]);
  expect(listFlags(READ | ADMIN)).toEqual(['READ', 'ADMIN']);
  expect(listFlags(15)).toEqual(['READ', 'WRITE', 'DELETE', 'ADMIN']);
});
`,
          hints: [
            { ru: 'Установка — `|`, сброс — `& ~flag`, проверка всех битов — `(mask & flag) === flag`.', en: 'Set with `|`, clear with `& ~flag`, check all bits with `(mask & flag) === flag`.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'sort-then',
      kind: 'multiple',
      prompt: {
        ru: 'В каких задачах сортировка входа — естественный первый шаг?',
        en: 'In which problems is sorting the input a natural first step?',
      },
      options: [
        { id: 'a', text: { ru: 'Слияние пересекающихся интервалов', en: 'Merging overlapping intervals' } },
        { id: 'b', text: { ru: 'Поиск тройки с нулевой суммой (3Sum)', en: 'Finding a triple with zero sum (3Sum)' } },
        { id: 'c', text: { ru: 'Самая длинная подстрока без повторов', en: 'The longest substring without repeats' } },
        { id: 'd', text: { ru: 'Многократные запросы «сколько элементов ≤ x»', en: 'Repeated queries "how many elements are ≤ x"' } },
      ],
      correct: ['a', 'b', 'd'],
      explanation: {
        ru: 'Интервалы сливаются проходом после сортировки, 3Sum решается двумя указателями на отсортированном массиве, а «сколько ≤ x» — это верхняя граница бинарным поиском. В задаче о подстроке порядок символов важен, сортировать нельзя.',
        en: 'Intervals merge in one sweep after sorting, 3Sum uses two pointers on a sorted array, and "how many ≤ x" is an upper bound via binary search. In the substring problem the character order matters, so sorting breaks it.',
      },
      difficulty: 2,
    },
    {
      id: 'complexity-match',
      kind: 'single',
      prompt: {
        ru: 'Какая пара «алгоритм — сложность» указана неверно?',
        en: 'Which "algorithm — complexity" pair is wrong?',
      },
      options: [
        { id: 'a', text: { ru: 'Бинарный поиск — `O(log n)`', en: 'Binary search — `O(log n)`' } },
        { id: 'b', text: { ru: 'Слияние интервалов — `O(n log n)`', en: 'Merging intervals — `O(n log n)`' } },
        { id: 'c', text: { ru: 'LCS двух строк длины `n` — `O(n)`', en: 'LCS of two strings of length `n` — `O(n)`' } },
        { id: 'd', text: { ru: 'Скользящее окно по массиву — `O(n)`', en: 'Sliding window over an array — `O(n)`' } },
      ],
      correct: ['c'],
      explanation: {
        ru: 'LCS заполняет таблицу `n × n` — `O(n²)` времени (память можно сократить до `O(n)`, но не время). Остальные оценки верны: интервалы стоят столько, сколько сортировка.',
        en: 'LCS fills an `n × n` table: `O(n²)` time (memory can drop to `O(n)`, time cannot). The other pairs are right: intervals cost as much as the sort.',
      },
      difficulty: 2,
    },
    {
      id: 'binary-search-vs-dp',
      kind: 'single',
      prompt: {
        ru: 'Признак «если ответ `k` подходит, то подходит и любой больший» говорит о каком приёме?',
        en: 'The property "if answer `k` works, every larger answer works too" points to which technique?',
      },
      options: [
        { id: 'a', text: { ru: 'Бинарный поиск по ответу', en: 'Binary search on the answer' } },
        { id: 'b', text: { ru: 'Динамическое программирование', en: 'Dynamic programming' } },
        { id: 'c', text: { ru: 'Битовые маски', en: 'Bit masks' } },
        { id: 'd', text: { ru: 'Устойчивая сортировка', en: 'Stable sorting' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Монотонный предикат — ровно то, что нужно бинарному поиску: он находит границу между «не подходит» и «подходит» за логарифм проверок. DP решает задачи с перекрывающимися подзадачами, а не с монотонностью.',
        en: 'A monotonic predicate is exactly what binary search needs: it finds the boundary between "fails" and "works" in a logarithmic number of checks. DP is about overlapping subproblems, not monotonicity.',
      },
      difficulty: 1,
    },
  ],
  tasks: [
    {
      id: 'min-eating-speed',
      title: { ru: 'Минимальная скорость (поиск по ответу)', en: 'Minimum speed (search on the answer)' },
      description: {
        ru: 'Напишите `minEatingSpeed(piles, h)`. `piles` — массив положительных целых (кучки бананов), за час можно съесть до `k` бананов из **одной** кучки (если в кучке меньше `k`, час всё равно тратится). Вернуть минимальное целое `k`, при котором все кучки съедаются не больше чем за `h` часов (`h >= piles.length`). Кучки бывают до 10⁹ бананов, поэтому перебор `k` подряд не подойдёт.',
        en: 'Write `minEatingSpeed(piles, h)`. `piles` is an array of positive integers (banana piles); each hour you eat up to `k` bananas from **one** pile (if the pile has fewer than `k`, the hour is still spent). Return the minimum integer `k` that finishes all piles within `h` hours (`h >= piles.length`). Piles can hold up to 10⁹ bananas, so trying every `k` in turn will not work.',
      },
      difficulty: 2,
      language: 'javascript',
      starter: 'function minEatingSpeed(piles, h) {\n  // your code\n  return Math.max(...piles);\n}\n',
      solution:
        'function minEatingSpeed(piles, h) {\n  const hoursAt = (k) => piles.reduce((sum, p) => sum + Math.ceil(p / k), 0);\n  let lo = 1;\n  let hi = Math.max(...piles);\n  while (lo < hi) {\n    const mid = Math.floor((lo + hi) / 2);\n    if (hoursAt(mid) <= h) hi = mid;\n    else lo = mid + 1;\n  }\n  return lo;\n}\n',
      tests: `
test('classic examples', () => {
  expect(minEatingSpeed([3, 6, 7, 11], 8)).toBe(4);
  expect(minEatingSpeed([30, 11, 23, 4, 20], 5)).toBe(30);
  expect(minEatingSpeed([30, 11, 23, 4, 20], 6)).toBe(23);
});

test('one pile, plenty of hours', () => {
  expect(minEatingSpeed([10], 10)).toBe(1);
  expect(minEatingSpeed([10], 3)).toBe(4);
});

test('huge piles', () => {
  expect(minEatingSpeed([1000000000], 2)).toBe(500000000);
  expect(minEatingSpeed([805306368, 805306368, 805306368], 1000000000)).toBe(3);
});
`,
      hints: [
        { ru: 'Число часов не растёт с ростом `k`. Ищите бинарным поиском первое `k` от 1 до максимальной кучки, при котором часов ≤ `h`.', en: 'The hour count never grows as `k` grows. Binary search the first `k` between 1 and the largest pile with hours ≤ `h`.' },
      ],
    },
  ],
};
