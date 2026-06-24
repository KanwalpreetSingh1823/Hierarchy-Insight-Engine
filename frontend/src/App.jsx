import { useState } from 'react';
import InputPanel from './components/InputPanel.jsx';
import SummaryCards from './components/SummaryCards.jsx';
import HierarchyCards from './components/HierarchyCards.jsx';
import TagList from './components/TagList.jsx';
import JsonViewer from './components/JsonViewer.jsx';
import ErrorBanner from './components/ErrorBanner.jsx';
import { linesToPayload, submitHierarchyRequest } from './api/bfhlClient.js';

export default function App() {
  const [text, setText] = useState('');
  const [response, setResponse] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async () => {
    setError('');
    setCopied(false);

    let payload;
    try {
      payload = linesToPayload(text);
    } catch {
      setError('Unable to prepare input lines for submission.');
      return;
    }

    if (payload.data.length === 0) {
      setError('Add at least one non-blank relationship line before submitting.');
      return;
    }

    setLoading(true);

    try {
      const result = await submitHierarchyRequest(payload.data);
      setResponse(result);
    } catch (err) {
      setResponse(null);
      setError(err.message || 'Network request failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (formatted) => {
    try {
      await navigator.clipboard.writeText(formatted);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Clipboard copy failed in this browser.');
    }
  };

  return (
    <div className="app-shell">
      <header className="hero">
        <p className="hero__eyebrow">Chitkara BFHL Challenge</p>
        <h1>Hierarchy Explorer</h1>
        <p className="hero__lead">
          Paste relationship edges, submit them to the API, and inspect trees, cycles,
          invalid entries, and duplicates in a structured view.
        </p>
      </header>

      <main className="layout">
        <div className="layout__primary">
          <InputPanel
            text={text}
            onChange={setText}
            onSubmit={handleSubmit}
            onClear={() => {
              setText('');
              setResponse(null);
              setError('');
            }}
            onExample={setText}
            loading={loading}
          />
        </div>

        <div className="layout__secondary">
          <ErrorBanner message={error} onDismiss={() => setError('')} />

          {loading && (
            <div className="loading-card" aria-live="polite">
              <span className="spinner" />
              <p>Analyzing hierarchies…</p>
            </div>
          )}

          {!loading && response && (
            <>
              <SummaryCards summary={response.summary} />
              <HierarchyCards hierarchies={response.hierarchies} />
              <TagList
                title="Invalid Entries"
                items={response.invalid_entries}
                emptyLabel="No invalid entries."
                variant="invalid"
              />
              <TagList
                title="Duplicate Edges"
                items={response.duplicate_edges}
                emptyLabel="No duplicate edges."
                variant="duplicate"
              />
              <JsonViewer data={response} onCopy={handleCopy} copied={copied} />
            </>
          )}
        </div>
      </main>
    </div>
  );
}
