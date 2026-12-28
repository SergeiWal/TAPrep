## Почему pipe() недостаточно

`a.pipe(b).pipe(c)` соблюдает обратное давление, но не обрабатывает сбои. Если `c` испускает `'error'`, `a` и `b` не уничтожаются: файловый дескриптор источника остаётся открытым, буфер gzip остаётся в памяти, а если у `b` нет слушателя `'error'`, процесс падает. Корректный код на `pipe()` требует обработчика `'error'` на каждом потоке и ручных вызовов `destroy()` — и почти никто его не пишет.

## stream.pipeline

`pipeline(source, ...transforms, destination, callback)` соединяет потоки с семантикой `pipe` и добавляет недостающее:

- при сбое или преждевременном закрытии любого потока уничтожаются **все** потоки;
- колбэк вызывается ровно один раз — с ошибкой или без;
- слушатели `'error'` подключаются автоматически.

Версия на промисах из `node:stream/promises` — выбор по умолчанию в современном коде:

```js
import { pipeline } from 'node:stream/promises';
import { createReadStream, createWriteStream } from 'node:fs';
import { createGzip } from 'node:zlib';

await pipeline(
  createReadStream('access.log'),
  createGzip(),
  createWriteStream('access.log.gz'),
);
```

Если диск заполнен и поток записи падает, поток чтения и gzip уничтожаются, а `await` выбрасывает исключение. `pipeline` принимает и `{ signal }`: отмена сигнала уничтожает цепочку с ошибкой `AbortError`.

## Генераторы как стадии pipeline

`pipeline` принимает не только потоки, но и итерируемые объекты и **асинхронные функции-генераторы**. Функция-стадия получает предыдущую стадию как асинхронно итерируемый объект и возвращает асинхронно итерируемый объект:

```js
await pipeline(
  createReadStream('users.ndjson', { encoding: 'utf8' }),
  async function* (source) {
    let tail = '';
    for await (const chunk of source) {
      const lines = (tail + chunk).split('\n');
      tail = lines.pop();
      for (const line of lines) if (line) yield JSON.parse(line);
    }
    if (tail) yield JSON.parse(tail);
  },
  async function* (users) {
    for await (const user of users) {
      if (user.active) yield `${user.email}\n`;
    }
  },
  createWriteStream('emails.txt'),
);
```

Обратное давление работает и здесь: генератор не продолжает выполнение, пока следующая стадия не запросит значение. Если более поздняя стадия выбросит исключение, `for await` в предыдущем генераторе завершится аварийно, у его итератора вызовется `return()`, и поток-источник будет уничтожен.

## Объектный режим

По умолчанию потоки передают только `Buffer`, `string` или `Uint8Array`. Поток, созданный с `objectMode: true`, передаёт любые значения JavaScript, кроме `null` (он означает «конец потока»). В объектном режиме:

- `highWaterMark` считает объекты (по умолчанию 16), а не байты;
- один `push` — один элемент: объекты не склеиваются и не разбиваются;
- у `Transform` режимы сторон могут различаться: `readableObjectMode` и `writableObjectMode`. Парсер CSV принимает байты и отдаёт объекты.

Потоки в объектном режиме удобны для обработки записей: строк из курсора базы данных, разобранных строк лога, событий. Если выход в объектном режиме подключить к байтовому входу (например, к файлу), запись упадёт с `ERR_INVALID_ARG_TYPE` — последняя стадия должна сериализовать объекты в строки.

## Как написать Transform

```js
import { Transform } from 'node:stream';

const toUpper = new Transform({
  transform(chunk, encoding, callback) {
    callback(null, chunk.toString().toUpperCase());
  },
  flush(callback) {
    this.push('\n-- end --\n');
    callback();
  },
});
```

- `transform(chunk, encoding, callback)` вызывается для каждого входного фрагмента. Результат передаётся через `this.push(data)` (сколько угодно раз) или вторым аргументом `callback`. Вызов `callback(err)` переводит поток в состояние ошибки.
- `flush(callback)` вызывается после окончания входа, перед `'end'` на выходе. Это место, чтобы отдать накопленный остаток: последнюю неполную строку, строку CSV без перевода строки.
- Пока не вызван `callback`, следующий фрагмент не передаётся: так `Transform` с асинхронной работой внутри остаётся последовательным.

## Выбор инструмента

| Задача | Инструмент |
|---|---|
| Соединить готовые потоки | `pipeline` из `node:stream/promises` |
| Простая логика над каждой записью | Стадия-генератор внутри `pipeline` |
| Переиспользуемый компонент со своими опциями | Наследник `Transform` |
| Поток из массива или генератора | `Readable.from()` |
| Дождаться завершения одного потока | `finished` из `node:stream/promises` |
| Map/filter над readable | `readable.map()`, `readable.filter()` (экспериментальные помощники) |

## Что спрашивают на собеседовании

- Чем опасна цепочка `a.pipe(b).pipe(c)` при ошибках и что `pipeline` делает иначе?
- Как стадия-генератор соблюдает обратное давление?
- Что меняется в объектном режиме: что считает `highWaterMark`, почему нельзя передать `null`?
- Зачем в `Transform` нужны `transform` и `flush` и когда нужен второй?
- Как отменить запущенный `pipeline`?
