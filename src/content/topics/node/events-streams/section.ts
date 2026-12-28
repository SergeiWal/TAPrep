import type { SectionDef } from '../../../types';

export const eventsStreams: SectionDef = {
  id: 'events-streams',
  title: { ru: 'События и потоки', en: 'Events and streams' },
  summary: {
    ru: 'EventEmitter, четыре типа потоков, обратное давление и pipeline: как Node.js передаёт данные по частям, не переполняя память.',
    en: 'EventEmitter, the four stream types, backpressure and pipeline: how Node.js moves data in pieces without exhausting memory.',
  },
  articles: [
    {
      id: 'event-emitter',
      title: { ru: 'EventEmitter', en: 'EventEmitter' },
      summary: {
        ru: 'Синхронная доставка событий, once и off, особое событие error, предупреждение об утечке и помощники events.once/events.on.',
        en: 'Synchronous event delivery, once and off, the special error event, the leak warning and the events.once/events.on helpers.',
      },
      sources: [
        { title: 'Node.js — Events', url: 'https://nodejs.org/api/events.html' },
        { title: 'Node.js Learn — The Node.js Event emitter', url: 'https://nodejs.org/en/learn/asynchronous-work/the-nodejs-event-emitter' },
      ],
      quiz: [
        {
          id: 'emit-sync',
          kind: 'single',
          prompt: {
            ru: "Что выведет код?\n\n```js\nconst e = new EventEmitter();\ne.on('x', () => console.log('A'));\nconsole.log('1');\ne.emit('x');\nconsole.log('2');\n```",
            en: "What does the code print?\n\n```js\nconst e = new EventEmitter();\ne.on('x', () => console.log('A'));\nconsole.log('1');\ne.emit('x');\nconsole.log('2');\n```",
          },
          options: [
            { id: 'a', text: '`1 A 2`' },
            { id: 'b', text: '`1 2 A`' },
            { id: 'c', text: '`A 1 2`' },
            { id: 'd', text: '`1 2`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`emit` вызывает слушателей синхронно и возвращает управление только после последнего. Вариант `1 2 A` был бы верен, если бы `emit` откладывал вызов в очередь, но EventEmitter этого не делает.',
            en: '`emit` calls the listeners synchronously and returns only after the last one. `1 2 A` would be right if `emit` deferred the call to a queue, but EventEmitter does not do that.',
          },
          difficulty: 1,
        },
        {
          id: 'error-without-listener',
          kind: 'single',
          prompt: {
            ru: "Что произойдёт при вызове `emitter.emit('error', new Error('boom'))`, если слушателя `'error'` нет?",
            en: "What happens on `emitter.emit('error', new Error('boom'))` when there is no `'error'` listener?",
          },
          options: [
            { id: 'a', text: { ru: '`emit` вернёт `false`, событие проигнорируется', en: '`emit` returns `false` and the event is ignored' } },
            { id: 'b', text: { ru: '`emit` выбросит эту ошибку', en: '`emit` throws that error' } },
            { id: 'c', text: { ru: 'Node выведет предупреждение и продолжит работу', en: 'Node prints a warning and continues' } },
            { id: 'd', text: { ru: 'Событие сохранится до появления слушателя', en: 'The event is kept until a listener is added' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Для `error` действует особое правило: без слушателя `emit` выбрасывает переданную ошибку, и обычно процесс падает. Для любого другого события без слушателей `emit` действительно просто вернул бы `false`.',
            en: '`error` has a special rule: without a listener `emit` throws the passed error, and usually the process crashes. For any other event without listeners `emit` would indeed just return `false`.',
          },
          difficulty: 1,
        },
        {
          id: 'once-reemit',
          kind: 'single',
          prompt: {
            ru: "Что выведет код?\n\n```js\nconst e = new EventEmitter();\nlet calls = 0;\ne.once('tick', () => {\n  calls++;\n  e.emit('tick');\n});\ne.emit('tick');\nconsole.log(calls);\n```",
            en: "What does the code print?\n\n```js\nconst e = new EventEmitter();\nlet calls = 0;\ne.once('tick', () => {\n  calls++;\n  e.emit('tick');\n});\ne.emit('tick');\nconsole.log(calls);\n```",
          },
          options: [
            { id: 'a', text: '`1`' },
            { id: 'b', text: '`2`' },
            { id: 'c', text: { ru: '`RangeError`: переполнение стека', en: '`RangeError`: stack overflow' } },
            { id: 'd', text: '`0`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Обёртка `once` удаляет слушателя до вызова исходной функции, поэтому вложенный `emit` не находит слушателей. Бесконечной рекурсии нет: она была бы при `on` вместо `once`.',
            en: 'The `once` wrapper removes the listener before calling the original function, so the nested `emit` finds no listeners. There is no infinite recursion: that would happen with `on` instead of `once`.',
          },
          difficulty: 2,
        },
        {
          id: 'max-listeners',
          kind: 'multiple',
          prompt: {
            ru: 'Что верно про `MaxListenersExceededWarning`?',
            en: 'What is true about `MaxListenersExceededWarning`?',
          },
          options: [
            { id: 'a', text: { ru: 'По умолчанию появляется, когда на одно событие добавлено больше 10 слушателей', en: 'By default it appears when more than 10 listeners are added for one event' } },
            { id: 'b', text: { ru: 'Одиннадцатый слушатель не добавляется', en: 'The eleventh listener is not added' } },
            { id: 'c', text: { ru: 'Часто указывает на утечку: слушатель добавляется на каждый запрос и не удаляется', en: 'It often points to a leak: a listener is added per request and never removed' } },
            { id: 'd', text: { ru: '`setMaxListeners(0)` снимает лимит', en: '`setMaxListeners(0)` removes the limit' } },
          ],
          correct: ['a', 'c', 'd'],
          explanation: {
            ru: 'Это только предупреждение: слушатель всё равно добавляется, поэтому вариант про «не добавляется» неверен. Лимит по умолчанию — 10, `0` снимает его, а сам сигнал чаще всего означает подписку без отписки.',
            en: 'It is only a warning: the listener is still added, so the "not added" option is wrong. The default limit is 10, `0` removes it, and the signal usually means a subscription without unsubscription.',
          },
          difficulty: 2,
        },
        {
          id: 'events-once',
          kind: 'single',
          prompt: {
            ru: "Чем выполнится `await once(emitter, 'data')`, если затем вызвать `emitter.emit('data', 1, 2)`?",
            en: "What does `await once(emitter, 'data')` resolve with when `emitter.emit('data', 1, 2)` is called afterwards?",
          },
          options: [
            { id: 'a', text: '`1`' },
            { id: 'b', text: '`[1, 2]`' },
            { id: 'c', text: '`{ args: [1, 2] }`' },
            { id: 'd', text: '`undefined`' },
          ],
          correct: ['b'],
          explanation: {
            ru: '`events.once` выполняет промис массивом всех аргументов испускания, поэтому обычно пишут `const [value] = await once(...)`. Только первый аргумент вернулся бы, если бы помощник был устроен как обычный промис с одним значением.',
            en: '`events.once` resolves with an array of all emitted arguments, which is why code usually reads `const [value] = await once(...)`. Only the first argument would come back if the helper behaved like a single-value promise.',
          },
          difficulty: 2,
        },
        {
          id: 'remove-during-emit',
          kind: 'single',
          prompt: {
            ru: "Что выведет код?\n\n```js\nconst e = new EventEmitter();\nconst b = () => console.log('B');\ne.on('x', () => {\n  console.log('A');\n  e.off('x', b);\n});\ne.on('x', b);\ne.emit('x');\ne.emit('x');\n```",
            en: "What does the code print?\n\n```js\nconst e = new EventEmitter();\nconst b = () => console.log('B');\ne.on('x', () => {\n  console.log('A');\n  e.off('x', b);\n});\ne.on('x', b);\ne.emit('x');\ne.emit('x');\n```",
          },
          options: [
            { id: 'a', text: '`A B A`' },
            { id: 'b', text: '`A A`' },
            { id: 'c', text: '`A B A B`' },
            { id: 'd', text: '`A`' },
          ],
          correct: ['a'],
          explanation: {
            ru: '`emit` обходит копию массива слушателей, поэтому удаление `b` во время первого `emit` на него не влияет: `B` всё равно выводится. Ко второму `emit` слушатель уже удалён. Вариант `A A` предполагает обход живого массива.',
            en: '`emit` iterates over a copy of the listener array, so removing `b` during the first `emit` does not affect it: `B` is still printed. By the second `emit` the listener is gone. `A A` assumes iteration over the live array.',
          },
          difficulty: 3,
        },
      ],
      tasks: [
        {
          id: 'event-emitter',
          title: { ru: 'Свой EventEmitter', en: 'Your own EventEmitter' },
          description: {
            ru: "Реализуйте класс `EventEmitter` с методами:\n\n- `on(name, listener)` — добавляет слушателя в конец, возвращает `this`;\n- `once(name, listener)` — слушатель вызывается один раз и удаляется **до** вызова; `off(name, listener)` с исходной функцией тоже должен его удалять;\n- `off(name, listener)` — удаляет одну регистрацию, возвращает `this`;\n- `emit(name, ...args)` — синхронно вызывает слушателей по порядку с `this`, равным эмиттеру; изменения списка во время `emit` не влияют на текущий вызов; возвращает `true`, если слушатели были, иначе `false`;\n- `listenerCount(name)`.\n\nЕсли испущено `'error'` и слушателей нет, `emit` выбрасывает переданную ошибку, а если передана не ошибка — `new Error(...)` с любым текстом.",
            en: "Implement an `EventEmitter` class with:\n\n- `on(name, listener)` — appends a listener, returns `this`;\n- `once(name, listener)` — the listener runs once and is removed **before** the call; `off(name, listener)` with the original function must remove it as well;\n- `off(name, listener)` — removes one registration, returns `this`;\n- `emit(name, ...args)` — calls the listeners synchronously in order with `this` set to the emitter; changes to the list during `emit` do not affect the current call; returns `true` if there were listeners, `false` otherwise;\n- `listenerCount(name)`.\n\nWhen `'error'` is emitted and there are no listeners, `emit` throws the passed error, or a `new Error(...)` with any message if the value is not an error.",
          },
          difficulty: 2,
          language: 'javascript',
          starter:
            'class EventEmitter {\n  on(name, listener) {\n    return this;\n  }\n\n  once(name, listener) {\n    return this;\n  }\n\n  off(name, listener) {\n    return this;\n  }\n\n  emit(name, ...args) {\n    return false;\n  }\n\n  listenerCount(name) {\n    return 0;\n  }\n}\n',
          solution: `class EventEmitter {
  constructor() {
    this._events = new Map();
  }

  on(name, listener) {
    const list = this._events.get(name) ?? [];
    list.push(listener);
    this._events.set(name, list);
    return this;
  }

  once(name, listener) {
    const wrapper = (...args) => {
      this.off(name, wrapper);
      listener.apply(this, args);
    };
    wrapper.original = listener;
    return this.on(name, wrapper);
  }

  off(name, listener) {
    const list = this._events.get(name);
    if (!list) return this;
    for (let i = list.length - 1; i >= 0; i--) {
      if (list[i] === listener || list[i].original === listener) {
        list.splice(i, 1);
        break;
      }
    }
    return this;
  }

  emit(name, ...args) {
    const list = this._events.get(name);
    if (!list || list.length === 0) {
      if (name === 'error') {
        throw args[0] instanceof Error ? args[0] : new Error('Unhandled error: ' + String(args[0]));
      }
      return false;
    }
    for (const listener of [...list]) listener.apply(this, args);
    return true;
  }

  listenerCount(name) {
    return this._events.get(name)?.length ?? 0;
  }
}
`,
          tests: `
test('calls listeners synchronously, in order, with arguments', () => {
  const e = new EventEmitter();
  const log = [];
  e.on('x', (a, b) => log.push('first ' + a + b));
  e.on('x', (a, b) => log.push('second ' + a + b));
  log.push('before');
  expect(e.emit('x', 1, 2)).toBe(true);
  log.push('after');
  expect(log).toEqual(['before', 'first 12', 'second 12', 'after']);
});

test('emit returns false without listeners and on() chains', () => {
  const e = new EventEmitter();
  expect(e.emit('nothing')).toBe(false);
  expect(e.on('a', () => {})).toBe(e);
  expect(e.off('a', () => {})).toBe(e);
});

test('listener this is the emitter', () => {
  const e = new EventEmitter();
  let self;
  e.on('x', function () { self = this; });
  e.emit('x');
  expect(self).toBe(e);
});

test('once runs one time even when it re-emits', () => {
  const e = new EventEmitter();
  const listener = fn(() => e.emit('tick'));
  e.once('tick', listener);
  e.emit('tick');
  e.emit('tick');
  expect(listener).toHaveBeenCalledTimes(1);
  expect(e.listenerCount('tick')).toBe(0);
});

test('off removes a once listener by the original function', () => {
  const e = new EventEmitter();
  const listener = fn();
  e.once('x', listener);
  e.off('x', listener);
  e.emit('x');
  expect(listener).toHaveBeenCalledTimes(0);
});

test('off removes only one registration', () => {
  const e = new EventEmitter();
  const listener = fn();
  e.on('x', listener).on('x', listener);
  e.off('x', listener);
  e.emit('x');
  expect(listener).toHaveBeenCalledTimes(1);
  expect(e.listenerCount('x')).toBe(1);
});

test('removing a listener during emit does not affect the current emit', () => {
  const e = new EventEmitter();
  const log = [];
  const b = () => log.push('B');
  e.on('x', () => { log.push('A'); e.off('x', b); });
  e.on('x', b);
  e.emit('x');
  e.emit('x');
  expect(log).toEqual(['A', 'B', 'A']);
});

test('error without a listener throws the error', () => {
  const e = new EventEmitter();
  const error = new Error('boom');
  expect(() => e.emit('error', error)).toThrow('boom');
  expect(() => e.emit('error', 'text')).toThrow(Error);
});

test('error with a listener does not throw', () => {
  const e = new EventEmitter();
  const listener = fn();
  e.on('error', listener);
  const error = new Error('boom');
  expect(e.emit('error', error)).toBe(true);
  expect(listener).toHaveBeenCalledWith(error);
});
`,
          hints: [
            {
              ru: 'Храните `Map` из имени события в массив функций. Для `once` оборачивайте слушателя и запоминайте исходную функцию в свойстве обёртки.',
              en: 'Keep a `Map` from event name to an array of functions. For `once`, wrap the listener and store the original function on a property of the wrapper.',
            },
            {
              ru: 'В `emit` обходите копию массива: `[...list]`.',
              en: 'In `emit`, iterate over a copy of the array: `[...list]`.',
            },
          ],
        },
      ],
    },
    {
      id: 'stream-types',
      title: { ru: 'Типы потоков', en: 'Stream types' },
      summary: {
        ru: 'Readable, Writable, Duplex и Transform; внутренний буфер и highWaterMark; режим паузы и текущий режим; асинхронная итерация.',
        en: 'Readable, Writable, Duplex and Transform; the internal buffer and highWaterMark; paused and flowing modes; async iteration.',
      },
      sources: [
        { title: 'Node.js — Stream', url: 'https://nodejs.org/api/stream.html' },
        { title: 'Node.js Learn — How to use streams', url: 'https://nodejs.org/en/learn/modules/how-to-use-streams' },
      ],
      quiz: [
        {
          id: 'duplex-vs-transform',
          kind: 'single',
          prompt: {
            ru: 'Какой из этих потоков является `Duplex`, но не `Transform`?',
            en: 'Which of these streams is a `Duplex` but not a `Transform`?',
          },
          options: [
            { id: 'a', text: '`net.Socket`' },
            { id: 'b', text: '`zlib.createGzip()`' },
            { id: 'c', text: '`fs.createReadStream()`' },
            { id: 'd', text: '`http.ServerResponse`' },
          ],
          correct: ['a'],
          explanation: {
            ru: 'У сокета чтение и запись независимы: записанное уходит удалённой стороне, а читается то, что пришло от неё. Gzip — `Transform`, потому что его выход вычисляется из входа; файловый поток чтения — только `Readable`, ответ сервера — только `Writable`.',
            en: 'A socket reads and writes independently: what you write goes to the remote side, what you read comes from it. Gzip is a `Transform` because its output is computed from its input; a file read stream is only `Readable`, a server response is only `Writable`.',
          },
          difficulty: 1,
        },
        {
          id: 'flowing-triggers',
          kind: 'multiple',
          prompt: {
            ru: 'Какие действия переводят `Readable` из режима паузы в текущий режим (flowing)?',
            en: 'Which actions switch a paused `Readable` into flowing mode?',
          },
          options: [
            { id: 'a', text: "`readable.on('data', fn)`" },
            { id: 'b', text: '`readable.resume()`' },
            { id: 'c', text: '`readable.pipe(destination)`' },
            { id: 'd', text: "`readable.on('end', fn)`" },
          ],
          correct: ['a', 'b', 'c'],
          explanation: {
            ru: 'Подписка на `data`, `resume()` и `pipe()` запускают поток данных. Подписка на `end` только ждёт завершения и чтения не запускает: поток на паузе так и не дойдёт до `end`.',
            en: 'Subscribing to `data`, `resume()` and `pipe()` start the flow. Subscribing to `end` only waits for completion and does not start reading: a paused stream will never reach `end`.',
          },
          difficulty: 1,
        },
        {
          id: 'highwatermark',
          kind: 'single',
          prompt: { ru: 'Что такое `highWaterMark`?', en: 'What is `highWaterMark`?' },
          options: [
            { id: 'a', text: { ru: 'Жёсткий предел буфера: при превышении поток выбрасывает ошибку', en: 'A hard buffer limit: the stream throws when it is exceeded' } },
            { id: 'b', text: { ru: 'Порог буфера, после которого Readable перестаёт запрашивать данные, а `write()` возвращает `false`', en: 'A buffer threshold after which a Readable stops requesting data and `write()` returns `false`' } },
            { id: 'c', text: { ru: 'Тайм-аут, после которого поток без данных испускает `end`', en: 'A timeout after which a stream with no data emits `end`' } },
            { id: 'd', text: { ru: 'Максимальный общий объём данных, который может пройти через поток', en: 'The maximum total amount of data that can pass through the stream' } },
          ],
          correct: ['b'],
          explanation: {
            ru: '`highWaterMark` — порог, а не предел: данные сверх него всё равно принимаются в буфер, просто поток сигнализирует «хватит». Ошибки при превышении нет, поэтому игнорирование сигнала приводит к росту памяти, а не к исключению.',
            en: '`highWaterMark` is a threshold, not a limit: data above it is still accepted into the buffer, the stream just signals "enough". Nothing throws when it is exceeded, which is why ignoring the signal grows memory instead of raising an exception.',
          },
          difficulty: 2,
        },
        {
          id: 'break-destroys',
          kind: 'single',
          prompt: {
            ru: 'Что происходит с потоком, если выйти из `for await (const chunk of readable)` через `break`?',
            en: 'What happens to the stream when you leave `for await (const chunk of readable)` with `break`?',
          },
          options: [
            { id: 'a', text: { ru: 'Поток уничтожается, ресурс (например, файловый дескриптор) закрывается', en: 'The stream is destroyed and its resource (e.g. a file descriptor) is closed' } },
            { id: 'b', text: { ru: 'Поток ставится на паузу, и его можно дочитать с того же места', en: 'The stream is paused and can be read later from the same position' } },
            { id: 'c', text: { ru: 'Поток продолжает течь, а данные теряются', en: 'The stream keeps flowing and the data is lost' } },
            { id: 'd', text: { ru: 'Выбрасывается `ERR_STREAM_PREMATURE_CLOSE`', en: '`ERR_STREAM_PREMATURE_CLOSE` is thrown' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Досрочный выход вызывает `return()` у асинхронного итератора, а итератор потока уничтожает поток. Дочитать его потом нельзя — если это нужно, читайте через `read()` или не выходите из цикла.',
            en: 'Leaving early calls `return()` on the async iterator, and a stream iterator destroys the stream. It cannot be resumed later; if you need that, read with `read()` or do not leave the loop.',
          },
          difficulty: 2,
        },
        {
          id: 'lifecycle-events',
          kind: 'multiple',
          prompt: { ru: 'Какие утверждения верны?', en: 'Which statements are true?' },
          options: [
            { id: 'a', text: { ru: "`'finish'` испускает Writable после `end()`, когда все данные записаны", en: "A Writable emits `'finish'` after `end()` once all data is flushed" } },
            { id: 'b', text: { ru: "`'end'` испускается, даже если данные Readable никто не читал", en: "`'end'` is emitted even if nobody read the Readable's data" } },
            { id: 'c', text: { ru: "`'close'` означает, что нижележащий ресурс закрыт", en: "`'close'` means the underlying resource is closed" } },
            { id: 'd', text: { ru: "`'end'` — событие Writable", en: "`'end'` is a Writable event" } },
          ],
          correct: ['a', 'c'],
          explanation: {
            ru: "`'end'` — событие Readable, и оно приходит только после того, как все данные прочитаны: поток на паузе не завершится. `'finish'` относится к Writable, `'close'` — к закрытию ресурса у обоих типов.",
            en: "`'end'` is a Readable event, and it arrives only after all data has been consumed: a paused stream never ends. `'finish'` belongs to Writable, `'close'` signals the resource closing for both types.",
          },
          difficulty: 2,
        },
        {
          id: 'lost-data',
          kind: 'single',
          prompt: {
            ru: "Чем плох этот код?\n\n```js\nconst r = createReadStream('big.txt');\nr.resume();\nsetTimeout(() => {\n  r.on('data', (chunk) => { total += chunk.length; });\n}, 1000);\n```",
            en: "What is wrong with this code?\n\n```js\nconst r = createReadStream('big.txt');\nr.resume();\nsetTimeout(() => {\n  r.on('data', (chunk) => { total += chunk.length; });\n}, 1000);\n```",
          },
          options: [
            { id: 'a', text: { ru: 'Данные, прочитанные до подписки, теряются: `resume()` включил текущий режим без потребителя', en: 'Data read before the subscription is lost: `resume()` turned on flowing mode without a consumer' } },
            { id: 'b', text: { ru: 'Ничем: данные буферизуются до появления слушателя', en: 'Nothing: data is buffered until a listener appears' } },
            { id: 'c', text: { ru: '`resume()` без слушателя выбрасывает исключение', en: '`resume()` without a listener throws' } },
            { id: 'd', text: { ru: 'Поток так и останется на паузе', en: 'The stream stays paused' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'В текущем режиме фрагменты отдаются через `data` сразу; если слушателя нет, они пропадают. Буферизация до появления потребителя работает только в режиме паузы, поэтому вариант «ничем» неверен.',
            en: 'In flowing mode chunks are delivered through `data` immediately; with no listener they are dropped. Buffering until a consumer appears works only in paused mode, so "nothing" is wrong.',
          },
          difficulty: 2,
        },
      ],
    },
    {
      id: 'backpressure',
      title: { ru: 'Обратное давление (backpressure)', en: 'Backpressure' },
      summary: {
        ru: 'Почему `write()` возвращает `false`, что такое `drain`, что будет при игнорировании сигнала и как его соблюдают `pipe` и `pipeline`.',
        en: 'Why `write()` returns `false`, what `drain` is, what happens when the signal is ignored and how `pipe` and `pipeline` honour it.',
      },
      sources: [
        { title: 'Node.js Learn — Backpressuring in Streams', url: 'https://nodejs.org/en/learn/modules/backpressuring-in-streams' },
        { title: 'Node.js — Stream: writable.write()', url: 'https://nodejs.org/api/stream.html#writablewritechunk-encoding-callback' },
      ],
      quiz: [
        {
          id: 'write-false',
          kind: 'single',
          prompt: { ru: 'Что означает `false`, возвращённый `writable.write(chunk)`?', en: 'What does `false` returned by `writable.write(chunk)` mean?' },
          options: [
            { id: 'a', text: { ru: 'Фрагмент отклонён, его нужно отправить повторно', en: 'The chunk was rejected and must be sent again' } },
            { id: 'b', text: { ru: "Буфер достиг `highWaterMark`; фрагмент принят, нужно дождаться `'drain'`", en: "The buffer reached `highWaterMark`; the chunk was accepted, wait for `'drain'`" } },
            { id: 'c', text: { ru: 'Поток закрыт', en: 'The stream is closed' } },
            { id: 'd', text: { ru: 'Произошла ошибка записи', en: 'A write error occurred' } },
          ],
          correct: ['b'],
          explanation: {
            ru: 'Фрагмент уже в буфере, `false` — лишь просьба приостановиться. Повторная отправка продублировала бы данные; об ошибке сообщает событие `error`, а не возвращаемое значение.',
            en: 'The chunk is already in the buffer; `false` is only a request to pause. Re-sending would duplicate data; an error is reported through the `error` event, not the return value.',
          },
          difficulty: 1,
        },
        {
          id: 'ignore-consequence',
          kind: 'single',
          prompt: {
            ru: "Быстрый файл отправляется медленному клиенту так:\n\n```js\nfileStream.on('data', (chunk) => socket.write(chunk));\n```\n\nЧто произойдёт?",
            en: "A fast file is sent to a slow client like this:\n\n```js\nfileStream.on('data', (chunk) => socket.write(chunk));\n```\n\nWhat happens?",
          },
          options: [
            { id: 'a', text: { ru: '`write()` выбросит ошибку переполнения буфера', en: '`write()` throws a buffer overflow error' } },
            { id: 'b', text: { ru: 'Данные копятся в буфере сокета в памяти процесса, память растёт', en: "Data piles up in the socket's buffer in process memory, memory grows" } },
            { id: 'c', text: { ru: 'Лишние данные молча отбрасываются', en: 'Excess data is silently dropped' } },
            { id: 'd', text: { ru: 'Node сам поставит файловый поток на паузу', en: 'Node pauses the file stream automatically' } },
          ],
          correct: ['b'],
          explanation: {
            ru: '`write()` принимает данные и после `false`, так что ничего не падает и не теряется — растёт буфер. Автоматическая пауза есть только у `pipe()`/`pipeline()`, а обработчик `data` возвращаемое значение игнорирует.',
            en: '`write()` keeps accepting data after `false`, so nothing throws or gets lost — the buffer grows. Automatic pausing exists only in `pipe()`/`pipeline()`, and the `data` handler ignores the return value.',
          },
          difficulty: 1,
        },
        {
          id: 'drain-wait',
          kind: 'single',
          prompt: {
            ru: "Что должно стоять на месте `/* A */` внутри `async`-функции?\n\n```js\nfor (const chunk of chunks) {\n  if (!ws.write(chunk)) {\n    /* A */\n  }\n}\nws.end();\n```",
            en: "What should replace `/* A */` inside an `async` function?\n\n```js\nfor (const chunk of chunks) {\n  if (!ws.write(chunk)) {\n    /* A */\n  }\n}\nws.end();\n```",
          },
          options: [
            { id: 'a', text: "`await once(ws, 'drain');`" },
            { id: 'b', text: "`await once(ws, 'finish');`" },
            { id: 'c', text: '`ws.write(chunk);`' },
            { id: 'd', text: '`await new Promise((r) => setTimeout(r, 100));`' },
          ],
          correct: ['a'],
          explanation: {
            ru: "`drain` приходит, когда буфер опустел и можно писать дальше. `finish` наступит только после `end()`, поэтому ожидание его здесь повесит цикл; повторный `write` продублирует фрагмент, а фиксированная пауза не связана с реальным состоянием буфера.",
            en: "`drain` arrives when the buffer has emptied and writing may continue. `finish` comes only after `end()`, so waiting for it here hangs the loop; repeating `write` duplicates the chunk, and a fixed delay has nothing to do with the real buffer state.",
          },
          difficulty: 1,
        },
        {
          id: 'chain',
          kind: 'single',
          prompt: {
            ru: 'В `pipeline(файл, gzip, сокет)` клиент принимает данные медленно. Что происходит с чтением файла?',
            en: 'In `pipeline(file, gzip, socket)` the client receives slowly. What happens to reading the file?',
          },
          options: [
            { id: 'a', text: { ru: 'Останавливается: буферы звеньев заполняются, и файловый поток перестаёт вызывать `_read()`', en: 'It stops: the buffers fill up and the file stream stops calling `_read()`' } },
            { id: 'b', text: { ru: 'Продолжается, gzip буферизует весь файл', en: 'It continues, gzip buffers the whole file' } },
            { id: 'c', text: { ru: 'pipeline падает по тайм-ауту', en: 'The pipeline fails with a timeout' } },
            { id: 'd', text: { ru: 'Файл сначала целиком читается в память', en: 'The file is first read fully into memory' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Обратное давление распространяется назад по цепочке: заполнился буфер сокета — перестали читать gzip — перестали читать файл. Память ограничена суммой порогов звеньев, а не размером файла; тайм-аутов pipeline не добавляет.',
            en: 'Backpressure propagates back through the chain: the socket buffer fills, gzip stops being read, the file stops being read. Memory is bounded by the sum of the thresholds, not by the file size; pipeline adds no timeouts.',
          },
          difficulty: 2,
        },
        {
          id: 'async-in-data',
          kind: 'multiple',
          prompt: {
            ru: "Чем плох этот код?\n\n```js\nreadable.on('data', async (row) => {\n  await db.insert(row);\n});\n```",
            en: "What is wrong with this code?\n\n```js\nreadable.on('data', async (row) => {\n  await db.insert(row);\n});\n```",
          },
          options: [
            { id: 'a', text: { ru: 'Поток не ждёт промис: вставки запускаются с неограниченным параллелизмом', en: 'The stream does not wait for the promise: inserts run with unbounded parallelism' } },
            { id: 'b', text: { ru: 'Отклонённая вставка становится необработанным отказом промиса, а поток продолжает течь', en: 'A failed insert becomes an unhandled rejection, and the stream keeps flowing' } },
            { id: 'c', text: { ru: 'Обработчик `data` не может быть `async` — это синтаксическая ошибка', en: 'A `data` handler cannot be `async` — it is a syntax error' } },
            { id: 'd', text: { ru: 'Поток начинает выдавать фрагменты в случайном порядке', en: 'The stream starts delivering chunks in random order' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: 'EventEmitter игнорирует возвращённый промис: новые фрагменты приходят, не дожидаясь `await`, а ошибки никто не ловит. Синтаксической ошибки нет, и фрагменты выдаются по порядку — в произвольном порядке могут лишь завершаться вставки. Правильно — `for await`.',
            en: 'EventEmitter ignores the returned promise: new chunks arrive without waiting for `await`, and nobody catches errors. There is no syntax error, and chunks are delivered in order — only the inserts may finish out of order. The fix is `for await`.',
          },
          difficulty: 2,
        },
      ],
      tasks: [
        {
          id: 'buffered-writable',
          title: { ru: 'Writable с обратным давлением', en: 'A Writable with backpressure' },
          description: {
            ru: "Реализуйте упрощённый Writable и производителя, который соблюдает обратное давление.\n\n`class BufferedWritable`:\n\n- `constructor(sink, highWaterMark)` — `sink(chunk)` асинхронно записывает один фрагмент (возвращает промис), фрагменты передаются в `sink` строго по одному и по порядку;\n- `write(chunk)` — ставит строку в очередь и запускает обработку; возвращает `writableLength < highWaterMark`;\n- свойство `writableLength` — сумма `chunk.length` фрагментов, для которых `sink` ещё не завершился (включая обрабатываемый сейчас);\n- `on(event, listener)` и `once(event, listener)` для события `'drain'`: оно испускается, когда очередь опустела, и только если какой-то `write()` вернул `false`.\n\n`async function writeAll(writable, chunks)` — записывает все фрагменты, ожидая `'drain'` каждый раз, когда `write()` вернул `false`.",
            en: "Implement a simplified Writable and a producer that respects backpressure.\n\n`class BufferedWritable`:\n\n- `constructor(sink, highWaterMark)` — `sink(chunk)` writes one chunk asynchronously (returns a promise); chunks are passed to `sink` strictly one at a time, in order;\n- `write(chunk)` — queues a string and starts processing; returns `writableLength < highWaterMark`;\n- property `writableLength` — the sum of `chunk.length` over chunks whose `sink` call has not finished yet (including the one in progress);\n- `on(event, listener)` and `once(event, listener)` for the `'drain'` event: it is emitted when the queue has emptied, and only if some `write()` returned `false`.\n\n`async function writeAll(writable, chunks)` — writes all chunks, waiting for `'drain'` whenever `write()` returned `false`.",
          },
          difficulty: 3,
          language: 'javascript',
          starter: `class BufferedWritable {
  constructor(sink, highWaterMark) {
    this.sink = sink;
    this.highWaterMark = highWaterMark;
    this.writableLength = 0;
  }

  write(chunk) {
    this.sink(chunk);
    return true;
  }

  on(event, listener) {
    return this;
  }

  once(event, listener) {
    return this;
  }
}

async function writeAll(writable, chunks) {
  for (const chunk of chunks) writable.write(chunk);
}
`,
          solution: `class BufferedWritable {
  constructor(sink, highWaterMark) {
    this.sink = sink;
    this.highWaterMark = highWaterMark;
    this.writableLength = 0;
    this.queue = [];
    this.busy = false;
    this.needDrain = false;
    this.listeners = [];
  }

  write(chunk) {
    this.queue.push(chunk);
    this.writableLength += chunk.length;
    if (!this.busy) this.processQueue();
    const ok = this.writableLength < this.highWaterMark;
    if (!ok) this.needDrain = true;
    return ok;
  }

  async processQueue() {
    this.busy = true;
    while (this.queue.length > 0) {
      const chunk = this.queue.shift();
      await this.sink(chunk);
      this.writableLength -= chunk.length;
    }
    this.busy = false;
    if (this.needDrain) {
      this.needDrain = false;
      this.emitDrain();
    }
  }

  on(event, listener) {
    if (event === 'drain') this.listeners.push({ listener, once: false });
    return this;
  }

  once(event, listener) {
    if (event === 'drain') this.listeners.push({ listener, once: true });
    return this;
  }

  emitDrain() {
    const current = this.listeners;
    this.listeners = current.filter((entry) => !entry.once);
    for (const entry of current) entry.listener();
  }
}

async function writeAll(writable, chunks) {
  for (const chunk of chunks) {
    if (!writable.write(chunk)) {
      await new Promise((resolve) => writable.once('drain', resolve));
    }
  }
}
`,
          tests: `
test('write returns false once the buffered length reaches highWaterMark', () => {
  const w = new BufferedWritable(() => new Promise(() => {}), 3);
  expect(w.write('a')).toBe(true);
  expect(w.write('b')).toBe(true);
  expect(w.write('c')).toBe(false);
  expect(w.writableLength).toBe(3);
});

test('chunks reach the sink one at a time and in order', async () => {
  const seen = [];
  let active = 0;
  let maxActive = 0;
  const w = new BufferedWritable(async (chunk) => {
    active++;
    maxActive = Math.max(maxActive, active);
    await sleep(1);
    seen.push(chunk);
    active--;
  }, 10);
  w.write('a');
  w.write('b');
  w.write('c');
  await sleep(40);
  expect(seen).toEqual(['a', 'b', 'c']);
  expect(maxActive).toBe(1);
  expect(w.writableLength).toBe(0);
});

test('drain is emitted after the queue empties, only when write returned false', async () => {
  const calm = new BufferedWritable(async () => {}, 5);
  const calmDrain = fn();
  calm.on('drain', calmDrain);
  calm.write('a');
  await sleep(5);
  expect(calmDrain).toHaveBeenCalledTimes(0);

  const busy = new BufferedWritable(async () => {}, 2);
  const busyDrain = fn();
  busy.on('drain', busyDrain);
  busy.write('a');
  expect(busy.write('b')).toBe(false);
  expect(busyDrain).toHaveBeenCalledTimes(0);
  await sleep(5);
  expect(busyDrain).toHaveBeenCalledTimes(1);
});

test('writeAll writes everything and keeps the buffer at highWaterMark', async () => {
  const out = [];
  let peak = 0;
  const w = new BufferedWritable(async (chunk) => {
    peak = Math.max(peak, w.writableLength);
    await null;
    out.push(chunk);
  }, 3);
  const chunks = Array.from({ length: 10 }, (_, i) => String(i));
  await writeAll(w, chunks);
  await sleep(5);
  expect(out).toEqual(chunks);
  expect(peak).toBeLessThanOrEqual(3);
});
`,
          hints: [
            {
              ru: 'Обрабатывайте очередь в одном асинхронном цикле `while (queue.length)`, запущенном из `write`, если он ещё не работает. Флаг `needDrain` ставьте, когда `write` вернул `false`.',
              en: 'Process the queue in one async `while (queue.length)` loop started from `write` when it is not running yet. Set a `needDrain` flag when `write` returns `false`.',
            },
            {
              ru: "В `writeAll` ждите промис, который выполняется в `once('drain', ...)`.",
              en: "In `writeAll`, await a promise resolved by `once('drain', ...)`.",
            },
          ],
        },
      ],
    },
    {
      id: 'pipeline-object-mode',
      title: { ru: 'pipeline и объектный режим', en: 'pipeline and object mode' },
      summary: {
        ru: 'Почему `pipeline` надёжнее `pipe`, генераторы как стадии, объектный режим и написание собственного Transform.',
        en: 'Why `pipeline` is safer than `pipe`, generators as stages, object mode and writing your own Transform.',
      },
      sources: [
        { title: 'Node.js — Stream: stream.pipeline()', url: 'https://nodejs.org/api/stream.html#streampipelinesource-transforms-destination-callback' },
        { title: 'Node.js — Stream: Object mode', url: 'https://nodejs.org/api/stream.html#object-mode' },
        { title: 'Node.js — Implementing a transform stream', url: 'https://nodejs.org/api/stream.html#implementing-a-transform-stream' },
      ],
      quiz: [
        {
          id: 'pipe-error',
          kind: 'single',
          prompt: {
            ru: 'В цепочке `a.pipe(b).pipe(c)` поток `c` испускает ошибку. Что по умолчанию происходит с `a`?',
            en: 'In `a.pipe(b).pipe(c)`, stream `c` emits an error. What happens to `a` by default?',
          },
          options: [
            { id: 'a', text: { ru: 'Он не уничтожается и остаётся открытым', en: 'It is not destroyed and stays open' } },
            { id: 'b', text: { ru: 'Он автоматически уничтожается', en: 'It is destroyed automatically' } },
            { id: 'c', text: { ru: 'Ошибка `c` повторно испускается на `a`', en: "`c`'s error is re-emitted on `a`" } },
            { id: 'd', text: { ru: 'Он перезапускается с начала', en: 'It restarts from the beginning' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`pipe()` не распространяет ошибки и не уничтожает другие потоки: источник остаётся открытым, ресурсы утекают. Автоматическое уничтожение всех потоков — как раз то, что добавляет `pipeline`.',
            en: '`pipe()` does not propagate errors or destroy the other streams: the source stays open and resources leak. Destroying every stream automatically is exactly what `pipeline` adds.',
          },
          difficulty: 1,
        },
        {
          id: 'pipeline-guarantees',
          kind: 'multiple',
          prompt: { ru: 'Что гарантирует `stream.pipeline`?', en: 'What does `stream.pipeline` guarantee?' },
          options: [
            { id: 'a', text: { ru: 'При сбое любого потока уничтожаются все потоки цепочки', en: 'When any stream fails, every stream of the chain is destroyed' } },
            { id: 'b', text: { ru: 'Колбэк вызывается ровно один раз', en: 'The callback is called exactly once' } },
            { id: 'c', text: { ru: 'Фрагмент, на котором произошёл сбой, отправляется повторно', en: 'The chunk that failed is retried' } },
            { id: 'd', text: { ru: 'Объекты автоматически сериализуются для байтового приёмника', en: 'Objects are serialized automatically for a byte-mode sink' } },
          ],
          correct: ['a', 'b'],
          explanation: {
            ru: '`pipeline` отвечает за очистку и единый результат. Повторных попыток и сериализации он не делает: объект в байтовый поток вызовет `ERR_INVALID_ARG_TYPE`.',
            en: '`pipeline` handles cleanup and a single result. It does not retry or serialize: an object written to a byte stream causes `ERR_INVALID_ARG_TYPE`.',
          },
          difficulty: 1,
        },
        {
          id: 'object-mode-null',
          kind: 'single',
          prompt: {
            ru: 'Почему в потоке в объектном режиме нельзя передать `null` как значение?',
            en: 'Why can `null` not be passed as a value in an object-mode stream?',
          },
          options: [
            { id: 'a', text: { ru: '`push(null)` означает конец потока', en: '`push(null)` means end of stream' } },
            { id: 'b', text: { ru: '`null` нельзя сериализовать', en: '`null` cannot be serialized' } },
            { id: 'c', text: { ru: '`null` зарезервирован для передачи ошибок', en: '`null` is reserved for passing errors' } },
            { id: 'd', text: { ru: 'Можно, ограничений нет', en: 'It can, there is no restriction' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'В протоколе Readable `push(null)` — сигнал конца данных, поэтому `null` не может быть обычным элементом. Ошибки передаются через `destroy(err)` или колбэк, а не через `null`.',
            en: 'In the Readable protocol `push(null)` signals the end of data, so `null` cannot be a regular element. Errors go through `destroy(err)` or a callback, not through `null`.',
          },
          difficulty: 1,
        },
        {
          id: 'flush',
          kind: 'single',
          prompt: { ru: 'Когда вызывается `flush` у `Transform`?', en: 'When is `flush` of a `Transform` called?' },
          options: [
            { id: 'a', text: { ru: "После того как весь вход обработан, перед `'end'` на выходе", en: "After all input has been processed, before `'end'` on the output" } },
            { id: 'b', text: { ru: 'После каждого фрагмента', en: 'After every chunk' } },
            { id: 'c', text: { ru: 'Когда буфер достиг `highWaterMark`', en: 'When the buffer reaches `highWaterMark`' } },
            { id: 'd', text: { ru: 'Только при уничтожении потока с ошибкой', en: 'Only when the stream is destroyed with an error' } },
          ],
          correct: ['a'],
          explanation: {
            ru: '`flush` — последний шанс отдать накопленный остаток, например неполную последнюю строку. Для каждого фрагмента вызывается `transform`, а при уничтожении с ошибкой `flush` как раз не вызывается.',
            en: '`flush` is the last chance to emit a buffered remainder, such as an incomplete last line. `transform` runs for every chunk, and when the stream is destroyed with an error `flush` is not called at all.',
          },
          difficulty: 2,
        },
        {
          id: 'generator-stage',
          kind: 'single',
          prompt: {
            ru: 'Стадия `pipeline` написана так:\n\n```js\nasync function* (source) {\n  for await (const item of source) yield transform(item);\n}\n```\n\nСледующая стадия выбрасывает исключение. Что происходит с этой стадией?',
            en: 'A `pipeline` stage is written like this:\n\n```js\nasync function* (source) {\n  for await (const item of source) yield transform(item);\n}\n```\n\nThe next stage throws. What happens to this stage?',
          },
          options: [
            { id: 'a', text: { ru: 'Её итератор закрывается через `return()`, цикл завершается, источник уничтожается', en: 'Its iterator is closed with `return()`, the loop ends, the source is destroyed' } },
            { id: 'b', text: { ru: 'Она продолжает производить значения в буфер', en: 'It keeps producing values into a buffer' } },
            { id: 'c', text: { ru: 'pipeline перезапускает её', en: 'pipeline restarts it' } },
            { id: 'd', text: { ru: 'Она получает ту же ошибку на следующем `yield` и обязана её обработать', en: 'It receives the same error at the next `yield` and must handle it' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'Аварийное завершение потребителя закрывает итератор генератора: выполняются блоки `finally`, а `for await` закрывает свой источник. Генератор не продолжает работу — его просто перестают запрашивать.',
            en: 'An abrupt end of the consumer closes the generator iterator: `finally` blocks run and `for await` closes its own source. The generator does not keep running — nobody asks it for values any more.',
          },
          difficulty: 3,
        },
        {
          id: 'object-hwm',
          kind: 'single',
          prompt: {
            ru: 'Чему по умолчанию равен `highWaterMark` потока с `objectMode: true` и в чём он измеряется?',
            en: 'What is the default `highWaterMark` of a stream with `objectMode: true`, and in what unit?',
          },
          options: [
            { id: 'a', text: { ru: '16 объектов', en: '16 objects' } },
            { id: 'b', text: { ru: '16 КиБ', en: '16 KiB' } },
            { id: 'c', text: { ru: '64 КиБ', en: '64 KiB' } },
            { id: 'd', text: { ru: 'Без ограничения', en: 'Unlimited' } },
          ],
          correct: ['a'],
          explanation: {
            ru: 'В объектном режиме размер объекта неизвестен, поэтому порог считается в штуках — 16 объектов. Килобайты относятся к байтовым потокам.',
            en: 'In object mode the size of an object is unknown, so the threshold counts items — 16 objects. Kilobytes apply to byte streams.',
          },
          difficulty: 1,
        },
      ],
      tasks: [
        {
          id: 'async-pipeline',
          title: { ru: 'pipeline из генераторов', en: 'A pipeline of generators' },
          description: {
            ru: "Реализуйте две функции.\n\n`map(fn)` возвращает стадию — асинхронную функцию-генератор `(source) => AsyncIterable`, которая для каждого элемента вызывает `fn(item)` (может вернуть промис) и выдаёт результат; если результат `undefined`, элемент пропускается.\n\n`pipeline(source, ...stages)` соединяет источник (массив, генератор или асинхронный генератор) со стадиями по порядку и возвращает промис массива итоговых значений. Требования:\n\n- значения запрашиваются лениво: стадия, которая взяла два элемента и завершилась, не заставляет источник выдать остальные;\n- если источник или любая стадия выбрасывает исключение, промис отклоняется этой же ошибкой, а блоки `finally` источника выполняются.",
            en: "Implement two functions.\n\n`map(fn)` returns a stage — an async generator function `(source) => AsyncIterable` that calls `fn(item)` (may return a promise) for each item and yields the result; when the result is `undefined`, the item is skipped.\n\n`pipeline(source, ...stages)` connects a source (an array, a generator or an async generator) to the stages in order and returns a promise of the array of final values. Requirements:\n\n- values are pulled lazily: a stage that took two items and finished does not force the source to produce the rest;\n- when the source or any stage throws, the promise rejects with that same error, and the source's `finally` blocks run.",
          },
          difficulty: 2,
          language: 'javascript',
          starter: `function map(fn) {
  return async function* (source) {
    // your code
  };
}

async function pipeline(source, ...stages) {
  return [];
}
`,
          solution: `function map(fn) {
  return async function* (source) {
    for await (const item of source) {
      const result = await fn(item);
      if (result !== undefined) yield result;
    }
  };
}

async function pipeline(source, ...stages) {
  let current = source;
  for (const stage of stages) current = stage(current);
  const output = [];
  for await (const value of current) output.push(value);
  return output;
}
`,
          tests: `
test('maps and filters through several stages', async () => {
  const result = await pipeline(
    [1, 2, 3, 4],
    map((n) => n * 10),
    map(async (n) => (n > 15 ? n : undefined)),
  );
  expect(result).toEqual([20, 30, 40]);
});

test('accepts an async generator source and generator stages', async () => {
  async function* source() {
    yield 'a';
    yield 'b';
  }
  async function* duplicate(items) {
    for await (const item of items) {
      yield item;
      yield item;
    }
  }
  expect(await pipeline(source(), duplicate, map((s) => s.toUpperCase()))).toEqual(['A', 'A', 'B', 'B']);
});

test('pulls lazily', async () => {
  let produced = 0;
  function* numbers() {
    for (let i = 1; i <= 100; i++) {
      produced++;
      yield i;
    }
  }
  async function* takeTwo(items) {
    let taken = 0;
    for await (const item of items) {
      yield item;
      if (++taken === 2) return;
    }
  }
  expect(await pipeline(numbers(), takeTwo)).toEqual([1, 2]);
  expect(produced).toBeLessThanOrEqual(3);
});

test('rejects with the stage error and cleans up the source', async () => {
  let cleaned = false;
  async function* source() {
    try {
      for (let i = 1; i <= 5; i++) yield i;
    } finally {
      cleaned = true;
    }
  }
  const failure = new Error('bad item');
  await expect(
    pipeline(source(), map((n) => {
      if (n === 2) throw failure;
      return n;
    })),
  ).rejects.toBe(failure);
  expect(cleaned).toBe(true);
});

test('rejects with a source error', async () => {
  async function* broken() {
    yield 1;
    throw new Error('disk failed');
  }
  await expect(pipeline(broken(), map((n) => n))).rejects.toHaveProperty('message', 'disk failed');
});
`,
          hints: [
            {
              ru: 'Каждая стадия — функция от итерируемого объекта: `current = stage(current)`. Затем соберите результат через `for await`.',
              en: 'Each stage is a function of an iterable: `current = stage(current)`. Then collect the result with `for await`.',
            },
            {
              ru: 'Очистка бесплатна: `for await`, прерванный исключением, сам вызывает `return()` у своего источника.',
              en: 'Cleanup comes for free: a `for await` interrupted by an exception calls `return()` on its source by itself.',
            },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      id: 'error-crashes',
      kind: 'multiple',
      prompt: {
        ru: "Файла `missing.txt` нет. Какие фрагменты кода уронят процесс?\n\n```js\n// A\ncreateReadStream('missing.txt').pipe(createWriteStream('out.txt'));\n\n// B\ntry {\n  await pipeline(createReadStream('missing.txt'), createWriteStream('out.txt'));\n} catch {}\n\n// C\ntry {\n  for await (const chunk of createReadStream('missing.txt')) {}\n} catch {}\n\n// D\ncreateReadStream('missing.txt').on('data', handle);\n```",
        en: "The file `missing.txt` does not exist. Which snippets crash the process?\n\n```js\n// A\ncreateReadStream('missing.txt').pipe(createWriteStream('out.txt'));\n\n// B\ntry {\n  await pipeline(createReadStream('missing.txt'), createWriteStream('out.txt'));\n} catch {}\n\n// C\ntry {\n  for await (const chunk of createReadStream('missing.txt')) {}\n} catch {}\n\n// D\ncreateReadStream('missing.txt').on('data', handle);\n```",
      },
      options: [
        { id: 'a', text: 'A' },
        { id: 'b', text: 'B' },
        { id: 'c', text: 'C' },
        { id: 'd', text: 'D' },
      ],
      correct: ['a', 'd'],
      explanation: {
        ru: "Поток — это EventEmitter, а `'error'` без слушателя выбрасывается. В A и D слушателя нет (`pipe` его не добавляет). `pipeline` и `for await` сами подписываются на `'error'` и превращают его в отклонённый промис или исключение, которое ловит `try/catch`.",
        en: "A stream is an EventEmitter, and `'error'` without a listener throws. A and D have no listener (`pipe` does not add one). `pipeline` and `for await` subscribe to `'error'` themselves and turn it into a rejection or an exception that `try/catch` handles.",
      },
      difficulty: 2,
    },
    {
      id: 'safe-async-consumer',
      kind: 'single',
      prompt: {
        ru: 'Нужно для каждой записи потока выполнить асинхронную запись в базу, не превышая скорость базы и получая ошибку как исключение. Какой способ подходит?',
        en: 'For each record of a stream you need an async database write, without outpacing the database and with errors as exceptions. Which approach fits?',
      },
      options: [
        { id: 'a', text: { ru: '`for await` по потоку с `await` внутри тела цикла', en: '`for await` over the stream with `await` in the loop body' } },
        { id: 'b', text: "`stream.on('data', async (row) => await insert(row))`" },
        { id: 'c', text: { ru: '`stream.pipe(dbWritable)` без обработчиков `error`', en: '`stream.pipe(dbWritable)` without `error` handlers' } },
        { id: 'd', text: '`setInterval(() => stream.read(), 10)`' },
      ],
      correct: ['a'],
      explanation: {
        ru: '`for await` запрашивает следующий фрагмент только после тела цикла и превращает `error` в исключение. Обработчик `data` не ждёт промисов, `pipe` без обработчиков не ловит ошибки, а опрос по таймеру не связан со скоростью базы.',
        en: '`for await` requests the next chunk only after the loop body and turns `error` into an exception. A `data` handler does not wait for promises, `pipe` without handlers does not catch errors, and polling on a timer is unrelated to the database speed.',
      },
      difficulty: 2,
    },
    {
      id: 'memory-bound',
      kind: 'single',
      prompt: {
        ru: 'Через `pipeline(файл, gzip, сокет)` медленному клиенту отдают файл на 10 ГБ. Чем ограничена память процесса на это соединение?',
        en: 'A 10 GB file is sent to a slow client through `pipeline(file, gzip, socket)`. What bounds the process memory for this connection?',
      },
      options: [
        { id: 'a', text: { ru: 'Суммой порогов `highWaterMark` звеньев (плюс внутренние буферы zlib)', en: 'The sum of the links’ `highWaterMark` thresholds (plus zlib internal buffers)' } },
        { id: 'b', text: { ru: 'Размером файла', en: 'The file size' } },
        { id: 'c', text: { ru: 'Лимитом кучи V8', en: 'The V8 heap limit' } },
        { id: 'd', text: { ru: 'Ничем: Node не буферизует данные, всё лежит в буфере ОС', en: 'Nothing: Node buffers no data, everything sits in the OS buffer' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Обратное давление останавливает чтение, когда буферы звеньев заполнены, поэтому память не зависит от размера файла. Размер файла был бы ответом, если бы данные писали из обработчика `data` без проверки `write()`.',
        en: 'Backpressure stops reading once the link buffers are full, so memory does not depend on the file size. The file size would be the answer if data were written from a `data` handler without checking `write()`.',
      },
      difficulty: 2,
    },
    {
      id: 'object-into-bytes',
      kind: 'single',
      prompt: {
        ru: 'Стадия-генератор в `pipeline` выдаёт объекты `{ id: 1 }` прямо в `fs.createWriteStream()`. Что произойдёт?',
        en: 'A generator stage in `pipeline` yields `{ id: 1 }` objects straight into `fs.createWriteStream()`. What happens?',
      },
      options: [
        { id: 'a', text: { ru: 'Запись падает с `ERR_INVALID_ARG_TYPE`, и pipeline завершается ошибкой', en: 'The write fails with `ERR_INVALID_ARG_TYPE`, and the pipeline fails' } },
        { id: 'b', text: { ru: 'В файл запишется `[object Object]`', en: '`[object Object]` is written to the file' } },
        { id: 'c', text: { ru: 'В файл запишется JSON', en: 'JSON is written to the file' } },
        { id: 'd', text: { ru: 'Объекты молча пропускаются', en: 'The objects are silently skipped' } },
      ],
      correct: ['a'],
      explanation: {
        ru: 'Файловый поток работает в байтовом режиме и принимает только строки, `Buffer` и `Uint8Array`. Неявного `toString()` или `JSON.stringify` нет — последняя стадия должна сериализовать объекты сама.',
        en: 'A file stream works in byte mode and accepts only strings, `Buffer` and `Uint8Array`. There is no implicit `toString()` or `JSON.stringify` — the last stage must serialize the objects itself.',
      },
      difficulty: 2,
    },
  ],
  tasks: [
    {
      id: 'split-lines',
      title: { ru: 'Разбиение потока на строки', en: 'Splitting a stream into lines' },
      description: {
        ru: "Напишите асинхронный генератор `splitLines(chunks)`, который получает итерируемый (в том числе асинхронно) источник строковых фрагментов и выдаёт строки без символа перевода строки — как стадия `pipeline` в объектном режиме.\n\n- Строка может быть разрезана между фрагментами.\n- `\\r\\n` тоже завершает строку: `\\r` в конце строки удаляется.\n- Пустые строки в середине сохраняются; после завершающего `\\n` пустая строка не выдаётся; непустой остаток в конце выдаётся.\n- Генератор ленивый: первая строка выдаётся, как только она полностью пришла, не дожидаясь конца источника.",
        en: "Write an async generator `splitLines(chunks)` that takes a (possibly async) iterable of string chunks and yields lines without the newline character — like an object-mode `pipeline` stage.\n\n- A line may be cut between chunks.\n- `\\r\\n` also ends a line: a trailing `\\r` is removed.\n- Empty lines in the middle are kept; no empty line is yielded after a final `\\n`; a non-empty remainder at the end is yielded.\n- The generator is lazy: the first line is yielded as soon as it has fully arrived, without waiting for the end of the source.",
      },
      difficulty: 2,
      language: 'javascript',
      starter: `async function* splitLines(chunks) {
  for await (const chunk of chunks) {
    yield* chunk.split('\\n');
  }
}
`,
      solution: `async function* splitLines(chunks) {
  let tail = '';
  for await (const chunk of chunks) {
    const parts = (tail + chunk).split('\\n');
    tail = parts.pop();
    for (const line of parts) yield line.endsWith('\\r') ? line.slice(0, -1) : line;
  }
  if (tail.length > 0) yield tail.endsWith('\\r') ? tail.slice(0, -1) : tail;
}
`,
      tests: `
const collect = async (iterable) => {
  const out = [];
  for await (const item of iterable) out.push(item);
  return out;
};

test('joins a line cut between chunks', async () => {
  expect(await collect(splitLines(['hel', 'lo\\nwor', 'ld\\n']))).toEqual(['hello', 'world']);
});

test('keeps empty lines in the middle and yields the remainder', async () => {
  expect(await collect(splitLines(['a\\n\\nb']))).toEqual(['a', '', 'b']);
});

test('no empty line after a final newline', async () => {
  expect(await collect(splitLines(['x\\n', 'y\\n']))).toEqual(['x', 'y']);
});

test('handles CRLF, also when split between chunks', async () => {
  expect(await collect(splitLines(['one\\r', '\\ntwo\\r\\n']))).toEqual(['one', 'two']);
});

test('is lazy over an async source', async () => {
  let pulled = 0;
  async function* source() {
    pulled++;
    yield 'first\\nsec';
    pulled++;
    yield 'ond\\n';
  }
  const iterator = splitLines(source());
  const first = await iterator.next();
  expect(first.value).toBe('first');
  expect(pulled).toBe(1);
  expect((await iterator.next()).value).toBe('second');
});
`,
      hints: [
        {
          ru: 'Храните неполный хвост между фрагментами: склейте его с новым фрагментом, разбейте по `\\n`, последний элемент снова станет хвостом.',
          en: 'Keep the incomplete tail between chunks: join it with the new chunk, split by `\\n`, and the last element becomes the new tail.',
        },
      ],
    },
  ],
};
