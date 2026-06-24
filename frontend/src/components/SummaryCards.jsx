export default function SummaryCards({ summary }) {
  if (!summary) return null;

  const cards = [
    { label: 'Total Trees', value: summary.total_trees },
    { label: 'Total Cycles', value: summary.total_cycles },
    {
      label: 'Largest Tree Root',
      value: summary.largest_tree_root ?? '—',
    },
  ];

  return (
    <section className="panel">
      <div className="panel__header">
        <h2>Summary</h2>
      </div>
      <div className="summary-grid">
        {cards.map((card) => (
          <article key={card.label} className="summary-card">
            <span className="summary-card__label">{card.label}</span>
            <span className="summary-card__value">{card.value}</span>
          </article>
        ))}
      </div>
    </section>
  );
}
