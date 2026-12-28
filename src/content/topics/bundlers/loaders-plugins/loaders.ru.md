## Что такое лоадер

Из коробки webpack и Rspack понимают JavaScript и JSON (а с типами модулей для ассетов и CSS — ещё немного). Всё остальное проходит через **лоадеры** — функции, которые получают исходник модуля и возвращают новый исходник.

```js
// uppercase-loader.js
export default function (source) {
  const { suffix = '' } = this.getOptions();
  return source.toUpperCase() + suffix;
}
```

Лоадер выполняется в **контексте лоадера** (`this`), который даёт путь к ресурсу (`this.resourcePath`), опции (`this.getOptions()`), способ добавить файловые зависимости для watch-режима (`this.addDependency`), записать файлы (`this.emitFile`) и работать асинхронно:

```js
export default function (source) {
  const callback = this.async();
  transform(source).then((result) => callback(null, result.code, result.map), callback);
}
```

Форма `callback(error, content, sourceMap, meta)` позволяет передать следующему лоадеру source map и произвольные метаданные, например уже разобранное AST. Лоадер с `export const raw = true` получает `Buffer` вместо строки — так работают лоадеры для двоичных файлов.

## Правила

Лоадеры привязываются к модулям через `module.rules`:

```js
export default {
  module: {
    rules: [
      {
        test: /\.scss$/,
        exclude: /node_modules/,
        use: [
          'style-loader',
          { loader: 'css-loader', options: { modules: true } },
          'sass-loader',
        ],
      },
    ],
  },
};
```

Правило совпадает по `test`, `include`, `exclude`, `resourceQuery` (`?raw`), `issuer` (импортирующий модуль), `mimetype` или `with` (атрибуты импорта). Каждое совпавшее правило добавляет свои лоадеры; `oneOf` берёт только первое совпавшее вложенное правило.

## Порядок: справа налево

Лоадеры в `use` выполняются **от последнего к первому** (справа налево, снизу вверх). Для `.scss` из примера:

```text
file.scss → sass-loader → css-loader → style-loader → JavaScript-модуль
```

Это повторяет композицию функций: `use: [a, b, c]` означает `a(b(c(source)))`. Последний лоадер обязан вернуть JavaScript (или содержимое для `type` модуля, заданного в правиле), потому что именно это получает парсер.

### `enforce` и inline-лоадеры

Лоадеры делятся на четыре группы. В обычной (normal) фазе они выполняются в таком порядке:

| Порядок | Группа | Как задаётся |
|---|---|---|
| 1 | pre | `enforce: 'pre'` (линтеры, source-map-loader) |
| 2 | normal | правило без `enforce` |
| 3 | inline | в импорте: `import x from 'a-loader!b-loader!./file'` |
| 4 | post | `enforce: 'post'` |

Inline-запрос может отключить группы префиксом: `!` отключает normal-лоадеры, `-!` — pre и normal, `!!` — pre, normal и post, остаются только inline-лоадеры. В коде приложения inline-лоадеры не рекомендуются, но их генерируют сами лоадеры: например, `style-loader` запрашивает `!!css-loader!./file.css` (см. статью о pitching).

## Кэширование и скорость

Результаты лоадеров по умолчанию кэшируются: если ни файл, ни его зависимости не изменились, модуль не пересобирается. Лоадер, который зависит от чего-то ещё (файла конфигурации, переменной окружения), должен зарегистрировать это через `addDependency` или вызвать `this.cacheable(false)`.

Лоадеры часто оказываются самой медленной частью сборки. Типичные меры:

- сузить `include` до `src`, чтобы не транспилировать `node_modules` без нужды;
- заменить Babel и `ts-loader` на SWC;
- включить персистентный кэш, чтобы неизменённые модули вовсе не проходили через лоадеры.

## Лоадеры в Rspack

Rspack запускает JavaScript-лоадеры, написанные для webpack, через совместимый loader runner, поэтому `sass-loader`, `less-loader`, `postcss-loader`, `@svgr/webpack` и большинство других работают без изменений. Каждый вызов JavaScript-лоадера пересекает границу между Rust и Node.js, и это стоит времени; поэтому в Rspack есть **встроенные лоадеры**, написанные на Rust:

```js
{ test: /\.tsx?$/, loader: 'builtin:swc-loader', options: { detectSyntax: 'auto' } }
```

`builtin:swc-loader` заменяет `babel-loader`/`ts-loader`, а `builtin:lightningcss-loader` в большинстве случаев заменяет `postcss-loader` с Autoprefixer. В Rspack 2 они берут целевые браузеры из верхнеуровневого `target`, а `builtin:swc-loader` больше не читает `.swcrc` — опции задаются в конфигурации.

## Что спрашивают на собеседовании

- Что получает и возвращает лоадер? Как работает асинхронный лоадер?
- В каком порядке выполняются лоадеры в `use: ['style-loader', 'css-loader', 'sass-loader']` и почему?
- Что меняют `enforce: 'pre'`, `!`, `-!` и `!!`?
- Почему встроенные лоадеры в Rspack быстрее JavaScript-лоадеров?
