/**
 * Picks the hierarchy root: a node never claimed as a child,
 * or the lexicographically smallest node for pure cycles.
 */
export function pickHierarchyRoot(componentNodes, childOwner) {
  const roots = [];

  for (const node of componentNodes) {
    if (!childOwner.has(node)) {
      roots.push(node);
    }
  }

  if (roots.length === 0) {
    return [...componentNodes].sort()[0];
  }

  return roots.sort()[0];
}
