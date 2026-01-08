/**
 * Slate Editor Component
 * Allows editing of markets, outcomes, and bets
 */

import { Slate, Outcome, Bet } from '../types/models';

interface SlateEditorProps {
  slate: Slate;
  onUpdate: (slate: Slate) => void;
}

export default function SlateEditor({ slate, onUpdate }: SlateEditorProps) {
  const updateOutcome = (marketId: string, outcomeId: string, updates: Partial<Outcome>) => {
    const updatedMarkets = slate.markets.map(m =>
      m.id === marketId
        ? {
            ...m,
            outcomes: m.outcomes.map(o =>
              o.id === outcomeId ? { ...o, ...updates } : o
            )
          }
        : m
    );
    onUpdate({ ...slate, markets: updatedMarkets });
  };

  const updateBet = (betId: string, updates: Partial<Bet>) => {
    const updatedBets = slate.bets.map(b =>
      b.id === betId ? { ...b, ...updates } : b
    );
    onUpdate({ ...slate, bets: updatedBets });
  };

  return (
    <div style={{ border: '1px solid #ccc', padding: '15px', borderRadius: '5px' }}>
      <h2>Slate Editor</h2>
      
      <div style={{ marginBottom: '20px' }}>
        <h3>Markets</h3>
        {slate.markets.map(market => (
          <div key={market.id} style={{ marginBottom: '15px', padding: '10px', backgroundColor: '#f5f5f5', borderRadius: '3px' }}>
            <strong>{market.label}</strong>
            <div style={{ marginTop: '10px' }}>
              {market.outcomes.map(outcome => (
                <div key={outcome.id} style={{ marginBottom: '5px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ minWidth: '100px' }}>{outcome.label}</span>
                  <input
                    type="number"
                    step="0.01"
                    value={outcome.book_decimal_odds}
                    onChange={(e) => updateOutcome(market.id, outcome.id, {
                      book_decimal_odds: parseFloat(e.target.value) || 1.01
                    })}
                    style={{ width: '80px' }}
                  />
                  <span>decimal odds</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div>
        <h3>Bets</h3>
        {slate.bets.map(bet => (
          <div key={bet.id} style={{ marginBottom: '15px', padding: '10px', backgroundColor: '#f0f8ff', borderRadius: '3px' }}>
            <div style={{ marginBottom: '5px' }}>
              <strong>{bet.type === 'single' ? 'Single Bet' : 'Parlay'}</strong>
            </div>
            <div style={{ marginBottom: '5px' }}>
              <label>
                Stake: $
                <input
                  type="number"
                  value={bet.stake}
                  onChange={(e) => updateBet(bet.id, { stake: parseFloat(e.target.value) || 0 })}
                  style={{ width: '80px', marginLeft: '5px' }}
                />
              </label>
            </div>
            <div style={{ fontSize: '0.9em', color: '#666' }}>
              Legs:
              {bet.legs.map((leg, idx) => {
                const market = slate.markets.find(m =>
                  m.outcomes.some(o => o.id === leg.outcome_id)
                );
                const outcome = market?.outcomes.find(o => o.id === leg.outcome_id);
                return (
                  <div key={idx} style={{ marginLeft: '10px' }}>
                    • {outcome?.label || 'Unknown'} @ {leg.decimal_odds.toFixed(2)}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
