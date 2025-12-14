const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../database');

// Execute a journey step
async function executeJourneyStep(executionId, nodeId, customerId, metadata) {
  const db = getDb();

  return new Promise((resolve, reject) => {
    // Get node details
    db.get('SELECT * FROM journey_nodes WHERE id = ?', [nodeId], (err, node) => {
      if (err) {
        return reject(err);
      }
      if (!node) {
        return reject(new Error('Node not found'));
      }

      const config = node.config ? JSON.parse(node.config) : {};

      // Execute based on node type
      let actionResult = { success: true, message: 'Step executed' };

      switch (node.node_type) {
        case 'trigger':
          actionResult = executeTrigger(node, customerId, metadata);
          break;
        case 'action':
          actionResult = executeAction(node, customerId, metadata);
          break;
        case 'condition':
          actionResult = executeCondition(node, customerId, metadata);
          break;
        case 'wait':
          actionResult = executeWait(node, customerId, metadata);
          break;
        default:
          actionResult = { success: true, message: 'Unknown node type' };
      }

      // Log execution
      const historyId = uuidv4();
      db.run(
        'INSERT INTO execution_history (id, execution_id, node_id, action_type, status, result) VALUES (?, ?, ?, ?, ?, ?)',
        [historyId, executionId, nodeId, node.node_type, actionResult.success ? 'completed' : 'failed', JSON.stringify(actionResult)],
        (err) => {
          if (err) {
            console.error('Error logging execution:', err);
          }

          // If successful, move to next node
          if (actionResult.success) {
            moveToNextNode(executionId, nodeId, customerId, metadata, actionResult);
          }

          resolve(actionResult);
        }
      );
    });
  });
}

// Execute trigger node
function executeTrigger(node, customerId, metadata) {
  console.log(`[Trigger] Executing trigger for customer ${customerId}`);
  return { success: true, message: 'Trigger executed', data: metadata };
}

// Execute action node
function executeAction(node, customerId, metadata) {
  const config = JSON.parse(node.config || '{}');
  const actionType = config.actionType || 'email';

  console.log(`[Action] Executing ${actionType} for customer ${customerId}`);

  // Simulate different action types
  switch (actionType) {
    case 'email':
      console.log(`  → Sending email to customer ${customerId}`);
      console.log(`  → Subject: ${config.subject || 'No subject'}`);
      break;
    case 'sms':
      console.log(`  → Sending SMS to customer ${customerId}`);
      break;
    case 'push':
      console.log(`  → Sending push notification to customer ${customerId}`);
      break;
    case 'webhook':
      console.log(`  → Calling webhook: ${config.url || 'N/A'}`);
      break;
    default:
      console.log(`  → Executing custom action: ${actionType}`);
  }

  return { success: true, message: `${actionType} action executed`, actionType };
}

// Execute condition node
function executeCondition(node, customerId, metadata) {
  const config = JSON.parse(node.config || '{}');
  console.log(`[Condition] Evaluating condition for customer ${customerId}`);

  // Simple condition evaluation (can be extended)
  const condition = config.condition || {};
  let result = true;

  if (condition.field && condition.operator && condition.value) {
    const fieldValue = metadata[condition.field];
    switch (condition.operator) {
      case 'equals':
        result = fieldValue === condition.value;
        break;
      case 'greater_than':
        result = parseFloat(fieldValue) > parseFloat(condition.value);
        break;
      case 'less_than':
        result = parseFloat(fieldValue) < parseFloat(condition.value);
        break;
      case 'contains':
        result = String(fieldValue).includes(condition.value);
        break;
      default:
        result = true;
    }
  }

  return { success: true, message: 'Condition evaluated', conditionResult: result };
}

// Execute wait node
function executeWait(node, customerId, metadata) {
  const config = JSON.parse(node.config || '{}');
  const waitDuration = config.duration || 0; // in seconds

  console.log(`[Wait] Waiting ${waitDuration} seconds for customer ${customerId}`);

  // In a real implementation, this would use a job queue or scheduler
  setTimeout(() => {
    console.log(`[Wait] Wait completed for customer ${customerId}`);
  }, waitDuration * 1000);

  return { success: true, message: `Wait scheduled for ${waitDuration} seconds` };
}

// Move to next node in the journey
function moveToNextNode(executionId, currentNodeId, customerId, metadata, actionResult) {
  const db = getDb();

  // Get journey ID from current node
  db.get('SELECT journey_id FROM journey_nodes WHERE id = ?', [currentNodeId], (err, node) => {
    if (err || !node) {
      return;
    }

    // Get all edges from current node
    db.all(
      'SELECT * FROM journey_edges WHERE source_node_id = ?',
      [currentNodeId],
      (err, edges) => {
        if (err || !edges.length) {
          // No next node - journey might be complete
          db.run(
            'UPDATE journey_executions SET status = ?, completed_at = CURRENT_TIMESTAMP WHERE id = ?',
            ['completed', executionId]
          );
          return;
        }

        // For condition nodes, choose edge based on condition result
        let nextNodeId = null;
        if (actionResult.conditionResult !== undefined) {
          // Find edge with matching condition
          const matchingEdge = edges.find(e => {
            if (!e.condition) return true; // default path
            const condition = JSON.parse(e.condition);
            return condition.value === actionResult.conditionResult;
          });
          nextNodeId = matchingEdge ? matchingEdge.target_node_id : edges[0].target_node_id;
        } else {
          // Take first edge (or implement branching logic)
          nextNodeId = edges[0].target_node_id;
        }

        // Update execution to next node
        db.run(
          'UPDATE journey_executions SET current_node_id = ? WHERE id = ?',
          [nextNodeId, executionId],
          () => {
            // Execute next step
            executeJourneyStep(executionId, nextNodeId, customerId, metadata);
          }
        );
      }
    );
  });
}

module.exports = {
  executeJourneyStep,
  moveToNextNode
};

