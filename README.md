# True Odds App v1

A betting odds and scenario analysis tool that allows users to define slates with markets, outcomes, and bets, then run exact scenario analysis over all outcome combinations.

## Features

- **Slate Management**: Define markets with outcomes and current book odds
- **Bet Support**: Create single bets and parlays with snapshotted odds
- **Scenario Analysis**: Exact enumeration of all outcome combinations
- **Rich Analytics**: 
  - Slate-level summary (EV, probability of profit/loss, distributions)
  - Scenario table with profit and probability per scenario
  - Bet-level diagnostics
- **Filtering & Sorting**: Query scenarios using expression-based filters
- **Client-side Computation**: Heavy analysis runs in a Web Worker
- **Smart Caching**: Analysis cached by slate content hash

## Architecture

### Data Model

**Slate** (stored in backend):
- Markets with outcomes and current book odds
- Bets with snapshotted odds (never change)
- No derived data stored

**Analysis** (computed client-side):
- All scenarios enumerated
- Summary statistics
- Bet diagnostics
- Results cached by slate hash

### Key Design Decisions

1. **Odds Snapshot**: Bet odds are snapshotted and never read from market outcomes
2. **Worker-based Analysis**: All computation runs client-side in a Web Worker
3. **Pure Functions**: Analysis engine is pure and deterministic
4. **Cache by Content**: Heavy analysis cached by hash of markets + bets
5. **View Separation**: Filters/sorts never trigger recomputation

## Getting Started

### Installation

```bash
npm install
```

### Running the App

Terminal 1 - Start the backend server:
```bash
npm run server
```

Terminal 2 - Start the frontend dev server:
```bash
npm run dev
```

Open http://localhost:5173 in your browser.

### Building for Production

```bash
npm run build
npm run preview
```

## Project Structure

```
├── src/
│   ├── types/           # TypeScript type definitions
│   │   ├── models.ts    # Core data models (Slate, Market, Bet, etc.)
│   │   ├── filters.ts   # Filter expression types
│   │   └── worker.ts    # Worker message protocol
│   ├── lib/             # Core analysis logic
│   │   ├── analysis.ts  # Main analysis engine
│   │   ├── utils.ts     # Utility functions
│   │   ├── filter.ts    # Filter evaluator
│   │   ├── sort.ts      # Sort strategy
│   │   └── pagination.ts# Pagination logic
│   ├── worker/          # Web Worker
│   │   └── analysis.worker.ts
│   ├── components/      # React components
│   │   ├── SlateEditor.tsx
│   │   └── AnalysisView.tsx
│   ├── hooks/           # React hooks
│   │   └── useAnalysisWorker.ts
│   ├── App.tsx          # Main app component
│   └── main.tsx         # Entry point
├── server/              # Backend API
│   └── index.ts         # Express server
└── test/                # Tests
    └── analysis.test.ts
```

## API

### Worker API

The worker exposes a single command:

**Request:**
```typescript
{
  type: 'ANALYZE_VIEW_SLATE',
  slate_hash: string,
  slate: Slate,
  view: {
    filter: FilterExpression | null,
    sort: SortConfig[],
    pagination: PaginationConfig
  }
}
```

**Response:**
```typescript
{
  type: 'ANALYZE_VIEW_RESULT',
  slate_hash: string,
  from_cache: boolean,
  analysis: {
    summary: Summary,
    bets: BetDiagnostics[],
    scenarios: {
      total_scenarios: number,
      returned_count: number,
      page: number,
      page_size: number,
      items: Scenario[]
    }
  }
}
```

### Backend API

- `GET /api/slates?user_id={id}` - List user's slates
- `GET /api/slates/:id` - Get specific slate
- `POST /api/slates` - Create new slate
- `PUT /api/slates/:id` - Update slate
- `DELETE /api/slates/:id` - Delete slate

## Filter Expressions

Filters use a tree structure:

```typescript
{
  op: 'AND' | 'OR' | 'NOT',
  conditions: [
    { field: 'net_profit', op: '>', value: 0 },
    { field: 'includes_bet', op: 'IN', value: 'b1' }
  ]
}
```

**Supported fields:**
- Numeric: `net_profit`, `gross_payout`, `probability`
- Semantic: `includes_outcome`, `includes_any_outcome`, `includes_bet`, `includes_any_bet`

**Operators:**
- Numeric: `=`, `!=`, `>`, `>=`, `<`, `<=`
- Semantic: `IN`, `NOT_IN`

## Testing

```bash
npm test
```

## Technical Notes

### Scenario Enumeration

Scenarios are generated using a cartesian product of all market outcomes. For N markets with M outcomes each, there are M^N total scenarios.

### Probability Calculation

Scenario probability = product of implied probabilities from outcome decimal odds.

Implied probability = 1 / decimal_odds

### Bet Evaluation

- **Single bet**: Wins if the outcome matches the scenario
- **Parlay**: Wins if ALL legs match the scenario

### Payout Calculation

- **Single**: stake × decimal_odds
- **Parlay**: stake × (odds₁ × odds₂ × ... × oddsₙ)

## Future Enhancements (Not in v1)

- ML-based probability models
- Correlated outcomes
- Server-side analysis
- Versioned slates
- Sharing/collaboration
- Advanced optimizations

## License

ISC
