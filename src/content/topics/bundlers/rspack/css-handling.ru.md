## Три задачи

Обработка `import './Button.module.css'` складывается из трёх разных задач:

1. **Понять CSS**: разрешить `@import` и `url()` как зависимости, применить изоляцию CSS Modules, запустить препроцессоры (Sass, Less, PostCSS).
2. **Доставить CSS**: вставить его через JavaScript во время выполнения или выпустить `.css`-файлы, подключённые из HTML.
3. **Оптимизировать CSS**: добавить вендорные префиксы, понизить новый синтаксис для целевых браузеров, минифицировать.

Webpack решает все три цепочкой лоадеров и плагином. Rspack 2 умеет так же — или нативно, через типы CSS-модулей.

## Путь webpack: лоадеры и извлечение

```js
// webpack 5
import MiniCssExtractPlugin from 'mini-css-extract-plugin';

const isProd = process.env.NODE_ENV === 'production';
export default {
  module: {
    rules: [
      {
        test: /\.s?css$/,
        use: [
          isProd ? MiniCssExtractPlugin.loader : 'style-loader',
          { loader: 'css-loader', options: { modules: { auto: true, localIdentName: '[name]__[local]--[hash:base64:5]' } } },
          'postcss-loader',
          'sass-loader',
        ],
      },
    ],
  },
  plugins: [new MiniCssExtractPlugin({ filename: '[name].[contenthash:8].css' })],
};
```

| Часть | Задача |
|---|---|
| `sass-loader` | скомпилировать SCSS в CSS |
| `postcss-loader` | Autoprefixer, вложенность и другие плагины PostCSS |
| `css-loader` | превратить CSS в JS-модуль: `@import`/`url()` становятся зависимостями, классы CSS Modules — экспортами |
| `style-loader` | разработка: вставлять теги `<style>` во время выполнения, быстрый HMR |
| `MiniCssExtractPlugin` | продакшен: собрать CSS каждого чанка в файл `.css` |

Зачем извлекать в продакшене: CSS-файлы скачиваются параллельно с JavaScript, кэшируются отдельно, применяются до выполнения скриптов (без вспышки нестилизованного содержимого) и не тратят время выполнения JavaScript. `style-loader` в продакшене означает, что страница остаётся без стилей, пока не выполнится бандл.

## CSS Modules

CSS Modules ограничивают имена классов областью файла:

```css
/* Button.module.css */
.root { padding: 8px; }
.primary { composes: root; background: blue; }
:global(.dark) .root { color: white; }
```

```js
import styles from './Button.module.css';
// styles.root === 'Button-module__root--a1b2c', styles.primary === 'Button-module__primary--d3e4f Button-module__root--a1b2c'
```

- каждый локальный класс получает уникальное сгенерированное имя по шаблону вроде `[name]__[local]--[hash:base64:5]`;
- `:global(...)` оставляет селектор как написан;
- `composes` добавляет к экспорту имя другого класса;
- в свежих версиях `css-loader` классы по умолчанию — **именованные экспорты** (`import { root } from …`); `namedExport: false` возвращает импорт объекта по умолчанию.

## Путь Rspack 2: нативный CSS

В Rspack 2 флаг `experiments.css` удалён. CSS обрабатывается нативно, как только правило задаёт тип CSS-модуля:

```js
export default {
  module: {
    rules: [
      { test: /\.css$/, type: 'css/auto' },
      { test: /\.s[ac]ss$/, use: [{ loader: 'sass-loader', options: { api: 'modern-compiler' } }], type: 'css/auto' },
    ],
    parser: { 'css/auto': { namedExports: false } },
  },
};
```

| Тип | Поведение |
|---|---|
| `css` | обычный глобальный CSS |
| `css/module` | CSS Modules: локальная область по умолчанию, `:global(...)` для исключений |
| `css/global` | глобальный по умолчанию, `:local(...)` для локальных классов |
| `css/auto` | `*.module.css` / `*.modules.css` как CSS Modules, остальное как обычный CSS |

С нативными типами Rspack выпускает `.css`-файлы на каждый чанк и загружает их своим рантаймом (теги `<link>`, в том числе для асинхронных чанков); имена задают `output.cssFilename` и `output.cssChunkFilename`. HMR для CSS работает из коробки. Лоадеры препроцессоров (`sass-loader`, `less-loader`, `postcss-loader`) по-прежнему выполняются до нативного шага CSS.

Нативные типы нельзя совмещать со `style-loader`, `css-loader` или `CssExtractRspackPlugin`. Чтобы сохранить цепочку в стиле webpack — например, во время миграции, — задайте правилу `type: 'javascript/auto'` и используйте `CssExtractRspackPlugin`, встроенную замену `mini-css-extract-plugin` на Rust с тем же API.

## Lightning CSS

Lightning CSS — парсер, преобразователь и минификатор CSS на Rust. В Rspack:

- `builtin:lightningcss-loader` добавляет префиксы и понижает современный синтаксис (вложенность, `oklch()`, диапазоны в media-запросах) для целевых браузеров, в большинстве проектов заменяя `postcss-loader` + Autoprefixer;
- `LightningCssMinimizerRspackPlugin` — CSS-минификатор по умолчанию в production;
- в Rspack 2 оба берут целевые браузеры из верхнеуровневого `target`.

## Подводные камни порядка

Извлечённый CSS склеивается в порядке модулей. Если чанк A импортирует `a.css`, затем `b.css`, а чанк B — в обратном порядке, экстрактор предупреждает о **конфликте порядка** (conflicting order): каскад может отличаться между страницами. Исправляется импортом глобальных стилей в одном месте, использованием CSS Modules (там порядок редко важен) или `ignoreOrder`, если вы проверили, что стили не пересекаются.

## Что спрашивают на собеседовании

- Почему в продакшене CSS извлекают в файлы, а не вставляют через `style-loader`?
- Что делает каждый из `css-loader`, `style-loader` и `mini-css-extract-plugin`?
- Как CSS Modules делают имена классов локальными? Что делают `:global` и `composes`?
- Как Rspack 2 обрабатывает CSS нативно и что означают типы `css`, `css/module` и `css/auto`?
