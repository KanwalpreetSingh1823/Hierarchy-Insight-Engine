import { getExampleText } from '../api/bfhlClient.js';

export default function InputPanel({
  text,
  onChange,
  onSubmit,
  onClear,
  onExample,
  loading,
}) {
  return (
    <section className="panel input-panel">
      <div className="panel__header">
        <h2>Relationship Input</h2>
        <p>Enter one edge per line using the format <code>X-&gt;Y</code>.</p>
      </div>

      <textarea
        className="input-panel__textarea"
        value={text}
        onChange={(e) => onChange(e.target.value)}
        placeholder={'A->B\nA->C\nB->D'}
        rows={12}
        spellCheck={false}
      />

      <div className="input-panel__actions">
        <button type="button" className="btn" onClick={() => onExample(getExampleText())}>
          Example
        </button>
        <button type="button" className="btn btn--secondary" onClick={onClear}>
          Clear
        </button>
        <button type="button" className="btn btn--primary" onClick={onSubmit} disabled={loading}>
          {loading ? 'Processing…' : 'Submit'}
        </button>
      </div>
    </section>
  );
}
