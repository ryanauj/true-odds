/**
 * Core analysis engine for True Odds App
 * Pure function that computes all scenarios and derives analysis
 * This function is expensive and should be cached
 */

import { Slate, Scenario, Summary, BetDiagnostics } from '../types/models';
import {
  generateScenarios,
  doesBetWin,
  calculateBetPayout,
  decimalOddsToProb
} from './utils';

/**
 * Main analysis function
 * Enumerates all scenarios, evaluates bets, computes probabilities
 * Returns complete scenario list with summary and diagnostics
 */
export function analyzeSlate(slate: Slate): Scenario[] {
  const scenarios: Scenario[] = [];
  
  // Generate all outcome combinations
  for (const marketOutcomes of generateScenarios(slate.markets)) {
    // Calculate scenario probability (product of implied probabilities)
    let probability = 1;
    for (const marketId in marketOutcomes) {
      const outcomeId = marketOutcomes[marketId];
      const market = slate.markets.find(m => m.id === marketId);
      if (market) {
        const outcome = market.outcomes.find(o => o.id === outcomeId);
        if (outcome) {
          probability *= decimalOddsToProb(outcome.book_decimal_odds);
        }
      }
    }
    
    // Evaluate each bet for this scenario
    const winningBetIds: string[] = [];
    const losingBetIds: string[] = [];
    let grossPayout = 0;
    let totalStake = 0;
    
    for (const bet of slate.bets) {
      totalStake += bet.stake;
      if (doesBetWin(bet, marketOutcomes, slate)) {
        winningBetIds.push(bet.id);
        grossPayout += calculateBetPayout(bet);
      } else {
        losingBetIds.push(bet.id);
      }
    }
    
    const netProfit = grossPayout - totalStake;
    
    scenarios.push({
      market_outcomes: marketOutcomes,
      winning_bet_ids: winningBetIds,
      losing_bet_ids: losingBetIds,
      gross_payout: grossPayout,
      net_profit: netProfit,
      probability
    });
  }
  
  return scenarios;
}

/**
 * Compute summary statistics from scenarios
 */
export function computeSummary(scenarios: Scenario[], slate: Slate): Summary {
  const totalStake = slate.bets.reduce((sum, bet) => sum + bet.stake, 0);
  
  let expectedValue = 0;
  let probabilityOfProfit = 0;
  let probabilityOfLoss = 0;
  let bestCaseProfit = -Infinity;
  let worstCaseLoss = Infinity;
  
  for (const scenario of scenarios) {
    // Expected value
    expectedValue += scenario.net_profit * scenario.probability;
    
    // Probability of profit/loss
    if (scenario.net_profit > 0) {
      probabilityOfProfit += scenario.probability;
    } else if (scenario.net_profit < 0) {
      probabilityOfLoss += scenario.probability;
    }
    
    // Best/worst case
    if (scenario.net_profit > bestCaseProfit) {
      bestCaseProfit = scenario.net_profit;
    }
    if (scenario.net_profit < worstCaseLoss) {
      worstCaseLoss = scenario.net_profit;
    }
  }
  
  return {
    total_stake: totalStake,
    expected_value: expectedValue,
    probability_of_profit: probabilityOfProfit,
    probability_of_loss: probabilityOfLoss,
    best_case_profit: bestCaseProfit,
    worst_case_loss: worstCaseLoss,
    total_scenarios: scenarios.length
  };
}

/**
 * Compute per-bet diagnostics from scenarios
 */
export function computeBetDiagnostics(scenarios: Scenario[], slate: Slate): BetDiagnostics[] {
  return slate.bets.map(bet => {
    let expectedValue = 0;
    let winProbability = 0;
    let scenariosWon = 0;
    let scenariosLost = 0;
    let totalPayoutWhenWon = 0;
    
    for (const scenario of scenarios) {
      if (scenario.winning_bet_ids.includes(bet.id)) {
        scenariosWon++;
        winProbability += scenario.probability;
        const payout = calculateBetPayout(bet);
        totalPayoutWhenWon += payout;
        expectedValue += (payout - bet.stake) * scenario.probability;
      } else {
        scenariosLost++;
        expectedValue += (-bet.stake) * scenario.probability;
      }
    }
    
    const averagePayoutWhenWon = scenariosWon > 0 ? totalPayoutWhenWon / scenariosWon : 0;
    
    return {
      bet_id: bet.id,
      expected_value: expectedValue,
      win_probability: winProbability,
      scenarios_won: scenariosWon,
      scenarios_lost: scenariosLost,
      average_payout_when_won: averagePayoutWhenWon
    };
  });
}
