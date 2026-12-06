const Database = require("better-sqlite3");
const path = require("path");

const dbPath = path.join(__dirname, "campuslearn.db");

const db = new Database(dbPath);

// Enable safer database settings
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

// Create a table for uploaded course materials

db.exec(`
  CREATE TABLE IF NOT EXISTS materials (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_id TEXT NOT NULL,
    filename TEXT NOT NULL UNIQUE,
    original_name TEXT NOT NULL,
    uploaded_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);


console.log("CampusLearn database connected.");

module.exports = db;
