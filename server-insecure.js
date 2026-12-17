// INSECURE VERSION - for local demonstration only
const express = require('express');
const db = require('./db');
const app = express();

app.use(express.urlencoded({ extended: false }));
app.use(express.static('public'));

app.post('/login', (req, res) => {
  const { username, password } = req.body;

  // VULNERABLE: user input is joined directly into the SQL text
  const sql = `SELECT * FROM students WHERE username = '${username}' AND password = '${password}'`;
  console.log(sql);

  try {
    const user = db.prepare(sql).get();
    res.send(user ? `Login successful. Welcome ${user.username}` : 'Invalid username or password');
  } catch (err) {
    res.status(500).send('Database error: ' + err.message);
  }
});

app.listen(3001, '127.0.0.1', () => console.log('INSECURE app: http://localhost:3001'));
