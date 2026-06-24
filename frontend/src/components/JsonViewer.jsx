export default function JsonViewer({ data, onCopy, copied }) {
  if (!data) return null;

  const formatted = JSON.stringify(data, null, 2);

  return (
    <section className="panel">
      <div className="panel__header panel__header--row">
        <div>
          <h2>Raw Response</h2>
          <p>Exact JSON returned by the API.</p>
        </div>
        <button type="button" className="btn btn--secondary" onClick={() => onCopy(formatted)}>
          {copied ? 'Copied!' : 'Copy Response'}
        </button>
      </div>
      <pre className="json-viewer">{formatted}</pre>
    </section>
  );
}
