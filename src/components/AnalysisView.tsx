/**
 * Analysis View Component
 * Displays summary, scenarios, and bet diagnostics
 */

import { Analysis } from '../types/models';
import { ViewConfig } from '../types/filters';

interface AnalysisViewProps {
  analysis: Analysis;
  view: ViewConfig;
  onViewChange: (view: ViewConfig) => void;
}

export default function AnalysisView({ analysis, view, onViewChange }: AnalysisViewProps) {
  const { summary, bets, scenarios } = analysis;

  const handleSortChange = (field: 'net_profit' | 'gross_payout' | 'probability') => {
    const currentSort = view.sort.find(s => s.field === field);
    const newDirection = currentSort?.direction === 'asc' ? 'desc' : 'asc';
    onViewChange({
      ...view,
      sort: [{ field, direction: newDirection }]
    });
  };

  const handlePageChange = (newPage: number) => {
    onViewChange({
      ...view,
      pagination: { ...view.pagination, page: newPage }
    });
  };

  const totalPages = Math.ceil(scenarios.total_scenarios / view.pagination.page_size);

  return (
    <div style={{ border: '1px solid #ccc', padding: '15px', borderRadius: '5px' }}>
      <h2>Analysis</h2>

      {/* Summary */}
      <div style={{ marginBottom: '20px', padding: '15px', backgroundColor: '#f9f9f9', borderRadius: '5px' }}>
        <h3>Summary</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div>
            <strong>Total Stake:</strong> ${summary.total_stake.toFixed(2)}
          </div>
          <div>
            <strong>Expected Value:</strong>{' '}
            <span style={{ color: summary.expected_value >= 0 ? 'green' : 'red' }}>
              ${summary.expected_value.toFixed(2)}
            </span>
          </div>
          <div>
            <strong>Probability of Profit:</strong> {(summary.probability_of_profit * 100).toFixed(2)}%
          </div>
          <div>
            <strong>Probability of Loss:</strong> {(summary.probability_of_loss * 100).toFixed(2)}%
          </div>
          <div>
            <strong>Best Case:</strong> <span style={{ color: 'green' }}>${summary.best_case_profit.toFixed(2)}</span>
          </div>
          <div>
            <strong>Worst Case:</strong> <span style={{ color: 'red' }}>${summary.worst_case_loss.toFixed(2)}</span>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <strong>Total Scenarios:</strong> {summary.total_scenarios}
          </div>
        </div>
      </div>

      {/* Bet Diagnostics */}
      <div style={{ marginBottom: '20px' }}>
        <h3>Bet Diagnostics</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: '#e0e0e0' }}>
              <th style={{ padding: '8px', textAlign: 'left' }}>Bet ID</th>
              <th style={{ padding: '8px', textAlign: 'right' }}>EV</th>
              <th style={{ padding: '8px', textAlign: 'right' }}>Win Prob</th>
              <th style={{ padding: '8px', textAlign: 'right' }}>Scenarios Won</th>
            </tr>
          </thead>
          <tbody>
            {bets.map(bet => (
              <tr key={bet.bet_id} style={{ borderBottom: '1px solid #e0e0e0' }}>
                <td style={{ padding: '8px' }}>{bet.bet_id}</td>
                <td style={{ padding: '8px', textAlign: 'right', color: bet.expected_value >= 0 ? 'green' : 'red' }}>
                  ${bet.expected_value.toFixed(2)}
                </td>
                <td style={{ padding: '8px', textAlign: 'right' }}>
                  {(bet.win_probability * 100).toFixed(2)}%
                </td>
                <td style={{ padding: '8px', textAlign: 'right' }}>
                  {bet.scenarios_won} / {bet.scenarios_won + bet.scenarios_lost}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Scenarios */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <h3>Scenarios (Page {scenarios.page} of {totalPages})</h3>
          <div>
            <button
              onClick={() => handlePageChange(Math.max(1, scenarios.page - 1))}
              disabled={scenarios.page === 1}
            >
              Previous
            </button>
            <button
              onClick={() => handlePageChange(Math.min(totalPages, scenarios.page + 1))}
              disabled={scenarios.page >= totalPages}
              style={{ marginLeft: '5px' }}
            >
              Next
            </button>
          </div>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9em' }}>
          <thead>
            <tr style={{ backgroundColor: '#e0e0e0' }}>
              <th style={{ padding: '8px', textAlign: 'left', cursor: 'pointer' }} onClick={() => handleSortChange('probability')}>
                Probability {view.sort[0]?.field === 'probability' ? (view.sort[0].direction === 'asc' ? '↑' : '↓') : ''}
              </th>
              <th style={{ padding: '8px', textAlign: 'right', cursor: 'pointer' }} onClick={() => handleSortChange('net_profit')}>
                Net Profit {view.sort[0]?.field === 'net_profit' ? (view.sort[0].direction === 'asc' ? '↑' : '↓') : ''}
              </th>
              <th style={{ padding: '8px', textAlign: 'right', cursor: 'pointer' }} onClick={() => handleSortChange('gross_payout')}>
                Gross Payout {view.sort[0]?.field === 'gross_payout' ? (view.sort[0].direction === 'asc' ? '↑' : '↓') : ''}
              </th>
              <th style={{ padding: '8px', textAlign: 'left' }}>Winning Bets</th>
            </tr>
          </thead>
          <tbody>
            {scenarios.items.map((scenario, idx) => (
              <tr key={idx} style={{ borderBottom: '1px solid #e0e0e0' }}>
                <td style={{ padding: '8px' }}>{(scenario.probability * 100).toFixed(4)}%</td>
                <td style={{ padding: '8px', textAlign: 'right', color: scenario.net_profit >= 0 ? 'green' : 'red' }}>
                  ${scenario.net_profit.toFixed(2)}
                </td>
                <td style={{ padding: '8px', textAlign: 'right' }}>${scenario.gross_payout.toFixed(2)}</td>
                <td style={{ padding: '8px' }}>
                  {scenario.winning_bet_ids.length > 0 ? scenario.winning_bet_ids.join(', ') : 'None'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
