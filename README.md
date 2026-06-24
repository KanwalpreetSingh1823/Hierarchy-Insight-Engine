# BFHL Hierarchy Explorer

A full-stack solution for the Chitkara Full Stack Engineering Challenge - Bajaj Finserv. The backend accepts relationship strings (`X->Y`), validates and deduplicates them, builds hierarchy trees or cycle reports per connected component, and returns a structured JSON response. The frontend provides a polished interface to submit edges and inspect results.

## Architecture

The project is split into two deployable apps:

| Layer | Stack | Responsibility |
|-------|-------|----------------|
| Backend | Express.js | REST API, validation, graph processing, response formatting |
| Frontend | React + Vite | Input UI, API calls, result visualization |

### Backend pipeline

```
raw data[]
  → siftRelationships (trim + validate)
  → isolateRepeatedLinks (dedupe)
  → resolveParentOwnership (first parent wins)
  → gatherActiveParticipants
  → partitionByEncounterOrder (components)
  → per component: cycle probe → tree materialization → depth
  → compileHierarchySummary
  → ordered JSON response
```

Each step lives in its own utility module so policies (parent ownership, participant scope) can be adjusted independently.

### Frontend flow

The textarea keeps user input intact. On submit, non-blank lines are sent as the `data` array. In development, Vite proxies `/bfhl` and `/health` to the backend. In production, the UI calls `VITE_API_BASE_URL`.

## Folder structure

```
.
├── backend/
│   ├── src/
│   │   ├── config/env.js
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── utils/          # validation, dedupe, trees, cycles, summary
│   │   ├── app.js
│   │   └── index.js
│   ├── tests/
│   ├── .env.example
│   ├── render.yaml
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── vercel.json
│   └── package.json
├── .gitignore
└── README.md
```

## Edge-case strategy

- **Validation**: trim first, then enforce exact `A->Z` single-letter nodes and reject self-loops.
- **Duplicates**: detected on normalized trimmed edges before parent-conflict resolution; each duplicate label reported once.
- **Parent conflicts**: first encountered parent claims the child; later edges to the same child are dropped before cycle checks.
- **Cycles**: checked per component on retained edges; cyclic groups return `has_cycle: true` with an empty `tree` and no `depth`.
- **Roots**: true roots for acyclic trees; lexicographically smallest node for pure cycles.
- **Ordering**: components discovered in edge-encounter order; child keys preserve first-seen insertion order.
- **Depth / summary**: longest root-to-leaf node count; `largest_tree_root` uses deepest tree with lexicographic tie-break.

## Prerequisites

- Node.js 18+
- npm 9+

## Local setup

### 1. Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your USER_ID, EMAIL_ID, COLLEGE_ROLL_NUMBER
npm install
npm run dev
```

Backend runs at `http://localhost:3001`.

### 2. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Frontend runs at `http://localhost:5173` and proxies API calls to the backend.

## Environment variables

### Backend (`backend/.env`)

| Variable | Description |
|----------|-------------|
| `PORT` | Server port (default `3001`) |
| `USER_ID` | Returned in API response |
| `EMAIL_ID` | Returned in API response |
| `COLLEGE_ROLL_NUMBER` | Returned in API response |
| `CORS_ORIGIN` | Allowed frontend origin(s), comma-separated |

### Frontend (`frontend/.env`)

| Variable | Description |
|----------|-------------|
| `VITE_API_BASE_URL` | Deployed backend base URL for production builds |

## API

### `GET /health`

Returns service health metadata.

### `POST /bfhl`

**Request**

```json
{
  "data": ["A->B", "A->C", "B->D"]
}
```

**Response key order**

1. `user_id`
2. `email_id`
3. `college_roll_number`
4. `hierarchies`
5. `invalid_entries`
6. `duplicate_edges`
7. `summary`

**Error shape**

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable message"
  }
}
```

## Testing

```bash
cd backend
npm test
```

Tests cover validation, deduplication, cycles, parent conflicts, depth, response ordering, HTTP errors, CORS, health checks, and performance on larger inputs.

## Deployment

### Backend on Render

1. Create a new **Web Service** from this repository.
2. Set root directory to `backend`.
3. Build command: `npm install`
4. Start command: `npm start`
5. Add environment variables from `backend/.env.example`.
6. Set `CORS_ORIGIN` to your Vercel frontend URL.
7. Deploy and note the public URL (e.g. `https://your-api.onrender.com`).

`render.yaml` is included for Blueprint-style setup.

### Frontend on Vercel

1. Import the repository into Vercel.
2. Set root directory to `frontend`.
3. Framework preset: **Vite**
4. Build command: `npm run build`
5. Output directory: `dist`
6. Add `VITE_API_BASE_URL` pointing to your Render backend URL.
7. Deploy.

`vercel.json` enables SPA routing.

### Post-deploy checklist

- [ ] `GET https://<backend>/health` returns `200`
- [ ] `POST https://<backend>/bfhl` returns the challenge schema
- [ ] Frontend loads and submits successfully
- [ ] CORS allows the Vercel domain

## Scripts

| Location | Command | Purpose |
|----------|---------|---------|
| backend | `npm start` | Production server |
| backend | `npm run dev` | Development with reload |
| backend | `npm test` | Jest test suite |
| frontend | `npm run dev` | Vite dev server |
| frontend | `npm run build` | Production build |

## License

Built for the Chitkara Full Stack Engineering Challenge.
