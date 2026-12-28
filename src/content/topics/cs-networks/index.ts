import type { TopicDef } from '../../types';
import { complexityLinear } from './complexity-linear/section';
import { treesGraphs } from './trees-graphs/section';
import { algorithms } from './algorithms/section';
import { memoryConcurrency } from './memory-concurrency/section';
import { networkFundamentals } from './network-fundamentals/section';
import { http } from './http/section';
import { webSecurity } from './web-security/section';
import { webApisBrowser } from './web-apis-browser/section';

export const csNetworks: TopicDef = {
  id: 'cs-networks',
  title: { ru: 'Computer Science и сети', en: 'Computer Science & Networks' },
  summary: {
    ru: 'Алгоритмы и структуры данных, сложность, модель OSI/TCP-IP, HTTP, TLS, DNS, кэширование, безопасность веба.',
    en: 'Algorithms and data structures, complexity, the OSI/TCP-IP model, HTTP, TLS, DNS, caching, web security.',
  },
  badge: 'CS',
  hue: 160,
  sections: [
    complexityLinear,
    treesGraphs,
    algorithms,
    memoryConcurrency,
    networkFundamentals,
    http,
    webSecurity,
    webApisBrowser,
  ],
  quiz: [
    {
      id: 'hol-across-layers',
      kind: 'multiple',
      prompt: {
        ru: 'Какие утверждения о блокировке начала очереди (head-of-line blocking) верны?',
        en: 'Which statements about head-of-line blocking are true?',
      },
      options: [
        { id: 'a', text: { ru: 'В HTTP/1.1 одно соединение обслуживает один запрос за раз, поэтому медленный ответ задерживает следующие', en: 'In HTTP/1.1 one connection serves one request at a time, so a slow response delays the next ones' } },
        { id: 'b', text: { ru: 'HTTP/2 убирает блокировку на уровне HTTP, но потерянный TCP-пакет останавливает все потоки', en: 'HTTP/2 removes HTTP-level blocking, but a lost TCP packet stalls every stream' } },
        { id: 'c', text: { ru: 'HTTP/3 на QUIC останавливает при потере только поток, которому принадлежал пакет', en: 'HTTP/3 over QUIC stalls only the stream the lost packet belonged to' } },
        { id: 'd', text: { ru: 'HTTP/2 устраняет блокировку и на уровне TCP', en: 'HTTP/2 also removes TCP-level blocking' } },
      ],
      correct: ['a', 'b', 'c'],
      explanation: {
        ru: 'Блокировка возникает там, где упорядоченная очередь ждёт свою голову: в HTTP/1.1 — очередь запросов, в TCP — поток байтов. HTTP/2 решает первое и усиливает второе, потому что все потоки делят одно TCP-соединение; QUIC переносит потоки в транспорт.',
        en: 'Blocking appears wherever an ordered queue waits for its head: the request queue in HTTP/1.1, the byte stream in TCP. HTTP/2 fixes the first and worsens the second because all streams share one TCP connection; QUIC moves streams into the transport.',
      },
      difficulty: 2,
    },
    {
      id: 'cdn-data-structures',
      kind: 'single',
      prompt: {
        ru: 'Узел CDN ищет объект по ключу «метод + URL + заголовки из `Vary`» и при нехватке места выбрасывает давно не запрашиваемые объекты. На какие структуры данных это похоже?',
        en: 'A CDN edge looks objects up by a "method + URL + `Vary` headers" key and, when it runs out of space, evicts objects not requested for a long time. Which data structures does this resemble?',
      },
      options: [
        { id: 'a', text: { ru: 'Хеш-таблица с вытеснением LRU', en: 'A hash table with LRU eviction' } },
        { id: 'b', text: { ru: 'Отсортированный массив с бинарным поиском', en: 'A sorted array with binary search' } },
        { id: 'c', text: { ru: 'Стек', en: 'A stack' } },
        { id: 'd', text: { ru: 'Min-куча по размеру объекта', en: 'A min-heap by object size' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Поиск по точному ключу — хеш-таблица за O(1) в среднем, а вытеснение давно не использованных — политика LRU (реальные CDN используют её варианты). Упорядоченность ключей здесь не нужна, поэтому дерево или отсортированный массив избыточны.',
        en: 'Exact-key lookup is a hash table at O(1) on average, and evicting the least recently used objects is LRU (real CDNs use variants of it). Key order is not needed, so a tree or a sorted array would be overkill.',
      },
      difficulty: 1,
    },
    {
      id: 'ttl-and-max-age',
      kind: 'single',
      prompt: {
        ru: 'Что общего у TTL записи DNS и `Cache-Control: max-age` в HTTP?',
        en: 'What do a DNS record TTL and HTTP `Cache-Control: max-age` have in common?',
      },
      options: [
        { id: 'a', text: { ru: 'Владелец данных задаёт время, в течение которого кэши по пути могут отдавать копию без обращения к источнику', en: 'The data owner sets how long caches along the way may serve a copy without asking the source' } },
        { id: 'b', text: { ru: 'Оба гарантируют мгновенное распространение изменений', en: 'Both guarantee instant propagation of changes' } },
        { id: 'c', text: { ru: 'Оба задаются в миллисекундах', en: 'Both are given in milliseconds' } },
        { id: 'd', text: { ru: 'Оба отменяются заголовком `Vary`', en: 'Both are cancelled by a `Vary` header' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Это одна и та же идея — срок свежести в распределённом кэше: большое значение снижает нагрузку и задержку, но замедляет распространение изменений. Оба значения задаются в секундах.',
        en: 'It is the same idea — a freshness lifetime in a distributed cache: a large value cuts load and latency but slows the spread of changes. Both are given in seconds.',
      },
      difficulty: 1,
    },
    {
      id: 'lpm-structure',
      kind: 'single',
      prompt: {
        ru: 'Маршрутизатору нужно для каждого пакета найти самый конкретный маршрут CIDR среди сотен тысяч. Какая структура для этого естественна?',
        en: 'A router must find, for every packet, the most specific CIDR route among hundreds of thousands. Which structure fits naturally?',
      },
      options: [
        { id: 'a', text: { ru: 'Двоичное префиксное дерево (trie) по битам адреса', en: 'A binary trie over the address bits' } },
        { id: 'b', text: { ru: 'Хеш-таблица с ключом «полный IP-адрес»', en: 'A hash table keyed by the full IP address' } },
        { id: 'c', text: { ru: 'Стек маршрутов', en: 'A stack of routes' } },
        { id: 'd', text: { ru: 'Связный список маршрутов, отсортированный по времени добавления', en: 'A linked list of routes sorted by insertion time' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Поиск наиболее длинного префикса — классическая задача для trie: спускаемся по битам адреса не глубже 32 уровней и запоминаем последний узел с маршрутом. Хеш-таблица по полному адресу не умеет искать по префиксу, а перебор списка — линейный.',
        en: 'Longest-prefix match is the classic trie problem: walk at most 32 levels down the address bits and remember the last node holding a route. A hash table keyed by the full address cannot match prefixes, and scanning a list is linear.',
      },
      difficulty: 2,
    },
    {
      id: 'idle-websockets',
      kind: 'single',
      prompt: {
        ru: 'Почему один процесс Node.js может держать 10 000 простаивающих WebSocket-соединений, а сервер «поток на соединение» с трудом держит столько же?',
        en: 'Why can one Node.js process hold 10,000 idle WebSocket connections while a thread-per-connection server struggles with the same number?',
      },
      options: [
        { id: 'a', text: { ru: 'Event loop ждёт все сокеты через неблокирующий ввод-вывод, и простаивающее соединение стоит лишь небольшой объект, а не поток со стеком', en: 'The event loop waits on all sockets with non-blocking I/O, so an idle connection costs a small object, not a thread with a stack' } },
        { id: 'b', text: { ru: 'Node.js выполняет JavaScript параллельно на всех ядрах', en: 'Node.js runs JavaScript in parallel on all cores' } },
        { id: 'c', text: { ru: 'WebSocket не использует TCP', en: 'WebSocket does not use TCP' } },
        { id: 'd', text: { ru: 'Простаивающие соединения закрываются операционной системой', en: 'The operating system closes idle connections' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Ожидание в event loop почти бесплатно: ОС сообщает, какие сокеты готовы (epoll/kqueue), а состояние соединения — замыкание в куче. Поток же резервирует стек и требует переключений контекста. JS-код Node при этом выполняется в одном потоке.',
        en: 'Waiting in an event loop is almost free: the OS reports which sockets are ready (epoll/kqueue), and a connection’s state is a closure on the heap. A thread reserves a stack and needs context switches. Node’s JS code still runs on one thread.',
      },
      difficulty: 2,
    },
    {
      id: 'retry-strategy',
      kind: 'multiple',
      prompt: {
        ru: 'Клиент мобильного приложения повторяет неудачные запросы к API. Что из этого правильная стратегия?',
        en: 'A mobile client retries failed API requests. Which of these belong to a correct strategy?',
      },
      options: [
        { id: 'a', text: { ru: 'Повторять только идемпотентные запросы или запросы с ключом идемпотентности', en: 'Retry only idempotent requests or requests with an idempotency key' } },
        { id: 'b', text: { ru: 'Экспоненциальная задержка со случайным разбросом и учёт `Retry-After`', en: 'Exponential backoff with jitter, honouring `Retry-After`' } },
        { id: 'c', text: { ru: 'Повторять `400 Bad Request` до успеха', en: 'Retry `400 Bad Request` until it succeeds' } },
        { id: 'd', text: { ru: 'Ограничить число попыток и на стороне клиента применять token bucket', en: 'Cap the number of attempts and apply a client-side token bucket' } },
      ],
      correct: ['a', 'b', 'd'],
      explanation: {
        ru: 'Повтор безопасен только без риска двойного эффекта; задержка с jitter и лимиты не дают тысячам клиентов добить перегруженный сервер. `400` означает ошибку в самом запросе — повтор без изменений не поможет.',
        en: 'A retry is safe only without the risk of a double effect; backoff with jitter and limits stop thousands of clients from finishing off an overloaded server. `400` means the request itself is wrong, so repeating it unchanged will not help.',
      },
      difficulty: 2,
    },
    {
      id: 'sliding-window-limiter',
      kind: 'single',
      prompt: {
        ru: 'Ограничитель частоты хранит метки времени запросов за последнюю минуту в очереди: новый запрос добавляет метку в хвост, а метки старше минуты удаляются из головы. Какова амортизированная стоимость проверки одного запроса?',
        en: 'A rate limiter keeps the request timestamps of the last minute in a queue: a new request appends to the tail and timestamps older than a minute are removed from the head. What is the amortised cost of checking one request?',
      },
      options: [
        { id: 'a', text: '`O(1)`' },
        { id: 'b', text: '`O(log n)`' },
        { id: 'c', text: '`O(n)`' },
        { id: 'd', text: '`O(n²)`' },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Каждая метка добавляется и удаляется ровно один раз, поэтому за n запросов суммарная работа O(n) — амортизированно O(1) на запрос, хотя отдельная проверка может удалить много меток. Условие: очередь с O(1) извлечением из головы, а не массив с `shift`.',
        en: 'Each timestamp is added and removed exactly once, so n requests cost O(n) in total — amortised O(1) each, although a single check may remove many timestamps. The condition: a queue with O(1) removal from the head, not an array with `shift`.',
      },
      difficulty: 2,
    },
  ],
  tasks: [
    {
      id: 'longest-prefix-match',
      title: { ru: 'Маршрутизация по наиболее длинному префиксу', en: 'Longest-prefix-match routing' },
      description: {
        ru: 'Напишите `createRouter(routes)`: `routes` — массив `{ cidr, nextHop }` (IPv4, например `{ cidr: \'10.1.0.0/16\', nextHop: \'B\' }`). Вернуть объект с методом `lookup(ip)`, который возвращает `nextHop` самого конкретного (с самым длинным префиксом) маршрута, содержащего `ip`, или `null`. Маршрут `0.0.0.0/0` подходит для любого адреса. Постройте двоичное префиксное дерево по битам адреса: `lookup` должен проходить не больше 32 уровней, а не перебирать все маршруты.',
        en: "Write `createRouter(routes)`: `routes` is an array of `{ cidr, nextHop }` (IPv4, e.g. `{ cidr: '10.1.0.0/16', nextHop: 'B' }`). Return an object with `lookup(ip)` that returns the `nextHop` of the most specific (longest-prefix) route containing `ip`, or `null`. The route `0.0.0.0/0` matches any address. Build a binary trie over the address bits: `lookup` must walk at most 32 levels instead of scanning every route.",
      },
      difficulty: 3,
      language: 'javascript',
      starter: "function createRouter(routes) {\n  const toInt = (ip) => ip.split('.').reduce((acc, part) => acc * 256 + Number(part), 0);\n  return {\n    lookup(ip) {\n      for (const { cidr, nextHop } of routes) {\n        const [base, bits] = cidr.split('/');\n        const size = 2 ** (32 - Number(bits));\n        if (Math.floor(toInt(ip) / size) === Math.floor(toInt(base) / size)) return nextHop;\n      }\n      return null;\n    },\n  };\n}\n",
      solution:
        "function createRouter(routes) {\n  const toInt = (ip) => ip.split('.').reduce((acc, part) => acc * 256 + Number(part), 0);\n  const root = { children: [null, null], hop: null };\n  for (const { cidr, nextHop } of routes) {\n    const [base, bitsText] = cidr.split('/');\n    const bits = Number(bitsText);\n    const value = toInt(base);\n    let node = root;\n    for (let i = 0; i < bits; i++) {\n      const bit = Math.floor(value / 2 ** (31 - i)) % 2;\n      if (!node.children[bit]) node.children[bit] = { children: [null, null], hop: null };\n      node = node.children[bit];\n    }\n    node.hop = nextHop;\n  }\n  return {\n    lookup(ip) {\n      const value = toInt(ip);\n      let node = root;\n      let best = root.hop;\n      for (let i = 0; i < 32 && node; i++) {\n        node = node.children[Math.floor(value / 2 ** (31 - i)) % 2];\n        if (node && node.hop !== null) best = node.hop;\n      }\n      return best;\n    },\n  };\n}\n",
      tests: `
const routes = [
  { cidr: '0.0.0.0/0', nextHop: 'default' },
  { cidr: '10.0.0.0/8', nextHop: 'A' },
  { cidr: '10.1.0.0/16', nextHop: 'B' },
  { cidr: '10.1.2.0/24', nextHop: 'C' },
  { cidr: '192.168.1.77/32', nextHop: 'host' },
  { cidr: '172.16.0.0/12', nextHop: 'P' },
];

test('picks the most specific route regardless of order', () => {
  const router = createRouter(routes);
  expect(router.lookup('10.1.2.3')).toBe('C');
  expect(router.lookup('10.1.9.9')).toBe('B');
  expect(router.lookup('10.200.0.1')).toBe('A');
  expect(router.lookup('8.8.8.8')).toBe('default');
});

test('host routes and non-byte-aligned prefixes', () => {
  const router = createRouter(routes);
  expect(router.lookup('192.168.1.77')).toBe('host');
  expect(router.lookup('192.168.1.78')).toBe('default');
  expect(router.lookup('172.31.255.255')).toBe('P');
  expect(router.lookup('172.32.0.0')).toBe('default');
});

test('no default route gives null', () => {
  const router = createRouter([{ cidr: '10.0.0.0/8', nextHop: 'A' }]);
  expect(router.lookup('11.0.0.1')).toBeNull();
  expect(router.lookup('10.255.255.255')).toBe('A');
});

test('high addresses do not break on signed bit operations', () => {
  const router = createRouter([{ cidr: '128.0.0.0/1', nextHop: 'upper' }, { cidr: '255.255.255.0/24', nextHop: 'top' }]);
  expect(router.lookup('255.255.255.10')).toBe('top');
  expect(router.lookup('200.0.0.1')).toBe('upper');
  expect(router.lookup('127.255.255.255')).toBeNull();
});
`,
      hints: [
        { ru: 'Каждый маршрут — путь по первым `n` битам от корня; в узле храните `nextHop`. При поиске спускайтесь по битам адреса и запоминайте последний встреченный `nextHop`.', en: 'Each route is a path over its first `n` bits from the root; store `nextHop` in the node. On lookup walk down the address bits and remember the last `nextHop` you pass.' },
      ],
    },
    {
      id: 'lowest-latency-route',
      title: { ru: 'Маршрут с минимальной задержкой', en: 'Lowest-latency route' },
      description: {
        ru: 'Сеть дата-центров задана массивом связей `[a, b, latencyMs]` (связи двунаправленные, задержки неотрицательные). Напишите `fastestRoute(links, from, to)`: вернуть `{ latency, path }` — минимальную суммарную задержку и путь от `from` до `to` (массив узлов, включая концы), или `null`, если `to` недостижим. Для `from === to` — `{ latency: 0, path: [from] }`. Используйте алгоритм Дейкстры: путь из наименьшего числа переходов не обязательно самый быстрый.',
        en: 'A data-centre network is given as an array of links `[a, b, latencyMs]` (links are bidirectional, latencies non-negative). Write `fastestRoute(links, from, to)`: return `{ latency, path }` — the minimum total latency and the path from `from` to `to` (an array of nodes including both ends), or `null` if `to` is unreachable. For `from === to` return `{ latency: 0, path: [from] }`. Use Dijkstra: the path with the fewest hops is not necessarily the fastest.',
      },
      difficulty: 3,
      language: 'javascript',
      starter: 'function fastestRoute(links, from, to) {\n  const graph = new Map();\n  for (const [a, b, ms] of links) {\n    if (!graph.has(a)) graph.set(a, []);\n    if (!graph.has(b)) graph.set(b, []);\n    graph.get(a).push([b, ms]);\n    graph.get(b).push([a, ms]);\n  }\n  const prev = new Map([[from, null]]);\n  const dist = new Map([[from, 0]]);\n  const queue = [from];\n  for (let head = 0; head < queue.length; head++) {\n    const u = queue[head];\n    for (const [v, ms] of graph.get(u) || []) {\n      if (!prev.has(v)) {\n        prev.set(v, u);\n        dist.set(v, dist.get(u) + ms);\n        queue.push(v);\n      }\n    }\n  }\n  if (!prev.has(to)) return null;\n  const path = [];\n  for (let node = to; node !== null; node = prev.get(node)) path.unshift(node);\n  return { latency: dist.get(to), path };\n}\n',
      solution:
        'function fastestRoute(links, from, to) {\n  const graph = new Map();\n  const add = (a, b, ms) => {\n    if (!graph.has(a)) graph.set(a, []);\n    graph.get(a).push([b, ms]);\n  };\n  for (const [a, b, ms] of links) {\n    add(a, b, ms);\n    add(b, a, ms);\n  }\n  const dist = new Map([[from, 0]]);\n  const prev = new Map([[from, null]]);\n  const heap = [[0, from]];\n  const push = (item) => {\n    heap.push(item);\n    let i = heap.length - 1;\n    while (i > 0) {\n      const p = (i - 1) >> 1;\n      if (heap[p][0] <= heap[i][0]) break;\n      [heap[p], heap[i]] = [heap[i], heap[p]];\n      i = p;\n    }\n  };\n  const pop = () => {\n    const top = heap[0];\n    const last = heap.pop();\n    if (heap.length) {\n      heap[0] = last;\n      let i = 0;\n      for (;;) {\n        const l = 2 * i + 1;\n        const r = l + 1;\n        let m = i;\n        if (l < heap.length && heap[l][0] < heap[m][0]) m = l;\n        if (r < heap.length && heap[r][0] < heap[m][0]) m = r;\n        if (m === i) break;\n        [heap[m], heap[i]] = [heap[i], heap[m]];\n        i = m;\n      }\n    }\n    return top;\n  };\n  while (heap.length) {\n    const [d, u] = pop();\n    if (d > dist.get(u)) continue;\n    if (u === to) break;\n    for (const [v, ms] of graph.get(u) || []) {\n      const next = d + ms;\n      if (!dist.has(v) || next < dist.get(v)) {\n        dist.set(v, next);\n        prev.set(v, u);\n        push([next, v]);\n      }\n    }\n  }\n  if (!dist.has(to)) return null;\n  const path = [];\n  for (let node = to; node !== null; node = prev.get(node)) path.unshift(node);\n  return { latency: dist.get(to), path };\n}\n',
      tests: `
const links = [
  ['fra', 'ams', 8],
  ['ams', 'lon', 6],
  ['fra', 'lon', 20],
  ['lon', 'nyc', 70],
  ['fra', 'nyc', 95],
  ['nyc', 'sfo', 60],
  ['lon', 'sfo', 140],
];

test('prefers more hops with lower total latency', () => {
  expect(fastestRoute(links, 'fra', 'lon')).toEqual({ latency: 14, path: ['fra', 'ams', 'lon'] });
  expect(fastestRoute(links, 'fra', 'nyc')).toEqual({ latency: 84, path: ['fra', 'ams', 'lon', 'nyc'] });
});

test('links work in both directions', () => {
  expect(fastestRoute(links, 'sfo', 'ams')).toEqual({ latency: 136, path: ['sfo', 'nyc', 'lon', 'ams'] });
});

test('unreachable and trivial routes', () => {
  expect(fastestRoute([...links, ['tok', 'syd', 100]], 'fra', 'tok')).toBeNull();
  expect(fastestRoute(links, 'ams', 'ams')).toEqual({ latency: 0, path: ['ams'] });
});

test('zero-latency links', () => {
  expect(fastestRoute([['a', 'b', 0], ['b', 'c', 0], ['a', 'c', 1]], 'a', 'c')).toEqual({ latency: 0, path: ['a', 'b', 'c'] });
});
`,
      hints: [
        { ru: 'Это задача Дейкстры на неориентированном графе: добавьте каждую связь в обе стороны, храните `prev` при релаксации и восстановите путь от `to` назад.', en: 'This is Dijkstra on an undirected graph: add each link in both directions, store `prev` on relaxation and rebuild the path backwards from `to`.' },
      ],
    },
    {
      id: 'lru-http-cache',
      title: { ru: 'LRU-кэш HTTP-ответов с max-age', en: 'LRU cache of HTTP responses with max-age' },
      description: {
        ru: 'Напишите `createHttpCache(capacity, now)`, где `now()` возвращает время в миллисекундах. Объект кэша: `put(url, { body, maxAge })` сохраняет ответ (`maxAge` в секундах; `maxAge <= 0` не сохраняется) и делает его самым свежим по использованию; `get(url)` возвращает `body`, если запись есть и её возраст (время с момента `put`) **меньше** `maxAge`, и делает её самой свежей; устаревшая запись удаляется и даёт `undefined`; `size()` — число записей. При превышении `capacity` вытесняется давно не использованная запись. `get` и `put` — `O(1)`.',
        en: 'Write `createHttpCache(capacity, now)` where `now()` returns time in milliseconds. The cache object: `put(url, { body, maxAge })` stores a response (`maxAge` in seconds; `maxAge <= 0` is not stored) and makes it the most recently used; `get(url)` returns `body` if the entry exists and its age (time since `put`) is **less** than `maxAge`, and makes it the most recently used; a stale entry is removed and yields `undefined`; `size()` is the number of entries. When `capacity` is exceeded, the least recently used entry is evicted. `get` and `put` are `O(1)`.',
      },
      difficulty: 2,
      language: 'javascript',
      starter: 'function createHttpCache(capacity, now) {\n  const entries = new Map();\n  return {\n    put(url, { body, maxAge }) {\n      entries.set(url, body);\n    },\n    get(url) {\n      return entries.get(url);\n    },\n    size() {\n      return entries.size;\n    },\n  };\n}\n',
      solution:
        'function createHttpCache(capacity, now) {\n  const entries = new Map();\n  return {\n    put(url, { body, maxAge }) {\n      entries.delete(url);\n      if (maxAge <= 0) return;\n      entries.set(url, { body, expiresAt: now() + maxAge * 1000 });\n      if (entries.size > capacity) entries.delete(entries.keys().next().value);\n    },\n    get(url) {\n      const entry = entries.get(url);\n      if (!entry) return undefined;\n      entries.delete(url);\n      if (now() >= entry.expiresAt) return undefined;\n      entries.set(url, entry);\n      return entry.body;\n    },\n    size() {\n      return entries.size;\n    },\n  };\n}\n',
      tests: `
const clock = () => { let t = 0; return { now: () => t, advance: (ms) => { t += ms; } }; };

test('serves fresh entries and drops stale ones', () => {
  const c = clock();
  const cache = createHttpCache(10, c.now);
  cache.put('/a', { body: 'A', maxAge: 60 });
  c.advance(59999);
  expect(cache.get('/a')).toBe('A');
  c.advance(1);
  expect(cache.get('/a')).toBeUndefined();
  expect(cache.size()).toBe(0);
});

test('evicts the least recently used entry', () => {
  const c = clock();
  const cache = createHttpCache(2, c.now);
  cache.put('/a', { body: 'A', maxAge: 600 });
  cache.put('/b', { body: 'B', maxAge: 600 });
  cache.get('/a');
  cache.put('/c', { body: 'C', maxAge: 600 });
  expect(cache.get('/b')).toBeUndefined();
  expect(cache.get('/a')).toBe('A');
  expect(cache.get('/c')).toBe('C');
});

test('put replaces an entry and restarts its age', () => {
  const c = clock();
  const cache = createHttpCache(2, c.now);
  cache.put('/a', { body: 'v1', maxAge: 10 });
  c.advance(8000);
  cache.put('/a', { body: 'v2', maxAge: 10 });
  c.advance(8000);
  expect(cache.get('/a')).toBe('v2');
  expect(cache.size()).toBe(1);
});

test('maxAge of zero is not stored and removes an old copy', () => {
  const c = clock();
  const cache = createHttpCache(2, c.now);
  cache.put('/a', { body: 'old', maxAge: 100 });
  cache.put('/a', { body: 'new', maxAge: 0 });
  expect(cache.get('/a')).toBeUndefined();
  expect(cache.size()).toBe(0);
});
`,
      hints: [
        { ru: 'Храните в `Map` запись `{ body, expiresAt }`: порядок вставки `Map` даёт LRU (удалить и вставить заново — «освежить»), а `expiresAt` — свежесть.', en: 'Store `{ body, expiresAt }` in a `Map`: its insertion order gives LRU (delete and re-insert to refresh) and `expiresAt` gives freshness.' },
      ],
    },
  ],
};
