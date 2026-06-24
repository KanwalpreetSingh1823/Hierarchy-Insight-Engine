/**
 * Default policy: only nodes that appear in retained edges participate
 * in component grouping and hierarchy construction.
 */
export function gatherActiveParticipants(retainedEdges) {
  const participants = new Set();

  for (const { parent, child } of retainedEdges) {
    participants.add(parent);
    participants.add(child);
  }

  return participants;
}
