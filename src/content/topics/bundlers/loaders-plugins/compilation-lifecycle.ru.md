## Compiler и Compilation

Хуки, которыми пользуются плагины, принадлежат двум объектам, и их путаница — частый источник ошибок.

| | `Compiler` | `Compilation` |
|---|---|---|
| Время жизни | весь процесс: один на конфигурацию | одна сборка: в watch-режиме создаётся заново при каждой пересборке |
| Хранит | опции, файловую систему, watcher, кэши | граф модулей, чанки, ассеты, ошибки, предупреждения |
| Типичные хуки | `run`, `watchRun`, `compile`, `make`, `emit`, `done` | `buildModule`, `seal`, `optimizeChunks`, `processAssets` |

Плагин, который хранит состояние сборки, должен привязывать его к полученному `compilation`, а не к компилятору, иначе данные прошлой пересборки протекут в следующую.

## Жизненный цикл одной сборки

```text
new Compiler(options)
  плагины: apply(compiler) для каждого
  environment → afterEnvironment → entryOption → afterPlugins → initialize
run() / watch()
  beforeRun | watchRun                 (AsyncSeriesHook)
  run
  beforeCompile → compile
  thisCompilation → compilation        (новый Compilation готов; здесь подписываются на его хуки)
  make                                 (AsyncParallelHook: добавляются точки входа, собираются модули)
    buildModule → succeedModule …      (для каждого модуля: resolve, лоадеры, parse)
    finishModules
  finishMake
  compilation.seal()
    seal → optimizeDependencies (анализ для tree shaking)
    optimize → optimizeModules → optimizeChunks (splitChunks) → optimizeTree
    moduleIds → chunkIds → (хеширование) → processAssets (стадии) → afterSeal
  afterCompile
  shouldEmit → emit                    (последний шанс изменить ассеты до записи)
  afterEmit
  done                                 (статистика готова)
```

В watch-режиме цикл от `watchRun` до `done` повторяется при каждом изменении файла, каждый раз с новым `Compilation`; `invalid` срабатывает, когда watcher замечает изменение, а `watchClose` — когда наблюдение останавливается.

## На что подписываться

| Цель | Хук |
|---|---|
| Изменить опции или добавить точки входа до сборки | `compiler.hooks.environment`, `entryOption` |
| Получить каждый модуль после лоадеров | `compilation.hooks.succeedModule` / `finishModules` |
| Изменить разбиение на чанки | `compilation.hooks.optimizeChunks` |
| Добавить, минифицировать или переписать ассеты | `compilation.hooks.processAssets` с нужной стадией |
| Записать отчёт, уронить сборку по бюджету | `compiler.hooks.done` (или `afterEmit`) |

На хуки компиляции подписываются изнутри `thisCompilation` или `compilation`:

```js
class LicenseBannerPlugin {
  apply(compiler) {
    const { Compilation, sources } = compiler.webpack;
    compiler.hooks.thisCompilation.tap('LicenseBannerPlugin', (compilation) => {
      compilation.hooks.processAssets.tap(
        { name: 'LicenseBannerPlugin', stage: Compilation.PROCESS_ASSETS_STAGE_ADDITIONS },
        (assets) => {
          for (const name of Object.keys(assets)) {
            if (!name.endsWith('.js')) continue;
            compilation.updateAsset(name, (old) => new sources.ConcatSource('/*! MIT */\n', old));
          }
        },
      );
    });
  }
}
```

`compiler.webpack` даёт плагину именно тот класс `Compilation` и те `webpack-sources`, которые использует запущенная сборка, поэтому один и тот же код плагина работает и в webpack, и в Rspack, не импортируя ни один из пакетов. `thisCompilation` не вызывается для **дочерних компиляций** (их используют `html-webpack-plugin` или сборка воркеров), а `compilation` вызывается, поэтому подписчики на него могут выполниться несколько раз за сборку.

## Почему `processAssets`, а не `emit`

Старые плагины меняли `compilation.assets` в `emit`. Начиная с webpack 5 это устарело: ассеты, изменённые после `processAssets`, пропускают минификацию, source maps и шаг real-content hash, который обновляет `[contenthash]` после оптимизаций. Вместо этого используйте `emitAsset`, `updateAsset` и `deleteAsset` на нужной стадии.

## Ошибки и предупреждения

Плагин сообщает о проблемах, добавляя их в `compilation.errors` или `compilation.warnings` (в webpack — экземпляры `compiler.webpack.WebpackError`). Исключение в хуке обрывает сборку; добавленная ошибка позволяет сборке завершиться и помечает её неуспешной, что удобнее в watch-режиме.

## Rspack

Rspack реализует жизненный цикл компилятора с теми же именами и порядком, включая стадии `processAssets`, дочерние компиляторы и `compiler.webpack`. Часть хуков уровня модулей и парсера недоступна или получает меньше аргументов; страницы «Plugin API» в документации Rspack перечисляют, какие хуки есть.

## Что спрашивают на собеседовании

- Чем `Compiler` отличается от `Compilation`? Какой из них пересоздаётся в watch-режиме?
- Назовите основные хуки компилятора по порядку от `run` до `done`.
- В каком хуке добавить новый ассет и почему не в `emit`?
- Чем `thisCompilation` отличается от `compilation`?
