require('dotenv').config();
const express = require('express');
const cors = require('cors');
const os = require('os');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { db, initDatabase } = require('./database');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
initDatabase();

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'MiniHost API running' });
});

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  db.get('SELECT * FROM users WHERE username = ?', [username], (err, user) => {
    if (err || !user) return res.status(401).json({ error: 'Invalid credentials' });
    if (!bcrypt.compareSync(password, user.password)) return res.status(401).json({ error: 'Invalid credentials' });
    const token = jwt.sign({ id: user.id, username: user.username }, 'secret', { expiresIn: '24h' });
    res.json({ token, user: { username: user.username, role: user.role } });
  });
});

app.get('/api/server/stats', (req, res) => {
  const uptime = os.uptime();
  res.json({
    uptime: { formatted: Math.floor(uptime/3600) + 'h ' + Math.floor((uptime%3600)/60) + 'm' },
    memory: {
      total: Math.round(os.totalmem()/1024/1024),
      used: Math.round((os.totalmem()-os.freemem())/1024/1024),
      percentage: Math.round(((os.totalmem()-os.freemem())/os.totalmem())*100)
    },
    cpu: { cores: os.cpus().length },
    region: 'us-east-1'
  });
});
app.get('/api/sites', (req, res) => {
  db.all('SELECT * FROM sites', [], (err, rows) => {
    res.json(rows || []);
  });
});

app.post('/api/sites', (req, res) => {
  const { name, domain, type } = req.body;
  if (!name || !domain) return res.status(400).json({ error: 'Nom et domaine requis' });
  db.run(`INSERT INTO sites (user_id, name, domain, type, status) VALUES (1, ?, ?, ?, 'running')`,
    [name, domain, type || 'static'],
    function(err) {
      if (err) return res.status(409).json({ error: 'Domaine déjà existant' });
      res.json({ id: this.lastID, name, domain, type, status: 'running' });
    }
  );
});
app.listen(PORT, () => console.log('MiniHost API running on port ' + PORT));
