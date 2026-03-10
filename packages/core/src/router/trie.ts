// Radix trie — fast URL pattern matching data structure
// Supports: exact paths, :param segments, wildcard *
// Throws on duplicate route registration (no silent overrides)
// TODO: implement RadixTrie class with insert(path, data) and search(path) methods

interface TrieNode {
  children: Map<string, TrieNode>;
  paramChild?: { name: string; node: TrieNode };
  wildcardChild?: TrieNode;
  handler?: any;
  isEnd: boolean;
}

export class RadixTrie {
  private root: TrieNode = { children: new Map(), isEnd: false };

  insert(path: string, data: any) {
    const parts = path.split('/').filter(Boolean);
    let node = this.root;

    for (const part of parts) {
      if (part.startsWith(':')) {
        const paramName = part.slice(1);
        if (!node.paramChild) {
          node.paramChild = { name: paramName, node: { children: new Map(), isEnd: false } };
        }
        node = node.paramChild.node;
      } else if (part === '*') {
        if (!node.wildcardChild) {
          node.wildcardChild = { children: new Map(), isEnd: false };
        }
        node = node.wildcardChild;
      } else {
        if (!node.children.has(part)) {
          node.children.set(part, { children: new Map(), isEnd: false });
        }
        node = node.children.get(part)!;
      }
    }

    if (node.isEnd) {
      throw new Error(`Duplicate route: ${path}`);
    }
    node.isEnd = true;
    node.handler = data;
  }

  search(path: string): { data: any; params: Record<string, string> } | null {
    const parts = path.split('/').filter(Boolean);
    const params: Record<string, string> = {};

    const traverse = (node: TrieNode, index: number): any | null => {
      if (index === parts.length) {
        return node.isEnd ? node.handler : null;
      }

      const part = parts[index];

      // Exact match
      if (node.children.has(part)) {
        const result = traverse(node.children.get(part)!, index + 1);
        if (result !== null) return result;
      }

      // Param match
      if (node.paramChild) {
        params[node.paramChild.name] = decodeURIComponent(part);
        const result = traverse(node.paramChild.node, index + 1);
        if (result !== null) return result;
        delete params[node.paramChild.name];
      }

      // Wildcard
      if (node.wildcardChild) {
        params['*'] = parts.slice(index).join('/');
        return node.wildcardChild.handler ?? (node.wildcardChild.isEnd ? node.wildcardChild.handler : null);
      }

      return null;
    };

    const data = traverse(this.root, 0);
    if (!data) return null;
    return { data, params };
  }
}
