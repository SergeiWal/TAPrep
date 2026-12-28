import type { SectionDef } from '../../../types';

export const buffersFsHttp: SectionDef = {
  id: 'buffers-fs-http',
  title: { ru: 'Buffer, файловая система и HTTP', en: 'Buffer, file system and HTTP' },
  summary: {
    ru: 'Байты и кодировки, три стиля API файловой системы, HTTP-сервер на голом `node:http` и постоянные соединения.',
    en: 'Bytes and encodings, the three styles of the file system API, an HTTP server on plain `node:http` and persistent connections.',
  },
  articles: [
    {
      id: 'buffer-encodings',
      title: { ru: 'Buffer и кодировки', en: 'Buffer and encodings' },
      summary: {
        ru: 'Buffer и Uint8Array, alloc и allocUnsafe, кодировки, длина в байтах, общая память срезов и многобайтовые символы на границе фрагментов.',
        en: 'Buffer and Uint8Array, alloc and allocUnsafe, encodings, byte length, shared memory of slices and multibyte characters across chunks.',
      },
      sources: [
        { title: 'Node.js — Buffer', url: 'https://nodejs.org/api/buffer.html' },
        { title: 'Node.js — String decoder', url: 'https://nodejs.org/api/string_decoder.html' },
      ],
      quiz: [
        {
          id: 'byte-length',
          kind: 'single',
          prompt: { ru: "Чему равно `Buffer.byteLength('€')`?", en: "What is `Buffer.byteLength('€')`?" },
          options: [
            { id: 'a', text: '`1`' },
            { id: 'b', text: '`2`' },
            { id: 'c', text: '`3`' },
            { id: 'd', text: '`4`' },
          ],
          correct: ['c'],
          explanation: {
            ru: 'Символ `€` (U+20AC) кодируется в UTF-8 тремя байтами `e2 82 ac`. `1` — это `\'€\'.length`, число кодовых единиц UTF-16, а не байтов.',
            en: 'The `€` character (U+20AC) is encoded in UTF-8 as three bytes `e2 82 ac`. `1` is `\'€\'.length`, the number of UTF-16 code units, not bytes.',
          },
          difficulty: 1,
        },
        {
          id: 'alloc-unsafe',
          kind: 'single',
          prompt: {
            ru: 'В чём риск `Buffer.allocUnsafe(size)` по сравнению с `Buffer.alloc(size)`?',
            en: 'What is the risk of `Buffer.allocUnsafe(size)` compared with `Buffer.alloc(size)`?',
          },
          options: [
            { id: 'a', text: { ru: 'Буфер может содержать старые данные из ранее использованной памяти', en: 'The buffer may contain old data from previously used memory' } },
            { id: 'b', text: { ru: 'Буфер может оказаться меньше запрошенного размера', en: 'The buffer may be smaller than requested' } },
            { id: 'c', text: { ru: 'Память буфера не освобождается сборщиком мусора', en: 'The buffer memory is never garbage-collected' } },
            { id: 'd', text: { ru: 'Буфер нельзя передать в `fs.write`', en: 'The buffer cannot be passed to `fs.write`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`allocUnsafe` пропускает заполнение нулями ради скорости, поэтому в буфере могут оказаться фрагменты чужих данных. Его нужно полностью перезаписать перед отправкой. Размер и сборка мусора у обоих вариантов одинаковы.',
            en: '`allocUnsafe` skips zero-filling for speed, so the buffer may hold fragments of other data. It must be fully overwritten before it is sent anywhere. Size and garbage collection are the same for both.',
          },
          difficulty: 1,
        },
        {
          id: 'subarray-shared',
          kind: 'single',
          prompt: {
            ru: "Что выведет код?\n\n```js\nconst a = Buffer.from('cat');\nconst b = a.subarray(0, 1);\nb[0] = 0x62; // 'b'\nconsole.log(a.toString());\n```",
            en: "What does the code print?\n\n```js\nconst a = Buffer.from('cat');\nconst b = a.subarray(0, 1);\nb[0] = 0x62; // 'b'\nconsole.log(a.toString());\n```",
          },
          options: [
            { id: 'a', text: '`cat`' },
            { id: 'b', text: '`bat`' },
            { id: 'c', text: '`b`' },
            { id: 'd', text: { ru: '`TypeError`: буфер неизменяем', en: '`TypeError`: the buffer is immutable' } },
          ],
          correct: ['b'],
          explanation: {
            ru: '`subarray` возвращает представление той же памяти, поэтому запись через `b` меняет `a`. `cat` было бы ответом, если бы срез копировал данные, как `Uint8Array.prototype.slice`.',
            en: '`subarray` returns a view of the same memory, so writing through `b` changes `a`. `cat` would be the answer if the slice copied data, as `Uint8Array.prototype.slice` does.',
          },
          difficulty: 2,
        },
        {
          id: 'split-chunk',
          kind: 'multiple',
          prompt: {
            ru: 'Поток отдаёт текст в UTF-8 фрагментами, и граница может прийтись на середину символа. Какие способы декодируют текст правильно?',
            en: 'A stream delivers UTF-8 text in chunks, and a boundary can fall in the middle of a character. Which approaches decode the text correctly?',
          },
          options: [
            { id: 'a', text: "`readable.setEncoding('utf8')`" },
            { id: 'b', text: { ru: '`StringDecoder`: `decoder.write(chunk)` для каждого фрагмента и `decoder.end()` в конце', en: '`StringDecoder`: `decoder.write(chunk)` per chunk and `decoder.end()` at the end' } },
            { id: 'c', text: { ru: '`chunk.toString()` для каждого фрагмента и склейка строк', en: '`chunk.toString()` per chunk and string concatenation' } },
            { id: 'd', text: { ru: 'Собрать фрагменты и вызвать `Buffer.concat(chunks).toString()` один раз', en: 'Collect chunks and call `Buffer.concat(chunks).toString()` once' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: '`setEncoding` и `StringDecoder` хранят неполный хвост до следующего фрагмента, а `Buffer.concat` декодирует уже целые данные. Отдельный `toString()` превращает половинки символа в `�`.',
            en: '`setEncoding` and `StringDecoder` keep the incomplete tail until the next chunk, and `Buffer.concat` decodes the data once it is whole. A separate `toString()` turns half-characters into `�`.',
          },
          difficulty: 2,
        },
        {
          id: 'base64-size',
          kind: 'single',
          prompt: {
            ru: 'Сколько символов займут 3000 байт в кодировке `base64`?',
            en: 'How many characters do 3000 bytes take in `base64`?',
          },
          options: [
            { id: 'a', text: '`3000`' },
            { id: 'b', text: '`4000`' },
            { id: 'c', text: '`6000`' },
            { id: 'd', text: '`2250`' },
          ],
          correct: ['b'],
          explanation: {
            ru: '`base64` кодирует каждые 3 байта четырьмя символами: 3000 / 3 × 4 = 4000. `6000` — это размер в `hex`, где на байт уходит два символа.',
            en: '`base64` encodes every 3 bytes as 4 characters: 3000 / 3 × 4 = 4000. `6000` is the `hex` size, where each byte takes two characters.',
          },
          difficulty: 1,
        },
        {
          id: 'buffer-facts',
          kind: 'multiple',
          prompt: { ru: 'Что верно про `Buffer`?', en: 'What is true about `Buffer`?' },
          options: [
            { id: 'a', text: { ru: 'Это подкласс `Uint8Array`', en: 'It is a subclass of `Uint8Array`' } },
            { id: 'b', text: { ru: 'Его данные хранятся вне кучи V8', en: 'Its data is stored outside the V8 heap' } },
            { id: 'c', text: { ru: 'Его размер можно увеличить, как у массива, через `push`', en: 'It can grow like an array with `push`' } },
            { id: 'd', text: { ru: '`Uint8Array.prototype.slice` копирует данные, а `buf.subarray` — нет', en: '`Uint8Array.prototype.slice` copies data, `buf.subarray` does not' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: 'Buffer — типизированный массив фиксированной длины с памятью вне кучи V8; для роста создают новый буфер через `Buffer.concat`. `subarray` разделяет память, а `slice` типизированного массива копирует.',
            en: 'Buffer is a fixed-length typed array with memory outside the V8 heap; to grow you create a new buffer with `Buffer.concat`. `subarray` shares memory, while the typed-array `slice` copies.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'utf8-decoder',
          title: { ru: 'Потоковый декодер UTF-8', en: 'A streaming UTF-8 decoder' },
          description: {
            ru: "Напишите `createUtf8Decoder()` — аналог `StringDecoder` без `Buffer` и `TextDecoder`. Функция возвращает объект:\n\n- `write(bytes)` — принимает массив чисел или `Uint8Array` и возвращает строку из всех **полных** символов; байты неполного символа в конце запоминаются до следующего вызова;\n- `end()` — возвращает `'\\uFFFD'`, если остались незавершённые байты, иначе `''`, и очищает состояние.\n\nДлина последовательности определяется по первому байту: `0xxxxxxx` — 1, `110xxxxx` — 2, `1110xxxx` — 3, `11110xxx` — 4 байта. Байт, с которого символ начаться не может (`10xxxxxx`), превращается в `'\\uFFFD'`. Символы вне BMP (эмодзи) должны давать суррогатную пару.",
            en: "Write `createUtf8Decoder()` — a `StringDecoder` analogue without `Buffer` or `TextDecoder`. It returns an object:\n\n- `write(bytes)` — takes an array of numbers or a `Uint8Array` and returns a string of all **complete** characters; bytes of an incomplete character at the end are kept until the next call;\n- `end()` — returns `'\\uFFFD'` if unfinished bytes remain, otherwise `''`, and clears the state.\n\nThe sequence length comes from the first byte: `0xxxxxxx` — 1, `110xxxxx` — 2, `1110xxxx` — 3, `11110xxx` — 4 bytes. A byte that cannot start a character (`10xxxxxx`) becomes `'\\uFFFD'`. Characters outside the BMP (emoji) must produce a surrogate pair.",
          },
          difficulty: 3,
          language: 'javascript',
          starter: `function createUtf8Decoder() {
  return {
    write(bytes) {
      return String.fromCharCode(...bytes);
    },
    end() {
      return '';
    },
  };
}
`,
          solution: `function createUtf8Decoder() {
  let pending = [];

  const sequenceLength = (lead) => {
    if (lead < 0x80) return 1;
    if (lead >= 0xf0) return 4;
    if (lead >= 0xe0) return 3;
    if (lead >= 0xc0) return 2;
    return 1;
  };

  return {
    write(bytes) {
      const all = pending.concat(Array.from(bytes));
      let out = '';
      let i = 0;
      while (i < all.length) {
        const lead = all[i];
        const length = sequenceLength(lead);
        if (i + length > all.length) break;
        let codePoint;
        if (length === 1) {
          codePoint = lead < 0x80 ? lead : 0xfffd;
        } else {
          codePoint = lead & (0xff >> (length + 1));
          for (let k = 1; k < length; k++) codePoint = (codePoint << 6) | (all[i + k] & 0x3f);
        }
        out += String.fromCodePoint(codePoint);
        i += length;
      }
      pending = all.slice(i);
      return out;
    },
    end() {
      const rest = pending.length > 0 ? '\\uFFFD' : '';
      pending = [];
      return rest;
    },
  };
}
`,
          tests: `
test('decodes ASCII and two-byte characters', () => {
  const decoder = createUtf8Decoder();
  expect(decoder.write([104, 105, 0x20, 0xd0, 0xb4, 0xd0, 0xb0])).toBe('hi да');
});

test('keeps a three-byte character split between chunks', () => {
  const decoder = createUtf8Decoder();
  expect(decoder.write([0x31, 0xe2])).toBe('1');
  expect(decoder.write([0x82, 0xac, 0x21])).toBe('€!');
});

test('decodes a four-byte emoji delivered byte by byte', () => {
  const decoder = createUtf8Decoder();
  const parts = [0xf0, 0x9f, 0x98, 0x80].map((byte) => decoder.write([byte]));
  expect(parts).toEqual(['', '', '', '😀']);
  expect(parts[3].length).toBe(2);
});

test('accepts Uint8Array', () => {
  const decoder = createUtf8Decoder();
  expect(decoder.write(new Uint8Array([0xc3, 0xa9]))).toBe('é');
});

test('end reports an unfinished character and resets', () => {
  const decoder = createUtf8Decoder();
  expect(decoder.write([0x41, 0xe2, 0x82])).toBe('A');
  expect(decoder.end()).toBe('\\uFFFD');
  expect(decoder.end()).toBe('');
  expect(decoder.write([0x42])).toBe('B');
});

test('a stray continuation byte becomes a replacement character', () => {
  expect(createUtf8Decoder().write([0x80, 0x41])).toBe('\\uFFFDA');
});

test('does not use built-in decoders', () => {
  expect(source).not.toMatch(/TextDecoder|Buffer/);
});
`,
          hints: [
            {
              ru: 'Склейте сохранённые байты с новыми, идите по массиву, определяя длину последовательности по первому байту, и остановитесь, если до конца массива не хватает байтов.',
              en: 'Join the saved bytes with the new ones, walk the array determining each sequence length from its first byte, and stop when the array ends before the sequence does.',
            },
            {
              ru: 'Кодовая точка: биты первого байта по маске `0xff >> (length + 1)`, затем для каждого следующего байта `(cp << 6) | (byte & 0x3f)`. `String.fromCodePoint` сам построит суррогатную пару.',
              en: 'Code point: bits of the first byte by mask `0xff >> (length + 1)`, then for each next byte `(cp << 6) | (byte & 0x3f)`. `String.fromCodePoint` builds the surrogate pair for you.',
            },
          ],
        },
      ],
    },
    {
      id: 'fs-apis',
      title: { ru: 'Файловая система', en: 'File system' },
      summary: {
        ru: 'Синхронный, колбэчный и промис-API, пул потоков libuv, потоки для больших файлов, дескрипторы, гонки и отслеживание изменений.',
        en: 'Sync, callback and promise APIs, the libuv thread pool, streams for large files, descriptors, races and file watching.',
      },
      sources: [
        { title: 'Node.js — File system', url: 'https://nodejs.org/api/fs.html' },
        { title: 'Node.js Learn — Don’t block the event loop', url: 'https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop' },
      ],
      quiz: [
        {
          id: 'sync-in-handler',
          kind: 'single',
          prompt: {
            ru: 'В обработчике HTTP-запроса на каждый запрос вызывается `fs.readFileSync` для файла на сетевом диске. Что происходит под нагрузкой?',
            en: 'An HTTP request handler calls `fs.readFileSync` on a network-disk file for every request. What happens under load?',
          },
          options: [
            { id: 'a', text: { ru: 'Пока идёт чтение, event loop заблокирован, и все остальные запросы ждут', en: 'While reading, the event loop is blocked and all other requests wait' } },
            { id: 'b', text: { ru: 'Чтение уходит в пул потоков, другие запросы обслуживаются параллельно', en: 'The read goes to the thread pool and other requests are served in parallel' } },
            { id: 'c', text: { ru: 'Node автоматически заменяет вызов на асинхронный', en: 'Node automatically replaces the call with an async one' } },
            { id: 'd', text: { ru: 'Ничего особенного: синхронный вызов быстрее', en: 'Nothing special: the sync call is faster' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Синхронные методы выполняются в главном потоке и держат его до конца операции, поэтому сервер перестаёт обслуживать всё остальное. В пул потоков уходят только асинхронные варианты.',
            en: 'Sync methods run on the main thread and hold it until the operation finishes, so the server stops serving everything else. Only the async variants go to the thread pool.',
          },
          difficulty: 1,
        },
        {
          id: 'thread-pool',
          kind: 'single',
          prompt: { ru: 'Где выполняется асинхронный `fs.readFile`?', en: 'Where does async `fs.readFile` run?' },
          options: [
            { id: 'a', text: { ru: 'В пуле потоков libuv (по умолчанию 4 потока)', en: 'In the libuv thread pool (4 threads by default)' } },
            { id: 'b', text: { ru: 'В главном потоке V8 между тиками', en: 'On the main V8 thread between ticks' } },
            { id: 'c', text: { ru: 'Через неблокирующий ввод-вывод ОС (epoll), как сокеты', en: 'Through non-blocking OS I/O (epoll), like sockets' } },
            { id: 'd', text: { ru: 'В автоматически созданном `worker_thread`', en: 'In an automatically created `worker_thread`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Файловые системные вызовы блокирующие, поэтому libuv выполняет их в своём пуле потоков. Через epoll/kqueue работают сокеты; `worker_threads` — отдельный механизм, который Node сам не создаёт.',
            en: 'File system calls are blocking, so libuv runs them in its thread pool. epoll/kqueue serve sockets; `worker_threads` is a separate mechanism that Node does not create on its own.',
          },
          difficulty: 2,
        },
        {
          id: 'toctou',
          kind: 'single',
          prompt: {
            ru: 'Файл может отсутствовать. Как прочитать его корректно?',
            en: 'A file may not exist. How do you read it correctly?',
          },
          options: [
            { id: 'a', text: { ru: '`await readFile(path)` в `try/catch`, обрабатывая `err.code === \'ENOENT\'`', en: '`await readFile(path)` in `try/catch`, handling `err.code === \'ENOENT\'`' } },
            { id: 'b', text: { ru: '`if (existsSync(path)) await readFile(path)`', en: '`if (existsSync(path)) await readFile(path)`' } },
            { id: 'c', text: { ru: 'Сначала `await stat(path)`, затем `readFile`', en: 'First `await stat(path)`, then `readFile`' } },
            { id: 'd', text: { ru: 'Подписаться через `fs.watch` и читать после события', en: 'Subscribe with `fs.watch` and read after an event' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Между проверкой и чтением файл может исчезнуть или появиться (гонка TOCTOU), поэтому проверки через `existsSync` или `stat` не дают гарантий. Надёжно — выполнить операцию и обработать код ошибки.',
            en: 'The file can disappear or appear between the check and the read (a TOCTOU race), so checks with `existsSync` or `stat` guarantee nothing. The reliable way is to perform the operation and handle the error code.',
          },
          difficulty: 2,
        },
        {
          id: 'big-file',
          kind: 'single',
          prompt: {
            ru: 'Нужно сжать файл на 20 ГБ. Какой способ подходит?',
            en: 'You need to compress a 20 GB file. Which approach fits?',
          },
          options: [
            { id: 'a', text: "`await pipeline(createReadStream(src), createGzip(), createWriteStream(dst))`" },
            { id: 'b', text: '`await writeFile(dst, gzipSync(await readFile(src)))`' },
            { id: 'c', text: '`writeFileSync(dst, gzipSync(readFileSync(src)))`' },
            { id: 'd', text: "`await writeFile(dst, (await readFile(src)).toString('base64'))`" },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Потоки держат в памяти лишь небольшие буферы и соблюдают обратное давление. Варианты с `readFile` загружают все 20 ГБ в память, а такой файл больше максимального размера Buffer и не прочитается вовсе.',
            en: 'Streams keep only small buffers in memory and respect backpressure. The `readFile` variants load all 20 GB into memory, and such a file exceeds the maximum Buffer size and cannot be read at all.',
          },
          difficulty: 1,
        },
        {
          id: 'atomic-write',
          kind: 'single',
          prompt: {
            ru: 'Как обновить файл конфигурации, чтобы сбой процесса посередине записи не оставил его повреждённым?',
            en: 'How do you update a config file so that a crash in the middle of writing never leaves it corrupted?',
          },
          options: [
            { id: 'a', text: { ru: 'Записать во временный файл в том же каталоге и переименовать его поверх целевого', en: 'Write to a temporary file in the same directory and rename it over the target' } },
            { id: 'b', text: { ru: 'Вызвать `writeFile` напрямую — он атомарен', en: 'Call `writeFile` directly — it is atomic' } },
            { id: 'c', text: { ru: 'Использовать `appendFile`', en: 'Use `appendFile`' } },
            { id: 'd', text: { ru: "`writeFile` с флагом `'wx'`", en: "`writeFile` with the `'wx'` flag" } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Переименование в пределах одной файловой системы в POSIX атомарно: читатели видят либо старый файл, либо новый. `writeFile` пишет по частям и не атомарен, а `\'wx\'` вообще упадёт, если файл уже существует.',
            en: 'A rename within one file system is atomic on POSIX: readers see either the old file or the new one. `writeFile` writes in parts and is not atomic, and `\'wx\'` even fails when the file already exists.',
          },
          difficulty: 2,
        },
        {
          id: 'watch',
          kind: 'multiple',
          prompt: { ru: 'Что верно про `fs.watch`?', en: 'What is true about `fs.watch`?' },
          options: [
            { id: 'a', text: { ru: 'Поведение зависит от платформы', en: 'Its behaviour depends on the platform' } },
            { id: 'b', text: { ru: 'Одно сохранение файла может породить несколько событий', en: 'One file save can produce several events' } },
            { id: 'c', text: { ru: 'Аргумент `filename` передаётся всегда', en: 'The `filename` argument is always provided' } },
            { id: 'd', text: { ru: 'В отличие от него, `fs.watchFile` опрашивает файл через `stat`', en: 'Unlike it, `fs.watchFile` polls the file with `stat`' } },
          ],
          correct: ['a', 'b', 'd'],
          explanation: {
            ru: '`fs.watch` опирается на inotify, FSEvents или ReadDirectoryChangesW, поэтому события на разных ОС различаются и дублируются, а `filename` документация не гарантирует. `watchFile` — переносимый, но более дорогой опрос.',
            en: '`fs.watch` relies on inotify, FSEvents or ReadDirectoryChangesW, so events differ between systems and repeat, and the docs do not guarantee `filename`. `watchFile` is portable but more expensive polling.',
          },
          difficulty: 2,
        },
      ],
    },
    {
      id: 'http-server',
      title: { ru: 'HTTP-сервер', en: 'HTTP server' },
      summary: {
        ru: '`http.createServer`, запрос и ответ как потоки, заголовки и статус, чтение тела, маршрутизация, обработка ошибок и тайм-ауты.',
        en: '`http.createServer`, request and response as streams, headers and status, reading the body, routing, error handling and timeouts.',
      },
      sources: [
        { title: 'Node.js — HTTP', url: 'https://nodejs.org/api/http.html' },
        { title: 'Node.js Learn — Anatomy of an HTTP Transaction', url: 'https://nodejs.org/en/learn/http/anatomy-of-an-http-transaction' },
      ],
      quiz: [
        {
          id: 'headers-sent',
          kind: 'single',
          prompt: {
            ru: "Что произойдёт?\n\n```js\nhttp.createServer((req, res) => {\n  res.end('ok');\n  res.setHeader('X-Id', '1');\n});\n```",
            en: "What happens?\n\n```js\nhttp.createServer((req, res) => {\n  res.end('ok');\n  res.setHeader('X-Id', '1');\n});\n```",
          },
          options: [
            { id: 'a', text: { ru: 'Заголовок добавится к ответу', en: 'The header is added to the response' } },
            { id: 'b', text: { ru: '`setHeader` выбросит `ERR_HTTP_HEADERS_SENT`', en: '`setHeader` throws `ERR_HTTP_HEADERS_SENT`' } },
            { id: 'c', text: { ru: 'Вызов молча проигнорируется', en: 'The call is silently ignored' } },
            { id: 'd', text: { ru: 'Заголовок уйдёт как trailer после тела', en: 'The header is sent as a trailer after the body' } },
          ],
          correct: ['b'],
          explanation: {
            ru: '`end()` уже отправил заголовки вместе с телом, и `headersSent` стал `true`; после этого `setHeader` выбрасывает исключение. Trailer-заголовки задаются отдельным методом `addTrailers`.',
            en: '`end()` has already sent the headers together with the body, and `headersSent` became `true`; after that `setHeader` throws. Trailers are set with a separate `addTrailers` method.',
          },
          difficulty: 1,
        },
        {
          id: 'header-case',
          kind: 'single',
          prompt: {
            ru: 'Клиент отправил заголовок `Content-Type: application/json`. Как прочитать его на сервере?',
            en: 'The client sent `Content-Type: application/json`. How do you read it on the server?',
          },
          options: [
            { id: 'a', text: "`req.headers['content-type']`" },
            { id: 'b', text: "`req.headers['Content-Type']`" },
            { id: 'c', text: '`req.headers.ContentType`' },
            { id: 'd', text: "`req.rawHeaders['content-type']`" },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Node приводит имена заголовков в `req.headers` к нижнему регистру, поэтому ключ с заглавными буквами вернёт `undefined`. `rawHeaders` — плоский массив `[имя, значение, ...]`, а не объект.',
            en: 'Node lower-cases header names in `req.headers`, so a key with capital letters returns `undefined`. `rawHeaders` is a flat `[name, value, ...]` array, not an object.',
          },
          difficulty: 1,
        },
        {
          id: 'req-url',
          kind: 'single',
          prompt: {
            ru: 'Браузер открывает `http://api.example.com/users?page=2`. Чему равен `req.url` на сервере?',
            en: 'A browser opens `http://api.example.com/users?page=2`. What is `req.url` on the server?',
          },
          options: [
            { id: 'a', text: "`'/users?page=2'`" },
            { id: 'b', text: "`'http://api.example.com/users?page=2'`" },
            { id: 'c', text: "`'/users'`" },
            { id: 'd', text: "`'api.example.com/users?page=2'`" },
          ],
          correct: ['a'],
          explanation: {
            ru: '`req.url` — это цель из стартовой строки запроса: путь вместе со строкой запроса. Хост приходит отдельно в заголовке `host`, поэтому для разбора используют `new URL(req.url, base)`.',
            en: '`req.url` is the target from the request line: the path together with the query string. The host arrives separately in the `host` header, which is why parsing uses `new URL(req.url, base)`.',
          },
          difficulty: 1,
        },
        {
          id: 'body-reading',
          kind: 'multiple',
          prompt: {
            ru: 'Что обязательно должна делать функция чтения JSON-тела запроса на голом `node:http`?',
            en: 'What must a JSON body reader on plain `node:http` do?',
          },
          options: [
            { id: 'a', text: { ru: 'Ограничивать суммарный размер тела', en: 'Limit the total body size' } },
            { id: 'b', text: { ru: 'Склеивать буферы до декодирования в строку', en: 'Concatenate buffers before decoding to a string' } },
            { id: 'c', text: { ru: 'Отвечать `400` на ошибку `JSON.parse`', en: 'Answer `400` on a `JSON.parse` error' } },
            { id: 'd', text: { ru: 'Читать готовое значение из `req.body`', en: 'Read the ready value from `req.body`' } },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Без лимита клиент заполнит память, без склейки сломаются многобайтовые символы, а неверный JSON — ошибка клиента. `req.body` в `node:http` не существует: его заполняют middleware фреймворков.',
            en: 'Without a limit a client fills memory, without concatenation multibyte characters break, and invalid JSON is a client error. `req.body` does not exist in `node:http`: framework middleware fills it.',
          },
          difficulty: 2,
        },
        {
          id: 'async-throw',
          kind: 'single',
          prompt: {
            ru: "Что произойдёт при ошибке базы данных?\n\n```js\nhttp.createServer(async (req, res) => {\n  const user = await db.findUser(); // отклоняется\n  res.end(JSON.stringify(user));\n});\n```",
            en: "What happens on a database error?\n\n```js\nhttp.createServer(async (req, res) => {\n  const user = await db.findUser(); // rejects\n  res.end(JSON.stringify(user));\n});\n```",
          },
          options: [
            { id: 'a', text: { ru: 'Node автоматически ответит `500`', en: 'Node responds with `500` automatically' } },
            { id: 'b', text: { ru: 'Ответ не отправляется; отказ промиса не обработан, и в режиме по умолчанию `--unhandled-rejections=throw` процесс завершается', en: 'No response is sent; the rejection is unhandled, and in the default `--unhandled-rejections=throw` mode the process terminates' } },
            { id: 'c', text: { ru: 'Клиент получит `400`', en: 'The client gets `400`' } },
            { id: 'd', text: { ru: 'Node повторит вызов обработчика', en: 'Node calls the handler again' } },
          ],
          correct: ['b'],
          explanation: {
            ru: '`EventEmitter` игнорирует промис, который вернул слушатель, поэтому никто не ловит отказ и не отвечает клиенту. Автоматический `500` дают фреймворки (Fastify, Express 5), а не `node:http`.',
            en: '`EventEmitter` ignores the promise returned by the listener, so nobody catches the rejection or answers the client. An automatic `500` comes from frameworks (Fastify, Express 5), not from `node:http`.',
          },
          difficulty: 2,
        },
        {
          id: 'headers-timeout',
          kind: 'single',
          prompt: {
            ru: 'Атакующий открывает тысячи соединений и присылает заголовки по одному байту раз в несколько секунд (Slowloris). Какая настройка сервера ограничивает такую атаку?',
            en: 'An attacker opens thousands of connections and sends headers one byte every few seconds (Slowloris). Which server setting limits this attack?',
          },
          options: [
            { id: 'a', text: '`server.headersTimeout`' },
            { id: 'b', text: '`server.keepAliveTimeout`' },
            { id: 'c', text: '`server.timeout`' },
            { id: 'd', text: '`server.maxHeadersCount`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`headersTimeout` ограничивает общее время получения заголовков, как бы медленно ни шли байты. `server.timeout` следит за неактивностью сокета, а атакующий как раз поддерживает активность редкими байтами.',
            en: '`headersTimeout` limits the total time to receive the headers, however slowly the bytes arrive. `server.timeout` watches socket inactivity, and the attacker keeps the socket active with occasional bytes.',
          },
          difficulty: 3,
        },
      ],
      tasks: [
        {
          id: 'parse-http-request',
          title: { ru: 'Разбор HTTP-запроса', en: 'Parsing an HTTP request' },
          description: {
            ru: "Напишите `parseHttpRequest(text)`, которая разбирает текст запроса HTTP/1.x (строки разделены `\\r\\n`) и возвращает `{ method, path, query, version, headers, body }`.\n\n- Стартовая строка — ровно три части через один пробел: метод, цель, версия `HTTP/1.0` или `HTTP/1.1`; иначе `throw new Error(...)`.\n- `path` — цель до `?`; `query` — объект параметров строки запроса (значения декодированы, при повторе ключа побеждает последнее), `{}`, если её нет.\n- Заголовки идут до пустой строки; если пустой строки нет — ошибка. Имя приводится к нижнему регистру, значение обрезается по краям, повторяющиеся заголовки склеиваются через `', '`. Строка заголовка без `:` — ошибка. Разделитель — первое двоеточие (`Host: a:8080`).\n- `body` — ровно `Content-Length` символов после пустой строки (считайте тело ASCII); без `Content-Length` — `''`; если символов меньше — ошибка.",
            en: "Write `parseHttpRequest(text)` that parses the text of an HTTP/1.x request (lines separated by `\\r\\n`) and returns `{ method, path, query, version, headers, body }`.\n\n- The request line has exactly three parts separated by single spaces: method, target, version `HTTP/1.0` or `HTTP/1.1`; otherwise `throw new Error(...)`.\n- `path` is the target before `?`; `query` is an object of the query-string parameters (values decoded, the last one wins on a repeated key), `{}` when there is none.\n- Headers run until an empty line; no empty line is an error. The name is lower-cased, the value trimmed, repeated headers are joined with `', '`. A header line without `:` is an error. The separator is the first colon (`Host: a:8080`).\n- `body` is exactly `Content-Length` characters after the empty line (treat the body as ASCII); without `Content-Length` it is `''`; fewer characters is an error.",
          },
          difficulty: 2,
          language: 'javascript',
          starter: `function parseHttpRequest(text) {
  const [requestLine] = text.split('\\n');
  const [method, path, version] = requestLine.split(' ');
  return { method, path, query: {}, version, headers: {}, body: '' };
}
`,
          solution: `function parseHttpRequest(text) {
  const headerEnd = text.indexOf('\\r\\n\\r\\n');
  if (headerEnd === -1) throw new Error('Incomplete headers');
  const [requestLine, ...headerLines] = text.slice(0, headerEnd).split('\\r\\n');

  const parts = requestLine.split(' ');
  if (parts.length !== 3 || !/^HTTP\\/1\\.[01]$/.test(parts[2])) throw new Error('Bad request line');
  const [method, target, version] = parts;

  const queryStart = target.indexOf('?');
  const path = queryStart === -1 ? target : target.slice(0, queryStart);
  const query = queryStart === -1 ? {} : Object.fromEntries(new URLSearchParams(target.slice(queryStart + 1)));

  const headers = {};
  for (const line of headerLines) {
    const colon = line.indexOf(':');
    if (colon <= 0) throw new Error('Bad header line');
    const name = line.slice(0, colon).trim().toLowerCase();
    const value = line.slice(colon + 1).trim();
    headers[name] = name in headers ? headers[name] + ', ' + value : value;
  }

  const rest = text.slice(headerEnd + 4);
  let body = '';
  if ('content-length' in headers) {
    const length = Number(headers['content-length']);
    if (!Number.isInteger(length) || length < 0) throw new Error('Bad Content-Length');
    if (rest.length < length) throw new Error('Incomplete body');
    body = rest.slice(0, length);
  }
  return { method, path, query, version, headers, body };
}
`,
          tests: `
const CRLF = '\\r\\n';

test('parses the request line, query and headers', () => {
  const request = parseHttpRequest(
    'GET /search?q=node%20js&page=2 HTTP/1.1' + CRLF +
    'Host: api.example.com:8080' + CRLF +
    'Accept:   text/html  ' + CRLF + CRLF,
  );
  expect(request.method).toBe('GET');
  expect(request.path).toBe('/search');
  expect(request.query).toEqual({ q: 'node js', page: '2' });
  expect(request.version).toBe('HTTP/1.1');
  expect(request.headers).toEqual({ host: 'api.example.com:8080', accept: 'text/html' });
  expect(request.body).toBe('');
});

test('lower-cases names and joins repeated headers', () => {
  const request = parseHttpRequest(
    'GET / HTTP/1.1' + CRLF + 'X-Tag: a' + CRLF + 'x-tag: b' + CRLF + 'CONTENT-TYPE: text/plain' + CRLF + CRLF,
  );
  expect(request.headers).toEqual({ 'x-tag': 'a, b', 'content-type': 'text/plain' });
  expect(request.query).toEqual({});
});

test('reads exactly Content-Length characters of the body', () => {
  const request = parseHttpRequest(
    'POST /users HTTP/1.1' + CRLF + 'Content-Length: 13' + CRLF + CRLF + '{"name":"Al"}GET /next HTTP/1.1',
  );
  expect(request.body).toBe('{"name":"Al"}');
});

test('rejects malformed request lines', () => {
  expect(() => parseHttpRequest('GET /  HTTP/1.1' + CRLF + CRLF)).toThrow();
  expect(() => parseHttpRequest('GET / HTTP/2.0' + CRLF + CRLF)).toThrow();
  expect(() => parseHttpRequest('GET /' + CRLF + CRLF)).toThrow();
});

test('rejects missing end of headers, bad header lines and short bodies', () => {
  expect(() => parseHttpRequest('GET / HTTP/1.1' + CRLF + 'Host: a')).toThrow();
  expect(() => parseHttpRequest('GET / HTTP/1.1' + CRLF + 'oops' + CRLF + CRLF)).toThrow();
  expect(() => parseHttpRequest('POST / HTTP/1.1' + CRLF + 'Content-Length: 10' + CRLF + CRLF + 'short')).toThrow();
});
`,
          hints: [
            {
              ru: 'Найдите конец заголовков через `indexOf` двойного `\\r\\n`, разделите заголовочную часть на строки, а тело возьмите из остатка.',
              en: 'Find the end of the headers with `indexOf` of a double `\\r\\n`, split the header part into lines, and take the body from the rest.',
            },
            {
              ru: 'Для строки запроса удобен `URLSearchParams` и `Object.fromEntries`.',
              en: '`URLSearchParams` with `Object.fromEntries` handles the query string.',
            },
          ],
        },
      ],
    },
    {
      id: 'http-keep-alive',
      title: { ru: 'Keep-alive и жизненный цикл соединений', en: 'Keep-alive and connection lifecycle' },
      summary: {
        ru: 'Постоянные соединения, keepAliveTimeout и тайм-ауты балансировщика, http.Agent, плавная остановка сервера.',
        en: 'Persistent connections, keepAliveTimeout and load balancer timeouts, http.Agent, graceful server shutdown.',
      },
      sources: [
        { title: 'Node.js — HTTP: server.keepAliveTimeout', url: 'https://nodejs.org/api/http.html#serverkeepalivetimeout' },
        { title: 'Node.js — HTTP: Class http.Agent', url: 'https://nodejs.org/api/http.html#class-httpagent' },
        { title: 'MDN — Connection management in HTTP/1.x', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Connection_management_in_HTTP_1.x' },
      ],
      quiz: [
        {
          id: 'http11-default',
          kind: 'single',
          prompt: {
            ru: 'Что происходит с TCP-соединением после ответа в HTTP/1.1 по умолчанию?',
            en: 'What happens to the TCP connection after a response in HTTP/1.1 by default?',
          },
          options: [
            { id: 'a', text: { ru: 'Остаётся открытым для следующих запросов, если никто не отправил `Connection: close`', en: 'It stays open for further requests unless someone sent `Connection: close`' } },
            { id: 'b', text: { ru: 'Закрывается, если клиент не отправил `Connection: keep-alive`', en: 'It closes unless the client sent `Connection: keep-alive`' } },
            { id: 'c', text: { ru: 'Переключается на HTTP/2', en: 'It switches to HTTP/2' } },
            { id: 'd', text: { ru: 'Закрывается всегда', en: 'It always closes' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'В HTTP/1.1 соединения постоянные по умолчанию. Явный `Connection: keep-alive` нужен был в HTTP/1.0 — это и описывает второй вариант.',
            en: 'In HTTP/1.1 connections are persistent by default. An explicit `Connection: keep-alive` was required in HTTP/1.0, which is what the second option describes.',
          },
          difficulty: 1,
        },
        {
          id: 'lb-502',
          kind: 'single',
          prompt: {
            ru: 'Сервис на Node стоит за балансировщиком с тайм-аутом простоя 60 секунд. Изредка клиенты получают `502`, а в логах Node ошибок нет. Что исправит проблему?',
            en: 'A Node service runs behind a load balancer with a 60-second idle timeout. Occasionally clients get `502`, and Node logs show no errors. What fixes it?',
          },
          options: [
            { id: 'a', text: { ru: 'Поднять `server.keepAliveTimeout` выше 60 секунд (и `headersTimeout` выше него)', en: 'Raise `server.keepAliveTimeout` above 60 seconds (and `headersTimeout` above it)' } },
            { id: 'b', text: { ru: 'Снизить `server.keepAliveTimeout` до 1 секунды', en: 'Lower `server.keepAliveTimeout` to 1 second' } },
            { id: 'c', text: { ru: 'Увеличить `maxSockets` у `http.globalAgent`', en: 'Increase `maxSockets` of `http.globalAgent`' } },
            { id: 'd', text: { ru: 'Увеличить `server.requestTimeout`', en: 'Increase `server.requestTimeout`' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Node закрывает простаивающее соединение через 5 секунд, а балансировщик считает его живым до 60 и отправляет туда запрос. Соединение должна закрывать сторона, которая его переиспользует, поэтому тайм-аут сервера должен быть длиннее. Снижение тайм-аута делает гонку только чаще; `globalAgent` относится к исходящим запросам.',
            en: 'Node closes an idle connection after 5 seconds, while the load balancer considers it alive for up to 60 and sends a request over it. The side that reuses the connection must be the one closing it, so the server timeout must be longer. Lowering it only makes the race more frequent; `globalAgent` concerns outgoing requests.',
          },
          difficulty: 3,
        },
        {
          id: 'agent-options',
          kind: 'multiple',
          prompt: {
            ru: 'Что делает агент `new http.Agent({ keepAlive: true, maxSockets: 10 })`?',
            en: 'What does `new http.Agent({ keepAlive: true, maxSockets: 10 })` do?',
          },
          options: [
            { id: 'a', text: { ru: 'Переиспользует сокеты после получения ответа', en: 'Reuses sockets after a response is received' } },
            { id: 'b', text: { ru: 'Держит не больше 10 одновременных сокетов на хост, остальные запросы ждут в очереди', en: 'Keeps at most 10 concurrent sockets per host, other requests wait in a queue' } },
            { id: 'c', text: { ru: 'Отклоняет одиннадцатый параллельный запрос с ошибкой', en: 'Rejects the eleventh parallel request with an error' } },
            { id: 'd', text: { ru: 'Включает HTTP/2', en: 'Enables HTTP/2' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: '`maxSockets` не отклоняет запросы, а ставит их в очередь агента. HTTP/2 реализован отдельным модулем `node:http2`, агент `node:http` работает с HTTP/1.1.',
            en: '`maxSockets` does not reject requests; it queues them in the agent. HTTP/2 lives in the separate `node:http2` module, the `node:http` agent speaks HTTP/1.1.',
          },
          difficulty: 2,
        },
        {
          id: 'graceful',
          kind: 'single',
          prompt: {
            ru: 'Процесс получил `SIGTERM`. Как остановить HTTP-сервер, не обрывая текущие запросы?',
            en: 'The process received `SIGTERM`. How do you stop the HTTP server without cutting off requests in progress?',
          },
          options: [
            { id: 'a', text: { ru: 'Вызвать `server.close()` и выйти в его колбэке, поставив жёсткий срок через таймер', en: 'Call `server.close()` and exit in its callback, with a hard deadline timer' } },
            { id: 'b', text: { ru: 'Сразу вызвать `process.exit(0)`', en: 'Call `process.exit(0)` immediately' } },
            { id: 'c', text: { ru: 'Сначала вызвать `server.closeAllConnections()`', en: 'Call `server.closeAllConnections()` first' } },
            { id: 'd', text: { ru: 'Игнорировать сигнал, пока трафик не закончится', en: 'Ignore the signal until traffic stops' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`server.close()` перестаёт принимать новые соединения и ждёт завершения текущих, а таймер не даёт зависшему соединению держать процесс вечно. `closeAllConnections()` и `process.exit` обрывают активные запросы.',
            en: '`server.close()` stops accepting new connections and waits for the current ones, while the timer keeps a stuck connection from holding the process forever. `closeAllConnections()` and `process.exit` cut off active requests.',
          },
          difficulty: 2,
        },
        {
          id: 'tcp-vs-http',
          kind: 'single',
          prompt: {
            ru: 'Что настраивает опция `keepAliveMsecs` у `http.Agent`?',
            en: 'What does the `keepAliveMsecs` option of `http.Agent` configure?',
          },
          options: [
            { id: 'a', text: { ru: 'Начальную задержку TCP keep-alive проб на сокете', en: 'The initial delay of TCP keep-alive probes on the socket' } },
            { id: 'b', text: { ru: 'Сколько простаивающий сокет хранится в пуле', en: 'How long an idle socket is kept in the pool' } },
            { id: 'c', text: { ru: 'То же, что `server.keepAliveTimeout`, но на клиенте', en: 'The same as `server.keepAliveTimeout`, but on the client' } },
            { id: 'd', text: { ru: 'Максимальную длительность запроса', en: 'The maximum request duration' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Несмотря на имя, `keepAliveMsecs` относится к TCP keep-alive — служебным пакетам, обнаруживающим мёртвого собеседника. Время жизни простаивающего сокета в пуле задаётся опцией `timeout`.',
            en: 'Despite the name, `keepAliveMsecs` concerns TCP keep-alive — probe packets that detect a dead peer. How long an idle socket stays in the pool is set by the `timeout` option.',
          },
          difficulty: 3,
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'content-length-bytes',
      kind: 'single',
      prompt: {
        ru: "Что не так с этим ответом?\n\n```js\nconst body = 'Привет';\nres.setHeader('Content-Length', body.length);\nres.end(body);\n```",
        en: "What is wrong with this response?\n\n```js\nconst body = 'Привет';\nres.setHeader('Content-Length', body.length);\nres.end(body);\n```",
      },
      options: [
        { id: 'a', text: { ru: '`Content-Length` измеряется в байтах: в UTF-8 это 12 байт, а объявлено 6; нужен `Buffer.byteLength(body)`', en: '`Content-Length` is in bytes: this is 12 bytes in UTF-8 but 6 are declared; use `Buffer.byteLength(body)`' } },
        { id: 'b', text: { ru: 'Ничего: длина считается в символах', en: 'Nothing: the length counts characters' } },
        { id: 'c', text: { ru: 'Ничего: Node пересчитает `Content-Length` сам', en: 'Nothing: Node recalculates `Content-Length` itself' } },
        { id: 'd', text: { ru: 'Кириллицу нельзя отправить без base64', en: 'Cyrillic cannot be sent without base64' } },
      ],
      correct: ['a'],
      explanation: {
        ru: '`string.length` считает кодовые единицы UTF-16, а заголовок — байты тела. Каждая кириллическая буква занимает 2 байта, поэтому клиент прочитает только половину ответа. Node не исправляет объявленную длину.',
        en: '`string.length` counts UTF-16 code units, while the header counts body bytes. Each Cyrillic letter takes 2 bytes, so the client reads only half of the response. Node does not fix the declared length.',
      },
      difficulty: 2,
    },
    {
      id: 'serve-video',
      kind: 'single',
      prompt: {
        ru: 'Как отдать клиенту видеофайл на 2 ГБ из обработчика HTTP-запроса?',
        en: 'How do you send a 2 GB video file to a client from an HTTP handler?',
      },
      options: [
        { id: 'a', text: '`await pipeline(createReadStream(path), res)`' },
        { id: 'b', text: '`res.end(await readFile(path))`' },
        { id: 'c', text: '`res.end(readFileSync(path))`' },
        { id: 'd', text: "`res.end((await readFile(path)).toString('base64'))`" },
      ],
      correct: ['a'],
      explanation: {
        ru: '`res` — Writable, поэтому файловый поток можно подключить к нему через `pipeline`: память ограничена буферами, медленный клиент притормаживает чтение диска, а обрыв соединения закрывает файл. Остальные варианты держат весь файл в памяти на каждый запрос.',
        en: '`res` is a Writable, so the file stream can be connected to it with `pipeline`: memory is bounded by buffers, a slow client slows down disk reads, and a dropped connection closes the file. The other options hold the whole file in memory per request.',
      },
      difficulty: 1,
    },
    {
      id: 'thread-pool-contention',
      kind: 'single',
      prompt: {
        ru: 'Сервис одновременно выполняет много `fs.readFile` с медленного сетевого диска и `crypto.pbkdf2` для входа пользователей. Время входа резко выросло, хотя CPU почти свободен. Почему?',
        en: 'A service runs many `fs.readFile` calls on a slow network disk alongside `crypto.pbkdf2` for logins. Login latency spiked although the CPU is mostly idle. Why?',
      },
      options: [
        { id: 'a', text: { ru: 'Обе операции делят пул потоков libuv (по умолчанию 4), и `pbkdf2` ждёт в очереди за чтением файлов', en: 'Both share the libuv thread pool (4 by default), and `pbkdf2` waits in the queue behind file reads' } },
        { id: 'b', text: { ru: 'Асинхронный `readFile` блокирует event loop', en: 'Async `readFile` blocks the event loop' } },
        { id: 'c', text: { ru: 'Сборщик мусора останавливает потоки ради буферов', en: 'The garbage collector pauses threads for the buffers' } },
        { id: 'd', text: { ru: '`pbkdf2` всегда синхронный', en: '`pbkdf2` is always synchronous' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Файловые операции и `crypto.pbkdf2` выполняются в одном пуле потоков. Медленный диск занимает все потоки ожиданием, и криптография стоит в очереди. Помогают ограничение параллельных чтений и увеличение `UV_THREADPOOL_SIZE`; event loop при этом не заблокирован.',
        en: 'File operations and `crypto.pbkdf2` run in the same thread pool. A slow disk keeps all threads waiting, and crypto work queues up. Limiting parallel reads and raising `UV_THREADPOOL_SIZE` help; the event loop itself is not blocked.',
      },
      difficulty: 3,
    },
    {
      id: 'body-string-concat',
      kind: 'single',
      prompt: {
        ru: "Какая ошибка в этом коде?\n\n```js\nlet body = '';\nreq.on('data', (chunk) => { body += chunk; });\nreq.on('end', () => handle(JSON.parse(body)));\n```",
        en: "What is the bug in this code?\n\n```js\nlet body = '';\nreq.on('data', (chunk) => { body += chunk; });\nreq.on('end', () => handle(JSON.parse(body)));\n```",
      },
      options: [
        { id: 'a', text: { ru: 'Каждый Buffer декодируется отдельно, и символ UTF-8 на границе фрагментов превращается в `�`; размер тела тоже не ограничен', en: 'Each Buffer is decoded separately, so a UTF-8 character on a chunk boundary turns into `�`; the body size is not limited either' } },
        { id: 'b', text: { ru: 'Ошибки нет', en: 'There is no bug' } },
        { id: 'c', text: { ru: 'Фрагменты приходят в случайном порядке', en: 'Chunks arrive in random order' } },
        { id: 'd', text: { ru: 'После 16 КиБ данные теряются', en: 'Data after 16 KiB is lost' } },
      ],
      correct: ['a'],
      explanation: {
        ru: '`body += chunk` неявно вызывает `chunk.toString()` для каждого фрагмента. Нужно собирать буферы и декодировать их один раз через `Buffer.concat` или включить `req.setEncoding(\'utf8\')`, а заодно считать размер. Порядок фрагментов сохраняется, данные не теряются.',
        en: '`body += chunk` implicitly calls `chunk.toString()` for each chunk. Collect buffers and decode once with `Buffer.concat`, or enable `req.setEncoding(\'utf8\')`, and count the size along the way. Chunk order is preserved and no data is lost.',
      },
      difficulty: 2,
    },
  ],
  tasks: [
    {
      id: 'parse-range',
      title: { ru: 'Заголовок Range для отдачи файла', en: 'The Range header for serving a file' },
      description: {
        ru: "Видеоплеер запрашивает часть файла заголовком `Range`, а сервер отвечает `206` и читает байты через `createReadStream(path, { start, end })`. Напишите `parseRange(header, size)`, где `size` — размер файла в байтах.\n\nПоддерживается один диапазон: `bytes=START-END`, `bytes=START-` и `bytes=-SUFFIX` (последние `SUFFIX` байт). Результат:\n\n- `{ status: 200 }` — заголовка нет или он не подходит под синтаксис (несколько диапазонов, пробелы, буквы, пустые обе границы, `START > END`): такой заголовок игнорируется;\n- `{ status: 416, contentRange: 'bytes */SIZE' }` — диапазон корректен, но невыполним: `START >= size`, `SUFFIX` равен 0 или файл пустой;\n- `{ status: 206, start, end, contentRange: 'bytes START-END/SIZE' }` — границы включительно; `END` обрезается до `size - 1`, суффикс длиннее файла даёт весь файл.",
        en: "A video player requests part of a file with the `Range` header, and the server answers `206` and reads the bytes with `createReadStream(path, { start, end })`. Write `parseRange(header, size)`, where `size` is the file size in bytes.\n\nOne range is supported: `bytes=START-END`, `bytes=START-` and `bytes=-SUFFIX` (the last `SUFFIX` bytes). The result:\n\n- `{ status: 200 }` — no header, or it does not match the syntax (several ranges, spaces, letters, both bounds empty, `START > END`): such a header is ignored;\n- `{ status: 416, contentRange: 'bytes */SIZE' }` — the range is valid but unsatisfiable: `START >= size`, `SUFFIX` is 0 or the file is empty;\n- `{ status: 206, start, end, contentRange: 'bytes START-END/SIZE' }` — inclusive bounds; `END` is clamped to `size - 1`, a suffix longer than the file gives the whole file.",
      },
      difficulty: 2,
      language: 'javascript',
      starter: `function parseRange(header, size) {
  return { status: 200 };
}
`,
      solution: `function parseRange(header, size) {
  const match = /^bytes=(\\d*)-(\\d*)$/.exec(header ?? '');
  if (!match || (match[1] === '' && match[2] === '')) return { status: 200 };
  const unsatisfiable = { status: 416, contentRange: 'bytes */' + size };

  let start;
  let end;
  if (match[1] === '') {
    const suffix = Number(match[2]);
    if (suffix === 0 || size === 0) return unsatisfiable;
    start = Math.max(0, size - suffix);
    end = size - 1;
  } else {
    start = Number(match[1]);
    end = match[2] === '' ? Infinity : Number(match[2]);
    if (start > end) return { status: 200 };
    if (start >= size) return unsatisfiable;
    end = Math.min(end, size - 1);
  }
  return { status: 206, start, end, contentRange: 'bytes ' + start + '-' + end + '/' + size };
}
`,
      tests: `
test('a closed range', () => {
  expect(parseRange('bytes=0-499', 1000)).toEqual({ status: 206, start: 0, end: 499, contentRange: 'bytes 0-499/1000' });
});

test('an open range and clamping of the end', () => {
  expect(parseRange('bytes=900-', 1000)).toEqual({ status: 206, start: 900, end: 999, contentRange: 'bytes 900-999/1000' });
  expect(parseRange('bytes=990-5000', 1000)).toEqual({ status: 206, start: 990, end: 999, contentRange: 'bytes 990-999/1000' });
});

test('a suffix range', () => {
  expect(parseRange('bytes=-100', 1000)).toEqual({ status: 206, start: 900, end: 999, contentRange: 'bytes 900-999/1000' });
  expect(parseRange('bytes=-5000', 1000)).toEqual({ status: 206, start: 0, end: 999, contentRange: 'bytes 0-999/1000' });
});

test('unsatisfiable ranges', () => {
  expect(parseRange('bytes=1000-', 1000)).toEqual({ status: 416, contentRange: 'bytes */1000' });
  expect(parseRange('bytes=-0', 1000)).toEqual({ status: 416, contentRange: 'bytes */1000' });
  expect(parseRange('bytes=0-10', 0)).toEqual({ status: 416, contentRange: 'bytes */0' });
});

test('missing or malformed headers are ignored', () => {
  expect(parseRange(undefined, 1000)).toEqual({ status: 200 });
  expect(parseRange('bytes=-', 1000)).toEqual({ status: 200 });
  expect(parseRange('bytes=500-100', 1000)).toEqual({ status: 200 });
  expect(parseRange('bytes=0-1,5-9', 1000)).toEqual({ status: 200 });
  expect(parseRange('items=0-1', 1000)).toEqual({ status: 200 });
  expect(parseRange('bytes= 0-1', 1000)).toEqual({ status: 200 });
});
`,
      hints: [
        {
          ru: 'Одно регулярное выражение `^bytes=(\\d*)-(\\d*)$` отсекает весь неверный синтаксис; дальше разберите три случая: суффикс, открытый и закрытый диапазон.',
          en: 'One regular expression `^bytes=(\\d*)-(\\d*)$` rejects all invalid syntax; then handle three cases: suffix, open and closed range.',
        },
      ],
    },
  ],
};
