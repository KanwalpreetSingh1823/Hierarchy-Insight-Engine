/**
 * Groups nodes into connected components in edge-encounter order.
 * Components are discovered as edges are processed sequentially.
 */
export function partitionByEncounterOrder(retainedEdges, participants) {
  const nodeToGroupIdx = new Map();
  const groups = [];

  const ensureNode = (node) => {
    if (!participants.has(node)) return -1;

    if (!nodeToGroupIdx.has(node)) {
      const idx = groups.length;
      groups.push(new Set([node]));
      nodeToGroupIdx.set(node, idx);
    }

    return nodeToGroupIdx.get(node);
  };

  const mergeGroups = (idxA, idxB) => {
    if (idxA === idxB) return idxA;

    const earlier = Math.min(idxA, idxB);
    const later = Math.max(idxA, idxB);
    const target = groups[earlier];
    const source = groups[later];

    if (!source) return earlier;

    for (const node of source) {
      nodeToGroupIdx.set(node, earlier);
      target.add(node);
    }

    groups[later] = null;
    return earlier;
  };

  for (const { parent, child } of retainedEdges) {
    const parentIdx = ensureNode(parent);
    const childIdx = ensureNode(child);

    if (parentIdx >= 0 && childIdx >= 0) {
      mergeGroups(parentIdx, childIdx);
    }
  }

  return groups.filter(Boolean);
}
