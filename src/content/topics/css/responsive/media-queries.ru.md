## Синтаксис

Media query применяет стили, когда **окружение** — viewport, устройство, настройки пользователя — соответствует условию:

```css
@media (min-width: 40rem) and (orientation: landscape) { … }
@media screen, print { … }                     /* запятая = «или» */
@media not (hover: hover) { … }
```

Media Queries Level 4 добавили **синтаксис диапазонов**: он читается естественно и избавляет от ошибок на единицу между `max-width: 599px` и `min-width: 600px`:

```css
@media (width >= 600px) { … }
@media (400px <= width < 900px) { … }
```

`min-width: 600px` включает границу (`width >= 600px`); диапазонами можно точно выразить и исключающие границы (`width < 600px`).

## Точки перелома по ширине

Mobile-first — это базовые стили для маленьких экранов и запросы `min-width`, добавляющие раскладку по мере роста места. Выбирайте точки перелома там, где ломается **содержимое**, а не там, где популярные устройства. Единицы `em`/`rem` в media queries заставляют точки перелома следовать настройке размера шрифта пользователя (в media queries `rem` и `em` считаются от размера шрифта браузера по умолчанию, а не от вашего `font-size` у `html`).

```css
.grid { display: grid; gap: 1rem; }
@media (width >= 40em) { .grid { grid-template-columns: 1fr 1fr; } }
@media (width >= 64em) { .grid { grid-template-columns: repeat(3, 1fr); } }
```

Многие запросы по ширине теперь заменяют внутренние раскладки (`repeat(auto-fit, minmax(…))`, `flex-wrap`, `clamp()`) или container queries, реагирующие на место самого компонента.

## Медиа-функции взаимодействия

| Функция | Применение |
|---|---|
| `(hover: hover)` / `(hover: none)` | Показывать элементы, доступные только по наведению, лишь там, где наведение есть |
| `(pointer: coarse)` / `fine` | Более крупные области нажатия для сенсора |
| `any-hover`, `any-pointer` | Любое доступное устройство ввода, а не только основное |

Ширина — не признак сенсорного экрана: планшет с клавиатурой и маленькое окно ноутбука ломают это допущение.

## Медиа-функции пользовательских настроек

| Функция | Как реагировать |
|---|---|
| `prefers-reduced-motion: reduce` | Убрать или уменьшить необязательную анимацию и параллакс |
| `prefers-color-scheme: dark` | Дать тёмную тему |
| `prefers-contrast: more` | Более заметные рамки и контраст |
| `forced-colors: active` | Дать системным цветам работать (High Contrast в Windows); при необходимости использовать системные цвета `CanvasText`, `ButtonText` |
| `prefers-reduced-transparency` | Заменить полупрозрачные поверхности сплошными |

```css
:root { color-scheme: light dark; --bg: white; --fg: #111; }
@media (prefers-color-scheme: dark) {
  :root { --bg: #111; --fg: #eee; }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

Функция `light-dark()` выбирает между двумя цветами по используемой цветовой схеме: `color: light-dark(#111, #eee)` — для неё нужно задать `color-scheme`.

## Запросы из JavaScript

`window.matchMedia('(prefers-reduced-motion: reduce)')` возвращает `MediaQueryList` с `.matches` и событием `change` — используйте его, чтобы отключать и анимации на JavaScript.

## Печать

`@media print` прячет навигацию, раскрывает ссылки (`a[href]::after { content: " (" attr(href) ")" }`) и запрещает разрывы внутри иллюстраций (`break-inside: avoid`).

## Что спрашивают на собеседовании

- Что даёт синтаксис диапазонов и как записать «от 400 до 900px»?
- Почему для точек перелома рекомендуют единицы `em`?
- Как правильно определить сенсорное устройство?
- Как сайт должен реагировать на `prefers-reduced-motion: reduce`?
- Когда container query лучше media query?
