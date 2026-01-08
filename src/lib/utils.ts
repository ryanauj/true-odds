/**
 * Utility functions for the True Odds analysis engine
 */

import { Slate, Market, Bet } from '../types/models';

/**
 * Generate a hash for a slate based on its markets and bets
 * Used for caching heavy analysis results
 */
export function generateSlateHash(slate: Slate): string {
  const data = JSON.stringify({
    markets: slate.markets,
    bets: slate.bets
  });
  
  // Simple hash function - for production, use crypto.subtle.digest
  let hash = 0;
  for (let i = 0; i < data.length; i++) {
    const char = data.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return hash.toString(36);
}

/**
 * Convert decimal odds to implied probability
 * probability = 1 / decimal_odds
 */
export function decimalOddsToProb(decimalOdds: number): number {
  return 1 / decimalOdds;
}

/**
 * Calculate payout for a winning bet (gross payout, not net profit)
 * payout = stake * decimal_odds
 */
export function calculatePayout(stake: number, decimalOdds: number): number {
  return stake * decimalOdds;
}

/**
 * Get all outcome IDs for a given market
 */
export function getMarketOutcomeIds(market: Market): string[] {
  return market.outcomes.map(o => o.id);
}

/**
 * Get the decimal odds for a specific outcome in a market
 */
export function getOutcomeOdds(market: Market, outcomeId: string): number | null {
  const outcome = market.outcomes.find(o => o.id === outcomeId);
  return outcome ? outcome.book_decimal_odds : null;
}

/**
 * Generate all combinations of outcomes across markets
 * Returns an array of outcome combinations, where each combination
 * is a map from market_id to outcome_id
 */
export function* generateScenarios(markets: Market[]): Generator<Record<string, string>> {
  if (markets.length === 0) {
    yield {};
    return;
  }

  const [firstMarket, ...restMarkets] = markets;
  
  for (const outcome of firstMarket.outcomes) {
    if (restMarkets.length === 0) {
      yield { [firstMarket.id]: outcome.id };
    } else {
      for (const restScenario of generateScenarios(restMarkets)) {
        yield {
          [firstMarket.id]: outcome.id,
          ...restScenario
        };
      }
    }
  }
}

/**
 * Check if a bet wins given the scenario outcomes
 */
export function doesBetWin(bet: Bet, scenarioOutcomes: Record<string, string>, slate: Slate): boolean {
  // For each leg, check if the outcome matches the scenario
  for (const leg of bet.legs) {
    // Find which market this outcome belongs to
    const market = slate.markets.find(m => 
      m.outcomes.some(o => o.id === leg.outcome_id)
    );
    
    if (!market) {
      // Outcome not found in any market - bet cannot win
      return false;
    }
    
    // Check if the scenario has this outcome for this market
    if (scenarioOutcomes[market.id] !== leg.outcome_id) {
      return false;
    }
  }
  
  return true;
}

/**
 * Calculate gross payout for a winning bet
 * For parlay: stake * (odds1 * odds2 * ... * oddsN)
 * For single: stake * odds
 */
export function calculateBetPayout(bet: Bet): number {
  if (bet.legs.length === 0) {
    return 0;
  }
  
  // Multiply all leg odds together
  const totalOdds = bet.legs.reduce((acc, leg) => acc * leg.decimal_odds, 1);
  return bet.stake * totalOdds;
}
