/**
 * Resolves parent ownership: the first parent to claim a child wins.
 * Returns only edges whose parent-child link was accepted.
 */
export function resolveParentOwnership(uniqueEdges) {
  const childOwner = new Map();
  const retainedEdges = [];

  for (const edge of uniqueEdges) {
    if (childOwner.has(edge.child)) {
      continue;
    }

    childOwner.set(edge.child, edge.parent);
    retainedEdges.push(edge);
  }

  return { retainedEdges, childOwner };
}
