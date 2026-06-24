/**
 * Depth equals the node count on the longest root-to-leaf path.
 */
export function measureLongestPath(treeRoot, nestedTree) {
  const walk = (subtree) => {
    const childKeys = Object.keys(subtree);
    if (childKeys.length === 0) return 0;

    let deepest = 0;
    for (const key of childKeys) {
      deepest = Math.max(deepest, 1 + walk(subtree[key]));
    }
    return deepest;
  };

  return 1 + walk(nestedTree[treeRoot] ?? {});
}
