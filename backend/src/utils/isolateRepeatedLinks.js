/**
 * Keeps the first occurrence of each normalized edge.
 * Later repeats are recorded once in duplicateEdges.
 */
export function isolateRepeatedLinks(acceptedEdges) {
  const seen = new Set();
  const uniqueEdges = [];
  const duplicateEdges = [];

  for (const edge of acceptedEdges) {
    if (seen.has(edge.label)) {
      if (!duplicateEdges.includes(edge.label)) {
        duplicateEdges.push(edge.label);
      }
      continue;
    }

    seen.add(edge.label);
    uniqueEdges.push(edge);
  }

  return { uniqueEdges, duplicateEdges };
}
