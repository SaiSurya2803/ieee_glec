import type { Element, ElementContent, Root, RootContent } from 'hast';

interface JsxNode {
  type: 'mdxJsxFlowElement' | 'mdxJsxTextElement';
  name: string | null;
  attributes: Array<{ type: string; name?: string; value?: unknown }>;
  children: ElementContent[];
}

/**
 * MDX keeps HTML typed into an article as JSX, which rehype-sanitize does not understand and
 * would delete. This turns it into ordinary HTML first, so that rehype-sanitize can keep the
 * safe tags and remove the rest, such as scripts, frames, styles and onclick.
 */
export function rehypeJsxToHtml() {
  const convert = (node: RootContent): RootContent => {
    if ('children' in node) node.children = node.children.map(convert) as ElementContent[];
    const jsx = node as unknown as JsxNode;
    if (jsx.type !== 'mdxJsxFlowElement' && jsx.type !== 'mdxJsxTextElement') return node;

    const properties: Element['properties'] = {};
    for (const { type, name, value } of jsx.attributes) {
      if (type !== 'mdxJsxAttribute' || !name) continue;
      if (typeof value === 'string') properties[name] = value;
      else if (value == null) properties[name] = true;
    }
    return { type: 'element', tagName: jsx.name ?? 'div', properties, children: jsx.children };
  };
  return (tree: Root) => {
    tree.children = tree.children.map(convert);
  };
}
