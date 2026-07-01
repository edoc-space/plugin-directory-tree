import React from 'react';
import { FiFileText, FiFolder } from 'react-icons/fi';
import './style.css';

type DirectoryTreeNodeInput = string | {
  name?: string;
  label?: string;
  title?: string;
  path?: string;
  type?: string;
  description?: string;
  href?: string;
  expanded?: boolean;
  children?: DirectoryTreeNodeInput[];
  items?: DirectoryTreeNodeInput[];
};

type DirectoryTreePayload = DirectoryTreeNodeInput[] | DirectoryTreeNodeInput | {
  title?: string;
  description?: string;
  tree?: DirectoryTreeNodeInput[];
  items?: DirectoryTreeNodeInput[];
  children?: DirectoryTreeNodeInput[];
};

type DirectoryTreeNode = {
  id: string;
  name: string;
  type: 'directory' | 'file';
  description?: string;
  href?: string;
  expanded?: boolean;
  children: DirectoryTreeNode[];
};

export type DirectoryTreeProps = {
  title?: string;
  description?: string;
  source?: string;
  tree?: DirectoryTreeNodeInput[] | DirectoryTreeNodeInput;
  items?: DirectoryTreeNodeInput[] | DirectoryTreeNodeInput;
  defaultExpanded?: boolean;
  variant?: string;
  className?: string;
};

export function DirectoryTree({
  title,
  description,
  source,
  tree,
  items,
  defaultExpanded = true,
  variant,
  className,
}: DirectoryTreeProps) {
  const [remoteTree, setRemoteTree] = React.useState<DirectoryTreePayload | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (!source) {
      setRemoteTree(null);
      setError(null);
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);

    fetch(source)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Не удалось загрузить JSON: ${response.status}`);
        }

        return response.json() as Promise<DirectoryTreePayload>;
      })
      .then((payload) => {
        if (active) {
          setRemoteTree(payload);
          setLoading(false);
        }
      })
      .catch((exception: unknown) => {
        if (active) {
          setError(exception instanceof Error ? exception.message : 'Не удалось загрузить JSON');
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [source]);

  const payload = source ? remoteTree : (tree ?? items ?? []);
  const payloadObject: Record<string, unknown> | null = isRecord(payload) ? payload : null;
  const resolvedTitle = title ?? stringValue(payloadObject?.title);
  const resolvedDescription = description ?? stringValue(payloadObject?.description);
  const nodes = React.useMemo(() => normalizeTree(payload), [payload]);
  const headerTitle = resolvedTitle || 'Структура каталога';

  return (
    <section className={blockClass('directory-tree', className)} {...variantData(variant)}>
      <div className="markdown-directory-tree__header">
        <span className="markdown-directory-tree__window-controls" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
        <span className="markdown-directory-tree__title">{headerTitle}</span>
      </div>

      <div className="markdown-directory-tree__content">
        {resolvedDescription ? <p className="markdown-directory-tree__description">{resolvedDescription}</p> : null}

        {loading ? <p className="markdown-directory-tree__state">Загрузка структуры...</p> : null}
        {error ? <p className="markdown-directory-tree__state markdown-directory-tree__state--error">{error}</p> : null}

        {!loading && !error ? (
          <div className="markdown-directory-tree__body">
            {nodes.length > 0 ? (
              <ul className="markdown-directory-tree__list">
                {nodes.map((node) => (
                  <DirectoryTreeNodeView
                    key={node.id}
                    node={node}
                    defaultExpanded={defaultExpanded}
                  />
                ))}
              </ul>
            ) : (
              <p className="markdown-directory-tree__state">Структура пока пустая.</p>
            )}
          </div>
        ) : null}
      </div>
    </section>
  );
}

function DirectoryTreeNodeView({
  node,
  defaultExpanded,
}: {
  node: DirectoryTreeNode;
  defaultExpanded: boolean;
}) {
  const hasChildren = node.children.length > 0;
  const Icon = node.type === 'directory' ? FiFolder : FiFileText;
  const label = (
    <>
      <Icon className="markdown-directory-tree__icon" aria-hidden="true" />
      {node.href ? (
        <a href={node.href} className="markdown-directory-tree__name">{node.name}</a>
      ) : (
        <span className="markdown-directory-tree__name">{node.name}</span>
      )}
      {node.description ? <span className="markdown-directory-tree__description-inline">{node.description}</span> : null}
    </>
  );

  if (hasChildren) {
    return (
      <li className="markdown-directory-tree__item" data-node-type={node.type}>
        <details open={node.expanded ?? defaultExpanded}>
          <summary className="markdown-directory-tree__row">{label}</summary>
          <ul className="markdown-directory-tree__list">
            {node.children.map((child) => (
              <DirectoryTreeNodeView
                key={child.id}
                node={child}
                defaultExpanded={defaultExpanded}
              />
            ))}
          </ul>
        </details>
      </li>
    );
  }

  return (
    <li className="markdown-directory-tree__item" data-node-type={node.type}>
      <div className="markdown-directory-tree__row">{label}</div>
    </li>
  );
}

function normalizeTree(payload: DirectoryTreePayload | DirectoryTreeNodeInput[] | DirectoryTreeNodeInput | null): DirectoryTreeNode[] {
  if (payload === null) {
    return [];
  }

  if (Array.isArray(payload)) {
    return sortNodes(payload.map((item, index) => normalizeNode(item, `${index}`)).filter(isDirectoryTreeNode));
  }

  if (typeof payload === 'string') {
    return [normalizeNode(payload, '0')].filter((node): node is DirectoryTreeNode => node !== null);
  }

  if (!isRecord(payload)) {
    return [];
  }

  const payloadRecord = payload as Record<string, unknown>;
  const nested = arrayValue(payloadRecord['tree']) ?? arrayValue(payloadRecord['items']) ?? arrayValue(payloadRecord['children']);
  if (nested !== null) {
    return sortNodes(nested.map((item, index) => normalizeNode(item, `${index}`)).filter(isDirectoryTreeNode));
  }

  return [normalizeNode(payloadRecord as DirectoryTreeNodeInput, '0')].filter(isDirectoryTreeNode);
}

function normalizeNode(input: DirectoryTreeNodeInput, id: string): DirectoryTreeNode | null {
  if (typeof input === 'string') {
    return {
      id,
      name: input,
      type: looksLikeFile(input) ? 'file' : 'directory',
      children: [],
    };
  }

  if (!isRecord(input)) {
    return null;
  }

  const childrenInput = arrayValue(input.children) ?? arrayValue(input.items) ?? [];
  const children = sortNodes(childrenInput.map((item, index) => normalizeNode(item, `${id}.${index}`)).filter(isDirectoryTreeNode));
  const rawName = stringValue(input.name) || stringValue(input.label) || stringValue(input.title) || stringValue(input.path);
  const name = rawName || 'Без названия';
  const rawType = stringValue(input.type).toLocaleLowerCase('en-US');
  const type = rawType === 'file'
    ? 'file'
    : rawType === 'directory' || rawType === 'folder'
      ? 'directory'
      : children.length > 0 || !looksLikeFile(name)
        ? 'directory'
        : 'file';

  return {
    id,
    name,
    type,
    description: stringValue(input.description) || undefined,
    href: stringValue(input.href) || undefined,
    expanded: typeof input.expanded === 'boolean' ? input.expanded : undefined,
    children,
  };
}

function sortNodes(nodes: DirectoryTreeNode[]): DirectoryTreeNode[] {
  return [...nodes].sort((left, right) => {
    if (left.type !== right.type) {
      return left.type === 'directory' ? -1 : 1;
    }

    return left.name.localeCompare(right.name, 'ru', {
      numeric: true,
      sensitivity: 'base',
    });
  });
}

function isDirectoryTreeNode(value: DirectoryTreeNode | null): value is DirectoryTreeNode {
  return value !== null;
}

function blockClass(name: string, className?: string): string {
  return ['markdown-component', `markdown-component--${name}`, className].filter(Boolean).join(' ');
}

function variantData(variant?: string) {
  return variant ? { 'data-variant': variant } : {};
}

function arrayValue(value: unknown): DirectoryTreeNodeInput[] | null {
  return Array.isArray(value) ? value as DirectoryTreeNodeInput[] : null;
}

function stringValue(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function looksLikeFile(name: string): boolean {
  return /\.[a-z0-9]+$/i.test(name);
}
