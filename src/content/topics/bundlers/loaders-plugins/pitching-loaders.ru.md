## Два прохода по цепочке

Цепочка лоадеров выполняется не один раз, а два. Перед обычным проходом справа налево идёт проход **pitching** слева направо, который вызывает необязательный метод `pitch` у каждого лоадера.

```js
// use: ['a-loader', 'b-loader', 'c-loader']
a.pitch → b.pitch → c.pitch → чтение файла → c(normal) → b(normal) → a(normal)
```

```js
export default function (source) {
  return `${source}\n// processed with data: ${this.data.value}`;
}

export function pitch(remainingRequest, precedingRequest, data) {
  data.value = 42; // доступно как this.data в normal-фазе того же лоадера
}
```

`pitch` получает:

| Аргумент | Значение для `b-loader` в `a!b!c!./file.js` |
|---|---|
| `remainingRequest` | `c-loader!./file.js` — то, что идёт после него (в реальности с абсолютными путями) |
| `precedingRequest` | `a-loader` — то, что идёт перед ним |
| `data` | объект, общий с normal-функцией того же лоадера, доступный как `this.data` |

## Короткое замыкание цепочки

Если `pitch` **возвращает значение** (что угодно, кроме `undefined`), раннер перестаёт идти вправо: pitch оставшихся лоадеров, чтение файла и их normal-функции пропускаются. Возвращённое значение передаётся в normal-функцию лоадера *слева* от того, кто его вернул, и обычный проход продолжается оттуда.

```text
use: [a, b, c], b.pitch возвращает "X"

a.pitch → b.pitch ⇒ "X" → a(normal)("X") → результат
           (c.pitch, файл, normal у c и b пропущены)
```

В этом и смысл pitching: лоадер может решить, что преобразованное содержимое ему вообще не нужно — достаточно строки запроса, — и заменить модуль кодом, который запросит остаток цепочки позже.

## Классический пример: `style-loader`

`style-loader` вставляет CSS на страницу тегом `<style>`. Это должно происходить в браузере, а `css-loader` выдаёт JavaScript-модуль, экспортирующий текст CSS. Если бы `style-loader` работал в normal-фазе, он получил бы исходник JavaScript строкой и был бы вынужден его выполнить. Вместо этого он работает в `pitch`:

```js
export function pitch(remainingRequest) {
  const request = JSON.stringify(this.utils.contextify(this.context, '!!' + remainingRequest));
  return `
    import content from ${request};
    import inject from 'style-loader/runtime/injectStylesIntoStyleTag.js';
    inject(content);
    export default content.locals;
  `;
}
```

Возвращённый модуль снова импортирует тот же файл inline-запросом `!!css-loader!./file.css`. Префикс `!!` отключает все лоадеры из конфигурации, поэтому `style-loader` не применяется второй раз и правило не зацикливается. Второй запрос запускает только `css-loader` и даёт CSS-модуль; первый возвращает код, который его вставляет. `MiniCssExtractPlugin.loader` использует тот же приём, чтобы выполнить CSS-модуль во время сборки и извлечь результат в файл `.css`.

## Другие применения pitch

- **Кэширующие лоадеры** (`cache-loader` в webpack 4): в `pitch` найти закэшированный результат для оставшегося запроса и вернуть его, пропустив все дорогие лоадеры.
- **Лоадеры воркеров**: вернуть модуль, который создаёт `Worker`, указывающий на отдельную компиляцию оставшегося запроса.
- **Подготовка данных**: один раз вычислить что-то в `pitch` и прочитать в normal-фазе через `this.data`.

## Pitching и группы enforce

Pitching обходит лоадеры в порядке, обратном normal-фазе: `post → inline → normal → pre`. Поэтому `post`-лоадер выполняет pitch первым и может оборвать всё, включая `pre`-лоадеры. По той же причине `style-loader` должен стоять левее `css-loader`, а если поместить его в правило с `enforce: 'pre'`, он сломается.

## Поддержка в Rspack

Loader runner в Rspack поддерживает `pitch`, `this.data` и короткое замыкание с той же семантикой, поэтому `style-loader`, лоадер `mini-css-extract-plugin` и `CssExtractRspackPlugin.loader` работают.

## Что спрашивают на собеседовании

- В каком порядке вызываются `pitch` и normal-функции для `use: [a, b, c]`?
- Что происходит, когда `b.pitch` возвращает значение?
- Почему `style-loader` работает в `pitch` и зачем он запрашивает `!!css-loader!…`?
- Как `pitch` и normal-фаза одного лоадера обмениваются данными?
