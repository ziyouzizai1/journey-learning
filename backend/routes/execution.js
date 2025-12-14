const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../database');
const { executeJourneyStep } = require('../engine/journeyEngine');

// Start journey execution for a customer
router.post('/start', (req, res) => {
  const db = getDb();
  const { journey_id, customer_id, metadata } = req.body;

  if (!journey_id || !customer_id) {
    return res.status(400).json({ error: 'journey_id and customer_id are required' });
  }

  // Check if journey exists and is active
  db.get('SELECT * FROM journeys WHERE id = ? AND status = ?', [journey_id, 'active'], (err, journey) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!journey) {
      return res.status(404).json({ error: 'Journey not found or not active' });
    }

    // Get entry node
    db.get(
      'SELECT * FROM journey_nodes WHERE journey_id = ? AND node_type = ? LIMIT 1',
      [journey_id, 'trigger'],
      (err, entryNode) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        if (!entryNode) {
          return res.status(400).json({ error: 'Journey has no entry point' });
        }

        const executionId = uuidv4();
        db.run(
          'INSERT INTO journey_executions (id, journey_id, customer_id, current_node_id, metadata) VALUES (?, ?, ?, ?, ?)',
          [executionId, journey_id, customer_id, entryNode.id, JSON.stringify(metadata || {})],
          function(err) {
            if (err) {
              return res.status(500).json({ error: err.message });
            }

            // Execute first step
            executeJourneyStep(executionId, entryNode.id, customer_id, metadata || {});

            res.json({
              execution_id: executionId,
              journey_id,
              customer_id,
              status: 'active',
              current_node_id: entryNode.id
            });
          }
        );
      }
    );
  });
});

// Get execution status
router.get('/:execution_id', (req, res) => {
  const db = getDb();
  const executionId = req.params.execution_id;

  db.get('SELECT * FROM journey_executions WHERE id = ?', [executionId], (err, execution) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!execution) {
      return res.status(404).json({ error: 'Execution not found' });
    }

    // Get execution history
    db.all(
      'SELECT * FROM execution_history WHERE execution_id = ? ORDER BY executed_at',
      [executionId],
      (err, history) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }

        res.json({
          ...execution,
          metadata: execution.metadata ? JSON.parse(execution.metadata) : {},
          history
        });
      }
    );
  });
});

// Get all executions for a journey
router.get('/journey/:journey_id', (req, res) => {
  const db = getDb();
  const journeyId = req.params.journey_id;

  db.all(
    'SELECT * FROM journey_executions WHERE journey_id = ? ORDER BY started_at DESC',
    [journeyId],
    (err, executions) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(executions.map(e => ({
        ...e,
        metadata: e.metadata ? JSON.parse(e.metadata) : {}
      })));
    }
  );
});

module.exports = router;

