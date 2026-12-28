## Насколько «совместимый» совместим

Rspack стремится принимать большинство опций конфигурации webpack и запускать большинство его лоадеров и плагинов. На практике у совместимости три уровня:

| Уровень | Состояние в Rspack 2 |
|---|---|
| Схема конфигурации | у большинства опций те же имена и смысл; часть переименована или удалена (`cache.type: 'filesystem'` → `'persistent'`, `resolve.plugins` не поддерживается) |
| Лоадеры | API лоадеров (`this.async`, `pitch`, `this.data`, `getOptions`, source maps) реализован; большинство лоадеров работает без изменений |
| Плагины | основные хуки компилятора и компиляции есть, включая стадии `processAssets` и `compiler.webpack`; плагины, которые лезут во внутренние классы webpack или редкие хуки, могут не работать |

В документации Rspack есть таблицы совместимости для встроенных плагинов webpack и популярных плагинов сообщества. Проверьте их, прежде чем переносить конфигурацию с необычными плагинами.

## Миграция по шагам

1. **Node и пакеты.** `@rspack/core@2` требует Node.js `^20.19.0 || >=22.12.0`. Установите `@rspack/core`, `@rspack/cli` (той же версии) и `@rspack/dev-server`, если пользуетесь dev-сервером; удалите `webpack`, `webpack-cli`, `webpack-dev-server`, когда их больше никто не импортирует.
2. **Скрипты и файл конфигурации.** `webpack serve` → `rspack dev`, `webpack build` → `rspack build`; переименуйте `webpack.config.js` в `rspack.config.js`. Флаги CLI вроде `--progress`, `--color`, `--bail` не поддерживаются — используйте опции конфигурации.
3. **Встроенные плагины.** `webpack.DefinePlugin` становится `rspack.DefinePlugin` и так далее — большинство сохраняет имена и опции.
4. **Замените плагины встроенными.**

| webpack | Rspack |
|---|---|
| `html-webpack-plugin` | `rspack.HtmlRspackPlugin` (или `html-rspack-plugin`) |
| `copy-webpack-plugin` | `rspack.CopyRspackPlugin` |
| `mini-css-extract-plugin` | `rspack.CssExtractRspackPlugin` (и его `.loader`) |
| `terser-webpack-plugin` | `rspack.SwcJsMinimizerRspackPlugin` |
| `css-minimizer-webpack-plugin` | `rspack.LightningCssMinimizerRspackPlugin` |
| `tsconfig-paths-webpack-plugin` | `resolve.tsConfig` |
| `fork-ts-checker-webpack-plugin` | `ts-checker-rspack-plugin` |

5. **Замените лоадеры.**

| webpack | Rspack |
|---|---|
| `babel-loader`, `swc-loader` | `builtin:swc-loader` с `detectSyntax: 'auto'`; `babel-loader` оставьте только для файлов, которым нужны плагины Babel |
| `file-loader` | `type: 'asset/resource'` |
| `url-loader` с `limit` | `type: 'asset'` + `parser.dataUrlCondition.maxSize` |
| `url-loader` без `limit` | `type: 'asset/inline'` |
| `raw-loader` | `type: 'asset/source'` |

6. **Кэш.** `cache: { type: 'filesystem', buildDependencies: { config: [file] }, cacheDirectory }` превращается в `cache: { type: 'persistent', buildDependencies: [file], storage: { type: 'filesystem', directory } }`; `name` и `version` остаются. `snapshot` переезжает в `cache.snapshot`.
7. **Вспомогательные пакеты.** `webpack-merge` → `rspack-merge`, `webpack-chain` → `rspack-chain`, `webpack-dev-middleware` → `@rspack/dev-middleware`.
8. **Поищите остатки**: импорты `webpack` или `webpack/lib/*` в плагинах и скриптах.

Если вы сами задаёте `optimization.minimizer`, минификаторы Rspack по умолчанию заменяются: перечислите и JavaScript-, и CSS-минификатор.

## Каких различий ожидать

- **Результат не совпадает побайтно.** Id чанков, порядок модулей внутри чанков и рантайм могут отличаться; хеши один раз изменятся после миграции, и вернувшиеся пользователи один раз скачают всё заново.
- **Другие значения по умолчанию в Rspack 2**: `devtool` в development — `cheap-module-source-map`; `module.parser.javascript.exportsPresence` — `'error'` (отсутствующий именованный импорт роняет сборку); глобальные переменные рантайма используют префикс `rspack`.
- **Преобразования, специфичные для Babel**: SWC покрывает TypeScript, JSX, декораторы и цели окружения, но не произвольные плагины Babel (некоторые CSS-in-JS или i18n-макросы). Для таких файлов оставьте `babel-loader` или используйте плагины SWC (WebAssembly).
- **Проверка типов**: ни SWC, ни `builtin:swc-loader` не проверяют типы; запускайте `tsc --noEmit` или `ts-checker-rspack-plugin` отдельно — так же, как с `babel-loader` или `transpileOnly` в webpack.

## Когда миграция окупается, а когда нет

| Подходит | Подходит слабо |
|---|---|
| Большие приложения с медленной сборкой и HMR | Маленькие приложения, где сборка и так занимает секунды |
| Конфигурации из распространённых лоадеров и плагинов | Конфигурации с редкими плагинами, которые патчат внутренности webpack |
| Команды, которые хотят сохранить знания webpack | Проекты, которых уже устраивает другой набор инструментов |

Измерьте до и после: время холодной сборки, тёплой сборки с персистентным кэшем и HMR-обновления типичного файла. Сравните бандлы в Rsdoctor, чтобы поймать регрессии размера.

## Что спрашивают на собеседовании

- Что значит «совместим с webpack» для Rspack на уровне конфигурации, лоадеров и плагинов?
- Какие плагины и лоадеры webpack вы замените встроенными при миграции и почему?
- Как меняется конфигурация кэша между webpack 5 и Rspack 2?
- Каких различий в результате и значениях по умолчанию стоит ждать после миграции?
