/**
 * Simple backend server for True Odds App
 * Stores and serves slates only - no analysis logic
 */

import express from 'express';
import cors from 'cors';
import { Slate } from '../src/types/models';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// In-memory storage (for v1 - replace with database later)
const slates = new Map<string, Slate>();

// Initialize with a sample slate
const sampleSlate: Slate = {
  id: 'sample-1',
  user_id: 'user-1',
  name: 'Sample Slate',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  markets: [
    {
      id: 'm1',
      label: 'Game 1 Winner',
      outcomes: [
        { id: 'o1', label: 'Team A', book_decimal_odds: 2.0, book_original_odds: '+100' },
        { id: 'o2', label: 'Team B', book_decimal_odds: 2.0, book_original_odds: '+100' }
      ]
    },
    {
      id: 'm2',
      label: 'Game 2 Winner',
      outcomes: [
        { id: 'o3', label: 'Team C', book_decimal_odds: 1.5, book_original_odds: '-200' },
        { id: 'o4', label: 'Team D', book_decimal_odds: 3.0, book_original_odds: '+200' }
      ]
    }
  ],
  bets: [
    {
      id: 'b1',
      type: 'single',
      stake: 100,
      legs: [{ outcome_id: 'o1', decimal_odds: 2.0, original_odds: '+100' }]
    },
    {
      id: 'b2',
      type: 'parlay',
      stake: 50,
      legs: [
        { outcome_id: 'o1', decimal_odds: 2.0, original_odds: '+100' },
        { outcome_id: 'o3', decimal_odds: 1.5, original_odds: '-200' }
      ]
    }
  ]
};

slates.set(sampleSlate.id, sampleSlate);

// Routes

/**
 * GET /api/slates
 * List all slates for a user
 */
app.get('/api/slates', (req, res) => {
  const userId = req.query.user_id as string || 'user-1';
  const userSlates = Array.from(slates.values())
    .filter(slate => slate.user_id === userId);
  res.json(userSlates);
});

/**
 * GET /api/slates/:id
 * Get a specific slate
 */
app.get('/api/slates/:id', (req, res) => {
  const slate = slates.get(req.params.id);
  if (!slate) {
    return res.status(404).json({ error: 'Slate not found' });
  }
  res.json(slate);
});

/**
 * POST /api/slates
 * Create a new slate
 */
app.post('/api/slates', (req, res) => {
  const slate: Slate = {
    ...req.body,
    id: req.body.id || `slate-${Date.now()}`,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
  
  slates.set(slate.id, slate);
  res.status(201).json(slate);
});

/**
 * PUT /api/slates/:id
 * Update a slate
 */
app.put('/api/slates/:id', (req, res) => {
  const existingSlate = slates.get(req.params.id);
  if (!existingSlate) {
    return res.status(404).json({ error: 'Slate not found' });
  }
  
  const updatedSlate: Slate = {
    ...req.body,
    id: req.params.id,
    created_at: existingSlate.created_at,
    updated_at: new Date().toISOString()
  };
  
  slates.set(req.params.id, updatedSlate);
  res.json(updatedSlate);
});

/**
 * DELETE /api/slates/:id
 * Delete a slate
 */
app.delete('/api/slates/:id', (req, res) => {
  const deleted = slates.delete(req.params.id);
  if (!deleted) {
    return res.status(404).json({ error: 'Slate not found' });
  }
  res.status(204).send();
});

// Start server
app.listen(PORT, () => {
  console.log(`True Odds API server running on port ${PORT}`);
});
