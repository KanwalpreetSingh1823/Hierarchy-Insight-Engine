import { assembleHierarchyPayload } from '../src/utils/assembleHierarchyPayload.js';

describe('assembleHierarchyPayload', () => {
  test('empty input returns empty collections and null largest root', () => {
    const result = assembleHierarchyPayload([]);

    expect(result.hierarchies).toEqual([]);
    expect(result.invalid_entries).toEqual([]);
    expect(result.duplicate_edges).toEqual([]);
    expect(result.summary).toEqual({
      total_trees: 0,
      total_cycles: 0,
      largest_tree_root: null,
    });
  });

  test('single valid edge builds a depth-2 tree', () => {
    const result = assembleHierarchyPayload(['A->B']);

    expect(result.hierarchies).toEqual([
      {
        root: 'A',
        tree: { A: { B: {} } },
        depth: 2,
      },
    ]);
    expect(result.summary.total_trees).toBe(1);
    expect(result.summary.largest_tree_root).toBe('A');
  });

  test('single invalid edge is reported', () => {
    const result = assembleHierarchyPayload(['hello']);

    expect(result.hierarchies).toEqual([]);
    expect(result.invalid_entries).toEqual(['hello']);
  });

  test('all invalid input yields no hierarchies', () => {
    const result = assembleHierarchyPayload(['1->2', 'A-B', 'A->A']);

    expect(result.hierarchies).toEqual([]);
    expect(result.invalid_entries).toEqual(['1->2', 'A-B', 'A->A']);
    expect(result.summary.total_trees).toBe(0);
  });

  test('repeated duplicates are reported once', () => {
    const result = assembleHierarchyPayload(['A->B', 'A->B', 'A->B']);

    expect(result.duplicate_edges).toEqual(['A->B']);
    expect(result.hierarchies[0].tree).toEqual({ A: { B: {} } });
  });

  test('all cyclic input marks each component as cyclic', () => {
    const result = assembleHierarchyPayload(['A->B', 'B->C', 'C->A']);

    expect(result.hierarchies).toEqual([
      { root: 'A', tree: {}, has_cycle: true },
    ]);
    expect(result.summary.total_cycles).toBe(1);
    expect(result.summary.total_trees).toBe(0);
    expect(result.summary.largest_tree_root).toBeNull();
  });

  test('disconnected components preserve discovery order', () => {
    const result = assembleHierarchyPayload(['A->B', 'X->Y']);

    expect(result.hierarchies.map((h) => h.root)).toEqual(['A', 'X']);
  });

  test('mixed cyclic and acyclic components', () => {
    const result = assembleHierarchyPayload(['A->B', 'B->C', 'C->A', 'X->Y']);

    expect(result.hierarchies[0]).toMatchObject({ root: 'A', has_cycle: true });
    expect(result.hierarchies[1]).toMatchObject({ root: 'X', depth: 2 });
    expect(result.summary).toEqual({
      total_trees: 1,
      total_cycles: 1,
      largest_tree_root: 'X',
    });
  });

  test('independent trees choose deepest lexicographic root in summary', () => {
    const result = assembleHierarchyPayload(['B->C', 'A->B', 'D->E', 'E->F', 'F->G']);

    const treeRoots = result.hierarchies
      .filter((h) => !h.has_cycle)
      .map((h) => h.root);

    expect(treeRoots).toEqual(['A', 'D']);
    expect(result.summary.largest_tree_root).toBe('D');
  });

  test('whitespace-padded entries are trimmed before validation', () => {
    const result = assembleHierarchyPayload([' A->B ', '  C->D']);

    expect(result.invalid_entries).toEqual([]);
    expect(result.hierarchies).toHaveLength(2);
  });

  test('duplicate and cycle combination keeps first edge only', () => {
    const result = assembleHierarchyPayload(['A->B', 'B->C', 'C->A', 'A->B']);

    expect(result.duplicate_edges).toEqual(['A->B']);
    expect(result.hierarchies[0].has_cycle).toBe(true);
  });

  test('duplicate and parent-conflict combination keeps earliest parent', () => {
    const result = assembleHierarchyPayload(['A->B', 'C->B', 'A->B', 'B->D']);

    expect(result.duplicate_edges).toEqual(['A->B']);
    expect(result.hierarchies[0]).toEqual({
      root: 'A',
      tree: { A: { B: { D: {} } } },
      depth: 3,
    });
  });

  test('parent conflicts are filtered before cycle detection', () => {
    const result = assembleHierarchyPayload(['A->B', 'C->B', 'B->A']);

    expect(result.hierarchies[0].has_cycle).toBe(true);
  });

  test('cycle with outgoing branch still marks component cyclic', () => {
    const result = assembleHierarchyPayload(['A->B', 'B->A', 'B->C']);

    expect(result.hierarchies[0]).toEqual({
      root: 'A',
      tree: {},
      has_cycle: true,
    });
  });

  test('one request mixing all classifications', () => {
    const result = assembleHierarchyPayload([
      'A->B',
      'A->C',
      'B->D',
      'C->E',
      'C->F',
      'X->Y',
      'X->Y',
      'bad-line',
      'P->Q',
      'Q->R',
      'R->P',
    ]);

    expect(result.invalid_entries).toEqual(['bad-line']);
    expect(result.duplicate_edges).toEqual(['X->Y']);
    expect(result.hierarchies).toHaveLength(3);
    expect(result.hierarchies[0].depth).toBe(3);
    expect(result.hierarchies[1].depth).toBe(2);
    expect(result.hierarchies[2].has_cycle).toBe(true);
  });

  test('depth calculation on a deeper branch', () => {
    const result = assembleHierarchyPayload(['A->B', 'B->C', 'C->D']);

    expect(result.hierarchies[0].depth).toBe(4);
  });

  test('response keys appear in required order', () => {
    const result = assembleHierarchyPayload(['A->B']);
    const keys = Object.keys(result);

    expect(keys).toEqual([
      'user_id',
      'email_id',
      'college_roll_number',
      'hierarchies',
      'invalid_entries',
      'duplicate_edges',
      'summary',
    ]);
  });

  test('non-cyclic hierarchy omits has_cycle and cyclic omits depth', () => {
    const acyclic = assembleHierarchyPayload(['A->B']).hierarchies[0];
    const cyclic = assembleHierarchyPayload(['A->B', 'B->A']).hierarchies[0];

    expect(acyclic.has_cycle).toBeUndefined();
    expect(acyclic.depth).toBe(2);
    expect(cyclic.has_cycle).toBe(true);
    expect(cyclic.depth).toBeUndefined();
  });

  test('summary tie-breaks lexicographically when depths match', () => {
    const result = assembleHierarchyPayload(['C->D', 'A->B']);

    expect(result.hierarchies.map((h) => h.depth)).toEqual([2, 2]);
    expect(result.summary.largest_tree_root).toBe('A');
  });

  test('large input completes within challenge limit', () => {
    const data = [];
    for (let i = 0; i < 500; i += 1) {
      const parent = String.fromCharCode(65 + (i % 26));
      const child = String.fromCharCode(66 + (i % 25));
      data.push(`${parent}->${child}`);
    }

    const started = Date.now();
    const result = assembleHierarchyPayload(data);
    const elapsed = Date.now() - started;

    expect(result.hierarchies.length).toBeGreaterThan(0);
    expect(elapsed).toBeLessThan(2000);
  });
});
