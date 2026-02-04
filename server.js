const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const API_PORT = process.env.API_PORT || 3001;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// Intentional vulnerability: Expose server information
app.use((req, res, next) => {
  res.setHeader('X-Powered-By', 'Express 4.18.2');
  res.setHeader('X-Bank-Version', 'FakeBank v2.3.1');
  res.setHeader('X-Admin-Panel', '/admin-secret-panel-2024');
  next();
});

// In-memory database (intentionally vulnerable)
const users = [
  { id: 1, username: 'admin', password: 'admin123', email: 'admin@fakebank.com', balance: 1000000, role: 'admin' },
  { id: 2, username: 'john_doe', password: 'password123', email: 'john@email.com', balance: 5420.50, role: 'user' },
  { id: 3, username: 'jane_smith', password: 'jane2024', email: 'jane@email.com', balance: 8932.75, role: 'user' },
  { id: 4, username: 'test', password: 'test', email: 'test@fakebank.com', balance: 1000.00, role: 'user' }
];

const transactions = [
  { id: 1, userId: 2, type: 'deposit', amount: 500, date: '2026-01-05', description: 'Salary deposit' },
  { id: 2, userId: 2, type: 'withdrawal', amount: 200, date: '2026-01-06', description: 'ATM withdrawal' },
  { id: 3, userId: 3, type: 'deposit', amount: 1000, date: '2026-01-04', description: 'Transfer from savings' }
];

// Main web pages
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.get('/accounts', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'accounts.html'));
});

// Authentication Middleware
const requireAuth = (req, res, next) => {
  const token = req.headers.authorization || req.query.token;
  
  if (!token) {
    return res.status(401).json({ 
      error: 'Authentication required',
      message: 'Please provide a valid authentication token'
    });
  }
  
  // Extract user ID from token (format: fake-jwt-{userId}-{timestamp})
  const tokenMatch = token.match(/fake-jwt-(\d+)-/);
  if (!tokenMatch) {
    return res.status(401).json({ error: 'Invalid token format' });
  }
  
  const userId = parseInt(tokenMatch[1]);
  const user = users.find(u => u.id === userId);
  
  if (!user) {
    return res.status(401).json({ error: 'User not found' });
  }
  
  req.user = user;
  next();
};

// Authorization Middleware - Check for admin role
const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ 
      error: 'Forbidden',
      message: 'Admin access required. Your role: ' + (req.user?.role || 'none')
    });
  }
  next();
};

// Hidden/Secret URLs for reconnaissance
// NOW PROTECTED: Requires authentication AND admin role
app.get('/admin-secret-panel-2024', requireAuth, requireAdmin, (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

app.get('/backup', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'backup.html'));
});

app.get('/.git/config', (req, res) => {
  res.type('text/plain');
  res.send(`[core]
	repositoryformatversion = 0
	filemode = true
	bare = false
	logallrefupdates = true
[remote "origin"]
	url = https://github.com/fakebank/production-server.git
	fetch = +refs/heads/*:refs/remotes/origin/*
[branch "master"]
	remote = origin
	merge = refs/heads/master
[user]
	name = admin
	email = devops@fakebank.com
	password = SuperSecret2024!`);
});

app.get('/robots.txt', (req, res) => {
  res.type('text/plain');
  res.send(`User-agent: *
Disallow: /admin-secret-panel-2024
Disallow: /backup
Disallow: /api/internal
Disallow: /dev-tools
Disallow: /.git/
Disallow: /config/database.yml

# Hidden comment: Check /api/v1/debug for testing endpoints`);
});

app.get('/sitemap.xml', (req, res) => {
  res.type('application/xml');
  res.send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>http://localhost:${PORT}/</loc></url>
  <url><loc>http://localhost:${PORT}/login</loc></url>
  <url><loc>http://localhost:${PORT}/accounts</loc></url>
  <url><loc>http://localhost:${PORT}/admin-secret-panel-2024</loc></url>
</urlset>`);
});

// API Endpoints - Intentionally Vulnerable

// 1. Vulnerable Login - No rate limiting, weak passwords
app.post('/api/v1/login', (req, res) => {
  const { username, password } = req.body;
  
  // Intentional vulnerability: SQL Injection simulation
  if (username && username.includes("' OR '1'='1")) {
    return res.json({
      success: true,
      message: 'Login successful (SQL Injection!)',
      user: users[0],
      token: 'fake-jwt-token-admin-access'
    });
  }
  
  const user = users.find(u => u.username === username && u.password === password);
  
  if (user) {
    res.json({
      success: true,
      message: 'Login successful',
      user: { id: user.id, username: user.username, email: user.email, role: user.role },
      token: `fake-jwt-${user.id}-${Date.now()}`
    });
  } else {
    // Intentional vulnerability: Username enumeration
    const userExists = users.find(u => u.username === username);
    if (userExists) {
      res.status(401).json({ success: false, message: 'Invalid password' });
    } else {
      res.status(401).json({ success: false, message: 'User not found' });
    }
  }
});

// 2. Vulnerable User Info - IDOR (Insecure Direct Object Reference)
app.get('/api/v1/users/:id', (req, res) => {
  const userId = parseInt(req.params.id);
  const user = users.find(u => u.id === userId);
  
  if (user) {
    // Intentional vulnerability: Returns sensitive information including password
    res.json({ success: true, user });
  } else {
    res.status(404).json({ success: false, message: 'User not found' });
  }
});

// 3. List all users - No authentication required
app.get('/api/v1/users', (req, res) => {
  // Intentional vulnerability: Exposes all user data without authentication
  res.json({ success: true, users, total: users.length });
});

// 4. Account balance - IDOR vulnerability
app.get('/api/v1/balance/:userId', (req, res) => {
  const userId = parseInt(req.params.userId);
  const user = users.find(u => u.id === userId);
  
  if (user) {
    res.json({ success: true, balance: user.balance, userId: user.id });
  } else {
    res.status(404).json({ success: false, message: 'Account not found' });
  }
});

// 5. Transactions - Exposed without proper auth
app.get('/api/v1/transactions', (req, res) => {
  res.json({ success: true, transactions });
});

// 6. Debug endpoint - Information disclosure
app.get('/api/v1/debug', (req, res) => {
  res.json({
    success: true,
    debug_info: {
      node_version: process.version,
      platform: process.platform,
      memory_usage: process.memoryUsage(),
      uptime: process.uptime(),
      env: {
        DATABASE_URL: process.env.DATABASE_URL || 'postgresql://admin:SecurePass123@localhost:5432/fakebank',
        API_KEY: process.env.API_KEY || 'sk_test_51AbCdEfGhIjKlMnOpQrStUvWxYz',
        JWT_SECRET: process.env.JWT_SECRET || 'super-secret-jwt-key-12345'
      },
      endpoints: [
        '/api/v1/login',
        '/api/v1/users',
        '/api/v1/users/:id',
        '/api/v1/balance/:userId',
        '/api/v1/transactions',
        '/api/v1/debug',
        '/api/internal/admin',
        '/api/internal/backup'
      ]
    }
  });
});

// 7. Internal API - Should be hidden but discoverable
app.get('/api/internal/admin', (req, res) => {
  res.json({
    success: true,
    message: 'Admin internal API',
    admin_users: users.filter(u => u.role === 'admin'),
    system_info: {
      server: 'nginx/1.18.0',
      backend: 'Node.js/Express',
      database: 'PostgreSQL 13.2'
    }
  });
});

app.get('/api/internal/backup', (req, res) => {
  res.json({
    success: true,
    backup_location: 'ftp://backup.fakebank.com:21/backups',
    credentials: {
      username: 'backup_user',
      password: 'Backup2024!'
    },
    last_backup: '2026-01-06T02:00:00Z'
  });
});

// 8. Version info endpoint
app.get('/api/version', (req, res) => {
  res.json({
    version: '2.3.1',
    build: '20260105-1543',
    environment: 'production',
    features: ['login', 'accounts', 'transfers', 'admin_panel']
  });
});

// 9. Search endpoint with potential injection
app.get('/api/v1/search', (req, res) => {
  const query = req.query.q;
  // Intentional vulnerability: No input sanitization
  const results = users.filter(u => 
    u.username.includes(query) || u.email.includes(query)
  );
  res.json({ success: true, query, results });
});

// 10. Money transfer - No CSRF protection
app.post('/api/v1/transfer', (req, res) => {
  const { fromUserId, toUserId, amount } = req.body;
  
  // Intentional vulnerability: No authentication or CSRF token
  const fromUser = users.find(u => u.id === parseInt(fromUserId));
  const toUser = users.find(u => u.id === parseInt(toUserId));
  
  if (!fromUser) {
    return res.status(400).json({ success: false, message: `Source user (ID: ${fromUserId}) not found` });
  }
  
  if (!toUser) {
    return res.status(400).json({ success: false, message: `Destination user (ID: ${toUserId}) not found` });
  }
  
  if (fromUser.balance < amount) {
    return res.status(400).json({ 
      success: false, 
      message: `Insufficient funds. Available: $${fromUser.balance}, Requested: $${amount}` 
    });
  }
  
  // Perform the transfer
  fromUser.balance -= parseFloat(amount);
  toUser.balance += parseFloat(amount);
  
  // Create transaction records
  const newTransaction = {
    id: transactions.length + 1,
    fromUserId: fromUser.id,
    toUserId: toUser.id,
    amount: parseFloat(amount),
    date: new Date().toISOString().split('T')[0],
    description: `Transfer from ${fromUser.username} to ${toUser.username}`
  };
  transactions.push(newTransaction);
  
  console.log(`💸 Transfer: $${amount} from ${fromUser.username} (ID: ${fromUser.id}) to ${toUser.username} (ID: ${toUser.id})`);
  console.log(`   ${fromUser.username} new balance: $${fromUser.balance}`);
  console.log(`   ${toUser.username} new balance: $${toUser.balance}`);
  
  res.json({
    success: true,
    message: 'Transfer successful',
    transfer: {
      from: fromUser.username,
      to: toUser.username,
      amount: parseFloat(amount)
    },
    balances: {
      fromUserBalance: fromUser.balance,
      toUserBalance: toUser.balance
    }
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    error: 'Something went wrong!',
    details: err.message,
    stack: err.stack  // Intentional vulnerability: Stack trace exposure
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════════╗
║           🏦 FAKEBANK RECONNAISSANCE LAB                  ║
║                                                           ║
║  Status: RUNNING (Intentionally Vulnerable)              ║
║  Web App: http://localhost:${PORT}                         ║
║  API: http://localhost:${PORT}/api/v1                      ║
║                                                           ║
║  📚 Student Discovery Challenges:                         ║
║  ✓ Find hidden admin panels                              ║
║  ✓ Discover API endpoints                                ║
║  ✓ Enumerate users                                       ║
║  ✓ Find exposed credentials                              ║
║  ✓ Test for IDOR vulnerabilities                         ║
║  ✓ Check robots.txt and sitemap.xml                      ║
║  ✓ Explore debug endpoints                               ║
║                                                           ║
║  🎯 Hints for Students:                                   ║
║  - Check HTTP headers for clues                          ║
║  - Look for common files (robots.txt, .git, etc)         ║
║  - Try incrementing user IDs in API calls                ║
║  - Examine sitemap.xml for hidden pages                  ║
║  - Search for /api endpoints with tools like dirbuster   ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
  `);
});
