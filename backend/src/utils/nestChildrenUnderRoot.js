/**
 * Builds the nested tree object preserving child insertion order
 * from the retained edge sequence.
 */
export function nestChildrenUnderRoot(root, retainedEdges, componentNodes) {
  const orderedChildren = new Map();

  for (const node of componentNodes) {
    orderedChildren.set(node, []);
  }

  for (const { parent, child } of retainedEdges) {
    if (componentNodes.has(parent) && componentNodes.has(child)) {
      orderedChildren.get(parent).push(child);
    }
  }

  const materialize = (node) => {
    const branch = {};
    for (const child of orderedChildren.get(node) || []) {
      branch[child] = materialize(child);
    }
    return branch;
  };

  return { [root]: materialize(root) };
}
