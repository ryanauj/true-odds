/**
 * Core data models for True Odds App v1
 * These are the canonical source of truth stored in the backend
 */

export interface Outcome {
  id: string;
  label: string;
  book_decimal_odds: number; // Canonical odds representation
  book_original_odds?: string; // Optional display string (e.g., "+150", "3/2")
}

export interface Market {
  id: string;
  label: string;
  outcomes: Outcome[];
}

export interface BetLeg {
  outcome_id: string;
  decimal_odds: number; // SNAPSHOTTED - never changes
  original_odds?: string; // Optional display string
}

export type BetType = 'single' | 'parlay';

export interface Bet {
  id: string;
  type: BetType;
  stake: number;
  legs: BetLeg[];
  copied_from_bet_id?: string; // Prototype pattern support
}

export interface Slate {
  id: string;
  user_id: string;
  name: string;
  created_at: string;
  updated_at: string;
  markets: Market[];
  bets: Bet[];
  // No derived data stored here
}

/**
 * Analysis results - computed client-side, never stored
 */

export interface Scenario {
  market_outcomes: Record<string, string>; // market_id -> outcome_id
  winning_bet_ids: string[];
  losing_bet_ids: string[];
  gross_payout: number;
  net_profit: number;
  probability: number;
}

export interface BetDiagnostics {
  bet_id: string;
  expected_value: number;
  win_probability: number;
  scenarios_won: number;
  scenarios_lost: number;
  average_payout_when_won: number;
}

export interface Summary {
  total_stake: number;
  expected_value: number;
  probability_of_profit: number;
  probability_of_loss: number;
  best_case_profit: number;
  worst_case_loss: number;
  total_scenarios: number;
}

export interface Analysis {
  summary: Summary;
  bets: BetDiagnostics[];
  scenarios: {
    total_scenarios: number;
    returned_count: number;
    page: number;
    page_size: number;
    items: Scenario[];
  };
}
