const express = require('express');
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Database config - CHANGE these to your MySQL user/pass
const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'root',
  database: 'login'
};

// Registration endpoint for Normal User (role = 'user')
app.post('/register', async (req, res) => {
  const { username, password } = req.body;
  console.log(req.body);
  if (!username || !password)
    return res.status(400).json({ error: 'Username and password required.' });
  try {
    const conn = await mysql.createConnection(dbConfig);
    const [rows] = await conn.query('SELECT id FROM users WHERE username = ?', [username]);
    if (rows.length) {
      await conn.end();
      return res.status(409).json({ error: 'Username already exists.' });
    }
    const hashed = await bcrypt.hash(password, 10);
    await conn.query('INSERT INTO users (username, password, role) VALUES (?, ?, ?)', [username, hashed, 'user']);
    await conn.end();
    res.json({ message: 'User registered.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Normal user login endpoint
app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password)
    return res.status(400).json({ error: 'Username and password required.' });

  try {
    const conn = await mysql.createConnection(dbConfig);
    const [rows] = await conn.query('SELECT * FROM users WHERE username = ? AND role = "user"', [username]);
    await conn.end();

    if (!rows.length) {
      return res.status(401).json({ error: 'Invalid credentials or not a normal user.' });
    }
    const user = rows[0];
    const match = await bcrypt.compare(password, user.password);
    if (match) {
      res.json({ message: 'Login successful!' });
    } else {
      res.status(401).json({ error: 'Invalid credentials.' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin login endpoint
app.post('/admin-login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password)
    return res.status(400).json({ error: 'Username and password required.' });

  try {
    const conn = await mysql.createConnection(dbConfig);
    const [rows] = await conn.query('SELECT * FROM users WHERE username = ? AND role = "admin"', [username]);
    await conn.end();

    if (!rows.length) {
      return res.status(401).json({ error: 'Invalid admin credentials.' });
    }
    const user = rows[0];
    const match = await bcrypt.compare(password, user.password);
    if (match) {
      res.json({ message: 'Admin login successful!' });
    } else {
      res.status(401).json({ error: 'Invalid admin credentials.' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
