/**
 * Derives summary statistics from assembled hierarchy records.
 */
export function compileHierarchySummary(hierarchies) {
  let totalTrees = 0;
  let totalCycles = 0;
  let bestRoot = null;
  let bestDepth = -1;

  for (const record of hierarchies) {
    if (record.has_cycle) {
      totalCycles += 1;
      continue;
    }

    totalTrees += 1;

    if (record.depth > bestDepth) {
      bestDepth = record.depth;
      bestRoot = record.root;
    } else if (record.depth === bestDepth && bestRoot !== null) {
      if (record.root < bestRoot) {
        bestRoot = record.root;
      }
    } else if (record.depth === bestDepth && bestRoot === null) {
      bestRoot = record.root;
    }
  }

  return {
    total_trees: totalTrees,
    total_cycles: totalCycles,
    largest_tree_root: totalTrees > 0 ? bestRoot : null,
  };
}
