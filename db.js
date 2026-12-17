// Creates the database and one test student
const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('campus.db');

db.exec(`CREATE TABLE IF NOT EXISTS students (
  id INTEGER PRIMARY KEY,
  username TEXT UNIQUE,
  password TEXT
)`);
// Plain-text password is only for this classroom demo
db.exec(`INSERT OR IGNORE INTO students (username, password)
         VALUES ('ali', 'ali123')`);

module.exports = db;
