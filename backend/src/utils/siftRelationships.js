const EDGE_PATTERN = /^([A-Z])->([A-Z])$/;

/**
 * Validates raw relationship strings after trimming whitespace.
 * Returns accepted edges and invalid originals (trimmed for reporting).
 */
export function siftRelationshipStrings(rawLines) {
  const accepted = [];
  const invalidEntries = [];

  for (const raw of rawLines) {
    const trimmed = typeof raw === 'string' ? raw.trim() : '';

    if (!EDGE_PATTERN.test(trimmed)) {
      invalidEntries.push(trimmed);
      continue;
    }

    const [, parent, child] = trimmed.match(EDGE_PATTERN);

    if (parent === child) {
      invalidEntries.push(trimmed);
      continue;
    }

    accepted.push({ parent, child, label: trimmed });
  }

  return { accepted, invalidEntries };
}
