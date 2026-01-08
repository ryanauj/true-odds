/**
 * Tests for core analysis functions
 */

import { describe, it, expect } from 'vitest';
import { Slate } from '../src/types/models';
import { analyzeSlate, computeSummary, computeBetDiagnostics } from '../src/lib/analysis';
import { generateSlateHash } from '../src/lib/utils';

describe('True Odds Analysis', () => {
  const testSlate: Slate = {
    id: 'test-1',
    user_id: 'user-1',
    name: 'Test Slate',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    markets: [
      {
        id: 'm1',
        label: 'Market 1',
        outcomes: [
          { id: 'o1', label: 'Outcome 1', book_decimal_odds: 2.0 },
          { id: 'o2', label: 'Outcome 2', book_decimal_odds: 2.0 }
        ]
      }
    ],
    bets: [
      {
        id: 'b1',
        type: 'single',
        stake: 100,
        legs: [{ outcome_id: 'o1', decimal_odds: 2.0 }]
      }
    ]
  };

  it('should generate slate hash', () => {
    const hash = generateSlateHash(testSlate);
    expect(hash).toBeDefined();
    expect(typeof hash).toBe('string');
    
    // Same slate should generate same hash
    const hash2 = generateSlateHash(testSlate);
    expect(hash).toBe(hash2);
  });

  it('should analyze slate and generate scenarios', () => {
    const scenarios = analyzeSlate(testSlate);
    
    // Should have 2 scenarios (2 outcomes in 1 market)
    expect(scenarios).toHaveLength(2);
    
    // Each scenario should have required fields
    scenarios.forEach(scenario => {
      expect(scenario).toHaveProperty('market_outcomes');
      expect(scenario).toHaveProperty('winning_bet_ids');
      expect(scenario).toHaveProperty('losing_bet_ids');
      expect(scenario).toHaveProperty('gross_payout');
      expect(scenario).toHaveProperty('net_profit');
      expect(scenario).toHaveProperty('probability');
    });
  });

  it('should compute correct probabilities', () => {
    const scenarios = analyzeSlate(testSlate);
    
    // Each outcome has 2.0 decimal odds = 50% probability
    scenarios.forEach(scenario => {
      expect(scenario.probability).toBeCloseTo(0.5, 5);
    });
  });

  it('should evaluate bets correctly', () => {
    const scenarios = analyzeSlate(testSlate);
    
    // One scenario should have bet winning, one losing
    const winningScenarios = scenarios.filter(s => s.winning_bet_ids.includes('b1'));
    const losingScenarios = scenarios.filter(s => s.losing_bet_ids.includes('b1'));
    
    expect(winningScenarios).toHaveLength(1);
    expect(losingScenarios).toHaveLength(1);
    
    // Winning scenario should have correct payout
    const winScenario = winningScenarios[0];
    expect(winScenario.gross_payout).toBe(200); // 100 * 2.0
    expect(winScenario.net_profit).toBe(100); // 200 - 100
    
    // Losing scenario
    const loseScenario = losingScenarios[0];
    expect(loseScenario.gross_payout).toBe(0);
    expect(loseScenario.net_profit).toBe(-100);
  });

  it('should compute summary correctly', () => {
    const scenarios = analyzeSlate(testSlate);
    const summary = computeSummary(scenarios, testSlate);
    
    expect(summary.total_stake).toBe(100);
    expect(summary.total_scenarios).toBe(2);
    expect(summary.expected_value).toBeCloseTo(0, 5); // Fair odds = 0 EV
    expect(summary.probability_of_profit).toBeCloseTo(0.5, 5);
    expect(summary.probability_of_loss).toBeCloseTo(0.5, 5);
    expect(summary.best_case_profit).toBe(100);
    expect(summary.worst_case_loss).toBe(-100);
  });

  it('should compute bet diagnostics correctly', () => {
    const scenarios = analyzeSlate(testSlate);
    const diagnostics = computeBetDiagnostics(scenarios, testSlate);
    
    expect(diagnostics).toHaveLength(1);
    
    const betDiag = diagnostics[0];
    expect(betDiag.bet_id).toBe('b1');
    expect(betDiag.win_probability).toBeCloseTo(0.5, 5);
    expect(betDiag.scenarios_won).toBe(1);
    expect(betDiag.scenarios_lost).toBe(1);
    expect(betDiag.expected_value).toBeCloseTo(0, 5);
    expect(betDiag.average_payout_when_won).toBe(200);
  });

  it('should handle parlay bets', () => {
    const parlaySlate: Slate = {
      ...testSlate,
      markets: [
        {
          id: 'm1',
          label: 'Market 1',
          outcomes: [
            { id: 'o1', label: 'Outcome 1', book_decimal_odds: 2.0 },
            { id: 'o2', label: 'Outcome 2', book_decimal_odds: 2.0 }
          ]
        },
        {
          id: 'm2',
          label: 'Market 2',
          outcomes: [
            { id: 'o3', label: 'Outcome 3', book_decimal_odds: 2.0 },
            { id: 'o4', label: 'Outcome 4', book_decimal_odds: 2.0 }
          ]
        }
      ],
      bets: [
        {
          id: 'b1',
          type: 'parlay',
          stake: 100,
          legs: [
            { outcome_id: 'o1', decimal_odds: 2.0 },
            { outcome_id: 'o3', decimal_odds: 2.0 }
          ]
        }
      ]
    };

    const scenarios = analyzeSlate(parlaySlate);
    
    // Should have 4 scenarios (2x2)
    expect(scenarios).toHaveLength(4);
    
    // Only one scenario should win (o1 and o3)
    const winningScenarios = scenarios.filter(s => s.winning_bet_ids.includes('b1'));
    expect(winningScenarios).toHaveLength(1);
    
    const winScenario = winningScenarios[0];
    expect(winScenario.gross_payout).toBe(400); // 100 * 2.0 * 2.0
    expect(winScenario.net_profit).toBe(300);
    expect(winScenario.probability).toBeCloseTo(0.25, 5); // 0.5 * 0.5
  });
});
