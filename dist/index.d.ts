import React from 'react';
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
export declare function DirectoryTree({ title, description, source, tree, items, defaultExpanded, variant, className, }: DirectoryTreeProps): React.JSX.Element;
export {};
//# sourceMappingURL=index.d.ts.map