## Ассеты — тоже модули

`import logo from './logo.svg'` — такая же зависимость, как любая другая: картинка становится модулем графа. Вопрос в том, что этот модуль экспортирует и какой файл, если вообще какой-то, он записывает. Webpack 4 отвечал на это лоадерами (`file-loader`, `url-loader`, `raw-loader`). В webpack 5 и Rspack встроены **asset-модули**: правило задаёт `type` модуля вместо лоадера.

| `type` | Записывает файл | Модуль экспортирует | Заменяет |
|---|---|---|---|
| `asset/resource` | да, в `output.path` | публичный URL файла | `file-loader` |
| `asset/inline` | нет | `data:` URI с содержимым (по умолчанию base64) | `url-loader` |
| `asset/source` | нет | содержимое файла строкой | `raw-loader` |
| `asset` | зависит от размера | URL или `data:` URI | `url-loader` с `limit` |

```js
export default {
  module: {
    rules: [
      { test: /\.(png|jpe?g|webp)$/i, type: 'asset',
        parser: { dataUrlCondition: { maxSize: 4 * 1024 } } },
      { test: /\.svg$/i, resourceQuery: /raw/, type: 'asset/source' },
      { test: /\.(woff2?)$/i, type: 'asset/resource',
        generator: { filename: 'fonts/[name].[contenthash:8][ext]' } },
    ],
  },
};
```

Для `type: 'asset'` решение принимается для каждого файла: модуль меньше `parser.dataUrlCondition.maxSize` (по умолчанию 8 КБ) встраивается, больший записывается отдельным файлом. `dataUrlCondition` может быть и функцией, которая получает исходник и имя файла.

## Цена встраивания

Встраивание убирает один HTTP-запрос, но:

- base64 примерно на 33% больше двоичного файла;
- встроенные байты становятся частью JavaScript- или CSS-чанка, поэтому скачиваются, разбираются и кэшируются вместе с ним: изменение картинки инвалидирует чанк, а изменение чанка заставляет скачать картинку заново;
- браузер не может загрузить такую картинку параллельно или лениво.

Поэтому порог маленький: иконки и крошечные фоны встраиваются, фотографии и шрифты записываются файлами.

## Имена файлов и URL

Записанный ассет получает имя из `output.assetModuleFilename` (в webpack 5 по умолчанию `[hash][ext][query][fragment]`) или из `generator.filename` правила. Экспортируемый URL — это `publicPath + filename`, поэтому для `publicPath` действуют те же правила, что и для чанков.

Современный код часто ссылается на ассеты без импорта:

```js
const worker = new Worker(new URL('./worker.js', import.meta.url));
const img = new URL('./hero.webp', import.meta.url).href;
```

Webpack и Rspack распознают `new URL('…', import.meta.url)` как зависимость-ассет, записывают файл и переписывают URL. При этом тот же код работает в браузере и без сборки, потому что это стандартный JavaScript.

## Другие встроенные типы модулей

- `json` — `import data from './data.json'` работает без лоадера; при ESM-выводе гарантирован только экспорт по умолчанию, а неиспользуемые свойства верхнего уровня могут быть удалены tree shaking.
- `javascript/auto`, `javascript/esm`, `javascript/dynamic` — как разбирается JavaScript-файл (смешанный режим, строгий ESM, только CommonJS).
- `css`, `css/module`, `css/auto` — нативная обработка CSS: экспериментальная в webpack 5 (`experiments.css`), а в Rspack 2 флаг `experiments.css` удалён, и CSS включается указанием одного из этих типов в правиле.
- `webassembly/async` — модули WebAssembly; в Rspack 2 `experiments.asyncWebAssembly` включён по умолчанию.

## Выбор по query

`resourceQuery` позволяет обрабатывать один тип файлов по-разному: `import svgUrl from './icon.svg'` даёт URL, а `import svgText from './icon.svg?raw'` — разметку. Правила проверяются сверху вниз, а `oneOf` останавливается на первом совпадении, чтобы такие варианты не применялись дважды.

## Что спрашивают на собеседовании

- Какие лоадеры заменяют asset-модули и что экспортирует каждый `type`?
- Как `type: 'asset'` выбирает между встраиванием и записью файла? Какой порог по умолчанию?
- Почему встраивать большие картинки плохо, хотя это экономит запрос?
- Что делает `new URL('./file', import.meta.url)` в сборке webpack или Rspack?
