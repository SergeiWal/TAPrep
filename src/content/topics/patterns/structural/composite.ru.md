## Проблема

Многие структуры UI — деревья: меню с подменю, проводники файлов, ветки комментариев, вложенные группы полей формы, оргструктуры, сам DOM и дерево элементов React. Клиентский код хочет обращаться с отдельным элементом и группой элементов **одинаково**: «отрисуй», «посчитай», «есть ли внутри что-то невалидное?» — без проверок `if (isFolder)` повсюду.

## Классическая форма в ООП

Компоновщик (Composite) собирает объекты в древовидные структуры и позволяет работать с ними как с отдельными объектами. Участники: интерфейс **Компонента**, **Лист** (без детей, выполняет реальную работу), **Контейнер** (хранит детей, делегирует им работу и собирает результаты) и **Клиент**, который знает только интерфейс компонента.

```ts
interface FileNode { size(): number; }

class File implements FileNode {
  constructor(public name: string, private bytes: number) {}
  size() { return this.bytes; }
}

class Folder implements FileNode {
  private children: FileNode[] = [];
  constructor(public name: string) {}
  add(node: FileNode) { this.children.push(node); return this; }
  size() { return this.children.reduce((sum, child) => sum + child.size(), 0); }
}

const root = new Folder('src').add(new File('a.ts', 100)).add(new Folder('ui').add(new File('b.tsx', 50)));
root.size(); // 150 — клиенту неважно, где файл, а где папка
```

Рекурсия спрятана в `Folder.size()`: каждый контейнер спрашивает своих детей, которые сами могут быть контейнерами.

## Компоновщик в JavaScript: рекурсивные функции над данными

В функциональном стиле дерево — это обычные данные, а операции — рекурсивные функции. У узлов общая форма, обычно с необязательным массивом `children`:

```js
const tree = {
  name: 'src', children: [
    { name: 'a.ts', size: 100 },
    { name: 'ui', children: [{ name: 'b.tsx', size: 50 }] },
  ],
};

const totalSize = (node) =>
  node.children ? node.children.reduce((sum, child) => sum + totalSize(child), 0) : node.size;

const mapTree = (node, fn) =>
  node.children ? { ...fn(node), children: node.children.map((c) => mapTree(c, fn)) } : fn(node);

function findPath(node, name, path = []) {
  const here = [...path, node.name];
  if (node.name === name) return here;
  for (const child of node.children ?? []) {
    const found = findPath(child, name, here);
    if (found) return found;
  }
  return null;
}
```

Так данные остаются сериализуемыми (приходят прямо из JSON), а структура отделена от операций: новая операция не меняет классы узлов, что пересекается с идеей посетителя (Visitor).

## В React

Рекурсивный компонент — это рендерер компоновщика:

```jsx
function TreeItem({ node }) {
  if (!node.children) return <li>{node.name}</li>;
  return (
    <li>
      {node.name}
      <ul>{node.children.map((child) => <TreeItem key={child.name} node={child} />)}</ul>
    </li>
  );
}
```

Само дерево элементов React — компоновщик: компонент рендерит элементы, часть из которых — host-элементы (`div`), а часть — другие компоненты, и reconciler обращается с ними единообразно.

## Компромиссы

| Аспект | Замечание |
|---|---|
| Единый интерфейс | листу, возможно, придётся бессмысленно реализовать `add()` (компромисс «безопасность против прозрачности» из GoF) |
| Глубокие деревья | глубина рекурсии; для огромных деревьев — явный стек или плоское представление (нормализованные `byId` + `childIds`) |
| Обновления | иммутабельное обновление вложенного дерева копирует весь путь; нормализованное состояние в Redux этого избегает |
| Ограничения типов | трудно ограничить, каких детей принимает контейнер |

## Что спрашивают на собеседовании

- Какую проблему решает компоновщик и что такое лист и контейнер?
- Напишите функцию, суммирующую значения по вложенному дереву.
- Почему дерево элементов React — пример компоновщика?
- Когда стоит нормализовать дерево вместо вложенного хранения?
