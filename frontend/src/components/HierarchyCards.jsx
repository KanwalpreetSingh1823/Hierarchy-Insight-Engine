function TreePreview({ node, subtree }) {
  const children = Object.keys(subtree);

  if (children.length === 0) {
    return <span className="tree-leaf">{node}</span>;
  }

  return (
    <details className="tree-node" open>
      <summary>{node}</summary>
      <ul>
        {children.map((child) => (
          <li key={child}>
            <TreePreview node={child} subtree={subtree[child]} />
          </li>
        ))}
      </ul>
    </details>
  );
}

export default function HierarchyCards({ hierarchies }) {
  if (!hierarchies?.length) return null;

  return (
    <section className="panel">
      <div className="panel__header">
        <h2>Hierarchies</h2>
        <p>{hierarchies.length} component{hierarchies.length === 1 ? '' : 's'} discovered.</p>
      </div>

      <div className="hierarchy-grid">
        {hierarchies.map((item, index) => (
          <article key={`${item.root}-${index}`} className="hierarchy-card">
            <header className="hierarchy-card__header">
              <h3>Root: {item.root}</h3>
              {item.has_cycle ? (
                <span className="badge badge--warn">Cycle detected</span>
              ) : (
                <span className="badge">Depth {item.depth}</span>
              )}
            </header>

            {item.has_cycle ? (
              <p className="muted">This component contains a directed cycle. Tree is empty.</p>
            ) : (
              <div className="hierarchy-card__tree">
                <TreePreview node={item.root} subtree={item.tree[item.root] || {}} />
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
