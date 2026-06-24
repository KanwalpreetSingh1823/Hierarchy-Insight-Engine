export default function TagList({ title, items, emptyLabel, variant }) {
  return (
    <section className="panel">
      <div className="panel__header">
        <h2>{title}</h2>
      </div>

      {!items?.length ? (
        <p className="muted">{emptyLabel}</p>
      ) : (
        <ul className={`tag-list tag-list--${variant}`}>
          {items.map((item) => (
            <li key={item} className="tag">
              {item}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
