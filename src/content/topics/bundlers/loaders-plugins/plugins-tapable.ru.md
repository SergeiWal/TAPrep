## Лоадеры преобразуют модули, плагины меняют сборку

Лоадер видит один модуль за раз. **Плагин** может вмешаться в любой шаг сборки: добавить точки входа, изменить разрешение модулей, разбить чанки, добавить или переписать ассеты, сообщить статистику. Большая часть самого webpack собрана из плагинов — опции `mode`, `optimization` и `output` просто включают внутренние плагины.

Плагин — любой объект с методом `apply(compiler)`:

```js
class BuildTimePlugin {
  apply(compiler) {
    let start = 0;
    compiler.hooks.compile.tap('BuildTimePlugin', () => {
      start = Date.now();
    });
    compiler.hooks.done.tap('BuildTimePlugin', (stats) => {
      console.log(`built in ${Date.now() - start} ms, ${Object.keys(stats.compilation.assets).length} assets`);
    });
  }
}

export default { plugins: [new BuildTimePlugin()] };
```

`apply` вызывается один раз, при создании компилятора. Сам по себе он ничего не делает — он **подписывается на хуки** (tap), регистрируя колбэки, которые компилятор вызовет позже.

## Tapable

Хуки предоставляет маленькая библиотека `tapable`. Хук создаётся со списком имён аргументов и даёт методы `tap` для плагинов и методы `call` для владельца.

```js
import { SyncHook, AsyncSeriesHook } from 'tapable';

const hooks = {
  compile: new SyncHook(['params']),
  emit: new AsyncSeriesHook(['compilation']),
};

hooks.compile.tap('A', (params) => {});
hooks.emit.tapPromise('B', async (compilation) => {});
hooks.emit.tapAsync('C', (compilation, callback) => callback());

hooks.compile.call({});
await hooks.emit.promise(compilation);
```

Классы хуков различаются по двум осям: как запускаются колбэки и что значит их возвращаемое значение.

| Хук | Как запускает подписчиков | Возвращаемое значение подписчика |
|---|---|---|
| `SyncHook` | по очереди | игнорируется |
| `SyncBailHook` | пока кто-то не вернёт не-`undefined` | останавливает цепочку и становится результатом |
| `SyncWaterfallHook` | по очереди | передаётся первым аргументом следующему |
| `SyncLoopHook` | начинает заново с первого, пока кто-то возвращает не-`undefined` | сигнал повтора |
| `AsyncSeriesHook` | по очереди, дожидаясь каждого | игнорируется |
| `AsyncSeriesBailHook` | последовательно, пока кто-то не вернёт значение | результат |
| `AsyncSeriesWaterfallHook` | последовательно, передавая значение дальше | следующий аргумент |
| `AsyncParallelHook` | все сразу, ждёт всех | игнорируется |

Синхронные хуки принимают только `tap`; асинхронные — `tap`, `tapAsync` (в стиле колбэков) и `tapPromise`.

## Порядок подписчиков

По умолчанию подписчики выполняются в порядке регистрации, то есть в порядке плагинов. Вместо имени можно передать опции:

```js
hook.tap({ name: 'MyPlugin', stage: -10 }, fn);   // меньший stage выполняется раньше
hook.tap({ name: 'MyPlugin', before: 'Other' }, fn);
```

`compilation.hooks.processAssets` использует именованные стадии (`Compilation.PROCESS_ASSETS_STAGE_ADDITIONAL`, `…_OPTIMIZE`, `…_OPTIMIZE_SIZE`, `…_SUMMARIZE`, `…_REPORT`), чтобы, например, плагин манифеста выполнялся после минификации.

## Перехватчики и HookMap

`hook.intercept({ register, call, tap })` наблюдает за каждой подпиской и каждым вызовом — так инструменты профилирования измеряют время каждого плагина. `HookMap` создаёт хуки по ключу по требованию; JavaScript-парсер предоставляет `parser.hooks.call.for('require')`, чтобы реагировать на вызовы конкретной функции.

## Почему важны bail-хуки

Многие решения в webpack принимаются bail-хуками: «записывать ли этот модуль?», «можно ли вычислить это выражение?», «выделять ли этот чанк?». Первый плагин, который знает ответ, возвращает его, остальные пропускаются. Когда пишете такого подписчика, возвращайте `undefined` для случаев, которые не обрабатываете: случайно возвращённый `false` перекроет все плагины после вас.

## Плагины в Rspack

Rspack предоставляет те же объекты `compiler.hooks` и `compilation.hooks`, и многие популярные плагины (`html-webpack-plugin`, `copy-webpack-plugin`, `webpack-bundle-analyzer`, `DefinePlugin`) работают без изменений. Хуки реализованы на Rust и вызывают JavaScript, только если на них подписан JavaScript-плагин, поэтому неиспользуемый хук ничего не стоит. Существуют пока не все хуки — плагину, который опирается на глубокие внутренности модулей или парсера, может понадобиться встроенный аналог на стороне Rust (`HtmlRspackPlugin`, `CopyRspackPlugin`, `CssExtractRspackPlugin`), и такие аналоги к тому же быстрее.

## Что спрашивают на собеседовании

- Чем лоадер отличается от плагина?
- Что делает `apply` и когда выполняются колбэки подписчиков?
- Чем различаются `SyncHook`, `SyncBailHook`, `SyncWaterfallHook` и `AsyncSeriesHook`?
- Как плагину выполниться после других плагинов на том же хуке?
