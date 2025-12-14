const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../database');

// Get all journeys
router.get('/', (req, res) => {
  const db = getDb();
  db.all('SELECT * FROM journeys ORDER BY updated_at DESC', (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// Get journey by ID with full structure
router.get('/:id', (req, res) => {
  const db = getDb();
  const journeyId = req.params.id;

  // Get journey
  db.get('SELECT * FROM journeys WHERE id = ?', [journeyId], (err, journey) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!journey) {
      return res.status(404).json({ error: 'Journey not found' });
    }

    // Get nodes
    db.all('SELECT * FROM journey_nodes WHERE journey_id = ?', [journeyId], (err, nodes) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      // Get edges
      db.all('SELECT * FROM journey_edges WHERE journey_id = ?', [journeyId], (err, edges) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }

        res.json({
          ...journey,
          nodes: nodes.map(node => ({
            ...node,
            config: node.config ? JSON.parse(node.config) : {}
          })),
          edges: edges
        });
      });
    });
  });
});

// Create new journey
router.post('/', (req, res) => {
  const db = getDb();
  const { name, description, created_by } = req.body;
  const id = uuidv4();

  db.run(
    'INSERT INTO journeys (id, name, description, created_by) VALUES (?, ?, ?, ?)',
    [id, name, description || '', created_by || 'system'],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ id, name, description, status: 'draft' });
    }
  );
});

// Update journey
router.put('/:id', (req, res) => {
  const db = getDb();
  const journeyId = req.params.id;
  const { name, description, status, nodes, edges } = req.body;

  // Update journey basic info
  db.run(
    'UPDATE journeys SET name = ?, description = ?, status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    [name, description, status || 'draft', journeyId],
    (err) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      // Delete existing nodes and edges
      db.run('DELETE FROM journey_edges WHERE journey_id = ?', [journeyId], () => {
        db.run('DELETE FROM journey_nodes WHERE journey_id = ?', [journeyId], () => {
          // Insert new nodes
          if (nodes && nodes.length > 0) {
            const nodeStmt = db.prepare(
              'INSERT INTO journey_nodes (id, journey_id, node_type, label, position_x, position_y, config) VALUES (?, ?, ?, ?, ?, ?, ?)'
            );

            nodes.forEach(node => {
              nodeStmt.run(
                node.id,
                journeyId,
                node.type,
                node.label || node.data?.label || '',
                node.position?.x || 0,
                node.position?.y || 0,
                JSON.stringify(node.config || node.data || {})
              );
            });
            nodeStmt.finalize();
          }

          // Insert new edges
          if (edges && edges.length > 0) {
            const edgeStmt = db.prepare(
              'INSERT INTO journey_edges (id, journey_id, source_node_id, target_node_id, condition) VALUES (?, ?, ?, ?, ?)'
            );

            edges.forEach(edge => {
              edgeStmt.run(
                edge.id,
                journeyId,
                edge.source,
                edge.target,
                edge.condition || null
              );
            });
            edgeStmt.finalize();
          }

          res.json({ success: true, message: 'Journey updated successfully' });
        });
      });
    }
  );
});

// Delete journey
router.delete('/:id', (req, res) => {
  const db = getDb();
  const journeyId = req.params.id;

  db.run('DELETE FROM journeys WHERE id = ?', [journeyId], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ success: true, message: 'Journey deleted successfully' });
  });
});

module.exports = router;

