const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, 'journey.db');

let db = null;

function initDatabase() {
  // Create database file if it doesn't exist
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, '');
  }

  db = new sqlite3.Database(DB_PATH, (err) => {
    if (err) {
      console.error('Error opening database:', err);
    } else {
      console.log('Connected to SQLite database');
      createTables();
    }
  });
}

function createTables() {
  // Journeys table
  db.run(`CREATE TABLE IF NOT EXISTS journeys (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    status TEXT DEFAULT 'draft',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by TEXT,
    version INTEGER DEFAULT 1
  )`);

  // Journey nodes (steps/actions)
  db.run(`CREATE TABLE IF NOT EXISTS journey_nodes (
    id TEXT PRIMARY KEY,
    journey_id TEXT NOT NULL,
    node_type TEXT NOT NULL,
    label TEXT NOT NULL,
    position_x REAL,
    position_y REAL,
    config TEXT,
    FOREIGN KEY (journey_id) REFERENCES journeys(id) ON DELETE CASCADE
  )`);

  // Journey edges (connections between nodes)
  db.run(`CREATE TABLE IF NOT EXISTS journey_edges (
    id TEXT PRIMARY KEY,
    journey_id TEXT NOT NULL,
    source_node_id TEXT NOT NULL,
    target_node_id TEXT NOT NULL,
    condition TEXT,
    FOREIGN KEY (journey_id) REFERENCES journeys(id) ON DELETE CASCADE,
    FOREIGN KEY (source_node_id) REFERENCES journey_nodes(id) ON DELETE CASCADE,
    FOREIGN KEY (target_node_id) REFERENCES journey_nodes(id) ON DELETE CASCADE
  )`);

  // Journey executions (tracking customer progress)
  db.run(`CREATE TABLE IF NOT EXISTS journey_executions (
    id TEXT PRIMARY KEY,
    journey_id TEXT NOT NULL,
    customer_id TEXT NOT NULL,
    current_node_id TEXT,
    status TEXT DEFAULT 'active',
    started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    completed_at DATETIME,
    metadata TEXT,
    FOREIGN KEY (journey_id) REFERENCES journeys(id) ON DELETE CASCADE
  )`);

  // Execution history (audit trail)
  db.run(`CREATE TABLE IF NOT EXISTS execution_history (
    id TEXT PRIMARY KEY,
    execution_id TEXT NOT NULL,
    node_id TEXT NOT NULL,
    action_type TEXT,
    status TEXT,
    executed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    result TEXT,
    FOREIGN KEY (execution_id) REFERENCES journey_executions(id) ON DELETE CASCADE
  )`);
}

function getDb() {
  return db;
}

function closeDatabase() {
  if (db) {
    db.close((err) => {
      if (err) {
        console.error('Error closing database:', err);
      } else {
        console.log('Database connection closed');
      }
    });
  }
}

module.exports = {
  initDatabase,
  getDb,
  closeDatabase
};

