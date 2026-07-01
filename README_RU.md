# @edoc-space/plugin-directory-tree

[English](./README.md) | [Русский](./README_RU.md)

Компонент дерева каталогов для MDX-страниц E-Doc.

Используйте его, когда странице нужно объяснить структуру файлов, npm-пакета или каталога с контентом.

## Установка

Устанавливайте плагин в пользовательский слой E-Doc `local/plugins`, а не в core `package.json` приложения:

```bash
cd local/plugins
yarn add @edoc-space/plugin-directory-tree
```

Или через npm:

```bash
cd local/plugins
npm install @edoc-space/plugin-directory-tree
```

## Использование

Небольшое дерево можно описать прямо на `.mdx` странице:

```mdx
import { DirectoryTree } from '@edoc-space/plugin-directory-tree'

<DirectoryTree
  tree={[
    {
      name: 'local/storage/edoc',
      type: 'directory',
      children: [
        { name: 'docs', type: 'directory' },
        { name: 'pages', type: 'directory' },
        { name: 'static', type: 'directory' },
      ],
    },
  ]}
/>
```

Пакет сам подключает CSS из entrypoint. E-Doc резолвит пакет из `local/plugins/node_modules`.

Для больших деревьев положите JSON в `local/storage/edoc/static` и загрузите его по URL:

```json
{
  "title": "Каталог контента",
  "description": "Файлы, которые принадлежат пользовательскому проекту.",
  "tree": [
    {
      "name": "local/storage/edoc",
      "type": "directory",
      "children": [
        { "name": "docs", "type": "directory" },
        { "name": "pages", "type": "directory" },
        { "name": "site.json", "type": "file" }
      ]
    }
  ]
}
```

```mdx
<DirectoryTree source="/storage/edoc/static/tree.json" />
```

Каталоги отображаются перед файлами. Внутри каждой группы элементы сортируются по алфавиту.

## Свойства

```ts
type DirectoryTreeProps = {
  title?: string;
  description?: string;
  source?: string;
  tree?: DirectoryTreeNodeInput[] | DirectoryTreeNodeInput;
  items?: DirectoryTreeNodeInput[] | DirectoryTreeNodeInput;
  defaultExpanded?: boolean;
  variant?: string;
  className?: string;
};
```

## Локальная Разработка

Репозиторий использует ту же структуру пакета, что и опубликованная npm-версия:

```bash
yarn install
yarn typecheck
yarn build
npm pack --dry-run
```

Перед публикацией проверьте, что dry-run выводит только `dist`, `README.md`, `README_RU.md`, `LICENSE` и metadata пакета.
