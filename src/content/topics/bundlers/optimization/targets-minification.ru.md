## Кто решает, какой синтаксис попадёт в бандл

Исходники пишутся на самом новом JavaScript и CSS, а пользователи сидят в разных браузерах. Код адаптируют три вида инструментов:

| Инструмент | Что меняет | Пример |
|---|---|---|
| Преобразование синтаксиса (SWC, Babel) | переписывает синтаксис, который цели не поддерживают | `a?.b` → `a == null ? void 0 : a.b` |
| Полифил (core-js) | добавляет недостающие встроенные API во время выполнения | `Array.prototype.findLast`, `Promise.withResolvers` |
| Преобразование CSS (Lightning CSS, PostCSS) | добавляет префиксы, разворачивает вложенность и новый синтаксис цветов | `display: flex` → `-webkit-box` для старого Safari |

Всем трём нужен один и тот же вход — **список целевых браузеров**.

## Browserslist

Обычный источник целей — запрос browserslist в `package.json` или `.browserslistrc`:

```json
{
  "browserslist": {
    "production": ["> 0.5%", "last 2 versions", "not dead"],
    "development": ["last 1 chrome version", "last 1 firefox version"]
  }
}
```

Запросы разрешаются по статистике использования из caniuse (`npx browserslist` печатает результат). Новые запросы вроде `baseline widely available` опираются на Web Platform Baseline вместо статистики. Отдельные окружения позволяют dev-сборке пропускать преобразования, ненужные браузеру разработчика.

В webpack 5, если найден конфиг browserslist, `target` по умолчанию равен `'browserslist'` (иначе `'web'`), поэтому код рантайма, который генерирует сам webpack, учитывает те же цели; `output.environment` позволяет переопределить отдельные возможности (`arrowFunction`, `const`, `optionalChaining`, `dynamicImport`…). В Rspack 2 верхнеуровневый `target` также передаётся в `builtin:swc-loader`, `builtin:lightningcss-loader` и `LightningCssMinimizerRspackPlugin`, так что одна настройка управляет всеми.

## Преобразование синтаксиса

```js
// rspack.config.mjs
export default {
  target: ['browserslist'],
  module: {
    rules: [
      {
        test: /\.[jt]sx?$/,
        exclude: /node_modules[\\/]core-js/,
        loader: 'builtin:swc-loader',
        options: { detectSyntax: 'auto', jsc: { transform: { react: { runtime: 'automatic' } } } },
      },
    ],
  },
};
```

Две частые ошибки:

- **Исключить весь `node_modules`.** Многие пакеты сейчас публикуют современный синтаксис. Если среди целей есть старые браузеры, зависимость тоже нужно транспилировать; если её исключить, эти браузеры получат синтаксические ошибки.
- **Транспилировать слишком много.** Цель ES5 в 2026 году раздувает бандл: классы превращаются в функции с хелперами, async-функции — в конечные автоматы на генераторах. Выбирайте цели по реальной аудитории.

## Полифилы

SWC и Babel умеют автоматически вставлять импорты core-js:

| Режим | Что вставляется |
|---|---|
| `entry` | импорт `core-js` в точке входа заменяется всеми полифилами, нужными целям |
| `usage` | каждый файл получает импорты только тех API, которые он реально использует и которых нет у целей |

`usage` даёт меньший размер, но не видит API, используемые динамически или внутри нетранспилируемых зависимостей. Полифилы — это побочные эффекты: их нужно исключить из `sideEffects: false`.

## Минификация

Минификация — последний шаг сборки: она удаляет пробелы и комментарии, сокращает локальные имена (mangling), сворачивает константы, встраивает маленькие функции и удаляет мёртвый код, оставшийся после tree shaking.

| | По умолчанию в webpack 5 | По умолчанию в Rspack |
|---|---|---|
| JavaScript | `TerserPlugin` (Terser; через `minify` можно переключить на SWC или esbuild) | `SwcJsMinimizerRspackPlugin` |
| CSS | встроенного нет; добавьте `css-minimizer-webpack-plugin` | `LightningCssMinimizerRspackPlugin` |

```js
optimization: {
  minimize: true,
  minimizer: ['...', new CssMinimizerPlugin()], // '...' сохраняет значения по умолчанию
}
```

Полезные опции минификатора: `compress.drop_console` (удаляет `console.*`), `compress.passes` (больше проходов — дольше сборка и чуть меньше результат), `format.comments` / `extractComments` (вынести лицензионные комментарии в отдельный `.LICENSE.txt`), `mangle.keep_classnames`, если код опирается на `constructor.name`.

## `process.env.NODE_ENV` и мёртвые ветки

`mode` задаёт `process.env.NODE_ENV` через `DefinePlugin`, который во время сборки заменяет выражение литералом:

```js
if (process.env.NODE_ENV !== 'production') validateProps(props);
// превращается в: if ("production" !== 'production') validateProps(props);
// минификатор видит константно ложное условие и удаляет ветку
```

Так React и другие библиотеки убирают проверки для разработки. `DefinePlugin` выполняет текстовую замену, поэтому значения должны быть JSON: `JSON.stringify('production')`, а не `'production'`.

## Что спрашивают на собеседовании

- Чем преобразование синтаксиса отличается от полифила? Приведите пример каждого.
- Откуда берутся целевые браузеры и как `target` в Rspack 2 влияет на встроенные лоадеры?
- Почему исключение `node_modules` из транспиляции может сломать старые браузеры?
- Как ветка «только для разработки» исчезает из продакшен-бандла?
