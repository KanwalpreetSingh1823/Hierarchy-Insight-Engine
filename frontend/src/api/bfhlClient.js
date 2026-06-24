const EXAMPLE_LINES = [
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
].join('\n');

export function linesToPayload(text) {
  const data = text
    .split('\n')
    .filter((line) => line.trim().length > 0);

  return { data };
}

export function getExampleText() {
  return EXAMPLE_LINES;
}

export async function submitHierarchyRequest(data) {
  const baseUrl = import.meta.env.VITE_API_BASE_URL;
  const endpoint = import.meta.env.DEV ? '/bfhl' : `${baseUrl}/bfhl`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ data }),
  });

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    const message = body?.error?.message || `Request failed with status ${response.status}`;
    const code = body?.error?.code || 'REQUEST_FAILED';
    throw new Error(`${code}: ${message}`);
  }

  return body;
}
