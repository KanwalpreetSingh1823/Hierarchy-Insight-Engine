import { config } from '../config/env.js';
import { siftRelationshipStrings } from './siftRelationships.js';
import { isolateRepeatedLinks } from './isolateRepeatedLinks.js';
import { resolveParentOwnership } from './resolveParentOwnership.js';
import { gatherActiveParticipants } from './gatherActiveParticipants.js';
import { partitionByEncounterOrder } from './partitionByEncounterOrder.js';
import { componentHasDirectedLoop } from './componentHasDirectedLoop.js';
import { pickHierarchyRoot } from './pickHierarchyRoot.js';
import { nestChildrenUnderRoot } from './nestChildrenUnderRoot.js';
import { measureLongestPath } from './measureLongestPath.js';
import { compileHierarchySummary } from './compileHierarchySummary.js';

export function assembleHierarchyPayload(rawData) {
  const { accepted, invalidEntries } = siftRelationshipStrings(rawData);
  const { uniqueEdges, duplicateEdges } = isolateRepeatedLinks(accepted);
  const { retainedEdges, childOwner } = resolveParentOwnership(uniqueEdges);
  const participants = gatherActiveParticipants(retainedEdges);
  const components = partitionByEncounterOrder(retainedEdges, participants);

  const hierarchies = [];

  for (const componentNodes of components) {
    const nodeSet = componentNodes;
    const root = pickHierarchyRoot(nodeSet, childOwner);
    const cyclic = componentHasDirectedLoop(nodeSet, retainedEdges);

    if (cyclic) {
      hierarchies.push({
        root,
        tree: {},
        has_cycle: true,
      });
      continue;
    }

    const tree = nestChildrenUnderRoot(root, retainedEdges, nodeSet);
    const depth = measureLongestPath(root, tree);

    hierarchies.push({
      root,
      tree,
      depth,
    });
  }

  const summary = compileHierarchySummary(hierarchies);

  return {
    user_id: config.userId,
    email_id: config.emailId,
    college_roll_number: config.collegeRollNumber,
    hierarchies,
    invalid_entries: invalidEntries,
    duplicate_edges: duplicateEdges,
    summary,
  };
}
