/**
 * Directed cycle probe for a single component using DFS with a recursion trail.
 */
export function componentHasDirectedLoop(componentNodes, retainedEdges) {
  const adjacency = new Map();

  for (const node of componentNodes) {
    adjacency.set(node, []);
  }

  for (const { parent, child } of retainedEdges) {
    if (componentNodes.has(parent) && componentNodes.has(child)) {
      adjacency.get(parent).push(child);
    }
  }

  const visiting = new Set();
  const finished = new Set();

  const walk = (node) => {
    if (finished.has(node)) return false;
    if (visiting.has(node)) return true;

    visiting.add(node);

    for (const next of adjacency.get(node) || []) {
      if (walk(next)) return true;
    }

    visiting.delete(node);
    finished.add(node);
    return false;
  };

  for (const node of componentNodes) {
    if (walk(node)) return true;
  }

  return false;
}
