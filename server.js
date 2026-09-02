const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const crypto = require('crypto');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Host binding. Default = localhost (loopback only). Pass `--host 0.0.0.0`
// (e.g. `npm start -- --host 0.0.0.0`) to expose the app to everyone on the LAN.
function parseHost() {
  const argv = process.argv.slice(2);
  const i = argv.indexOf('--host');
  if (i !== -1 && argv[i + 1]) return argv[i + 1];
  const eq = argv.find(a => a.startsWith('--host='));
  if (eq) return eq.split('=')[1];
  return process.env.HOST || 'localhost';
}
const HOST = parseHost();

// ============================================================
// 🏦 FAKEBANK — COMPREHENSIVE PENTESTING TRAINING LAB
// ============================================================
// Covers: PTES, OWASP WSTG, IDOR, Logic Flaws, JWT, Sessions,
// Auth Flows, RBAC, Crypto Misuse, SSRF, API Security, XSS,
// Input Validation Bypass, Mass Assignment, Rate Limiting
// ============================================================

// ---- Middleware ----
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// Intentional vulnerability: Expose server information in headers
app.use((req, res, next) => {
  res.setHeader('X-Powered-By', 'Express 4.18.2');
  res.setHeader('X-Bank-Version', 'FakeBank v2.3.1');
  res.setHeader('X-Admin-Panel', '/admin-secret-panel-2024');
  res.setHeader('Access-Control-Allow-Origin', '*');
  next();
});

// ============================================================
// IN-MEMORY DATABASE (Intentionally Vulnerable)
// ============================================================
const users = [
  { id: 1, username: 'admin', password: 'admin123', email: 'admin@fakebank.com', balance: 1000000, role: 'admin', mfa_enabled: false, mfa_code: '123456', profile_pic: '', bio: 'System Administrator', account_status: 'active' },
  { id: 2, username: 'john_doe', password: 'password123', email: 'john@email.com', balance: 5420.50, role: 'user', mfa_enabled: true, mfa_code: '654321', profile_pic: '', bio: 'Regular customer', account_status: 'active' },
  { id: 3, username: 'jane_smith', password: 'jane2024', email: 'jane@email.com', balance: 8932.75, role: 'user', mfa_enabled: false, mfa_code: '111111', profile_pic: '', bio: 'Premium customer', account_status: 'active' },
  { id: 4, username: 'test', password: 'test', email: 'test@fakebank.com', balance: 1000.00, role: 'user', mfa_enabled: false, mfa_code: '000000', profile_pic: '', bio: 'Test account', account_status: 'active' },
  { id: 5, username: 'bob_manager', password: 'manager2024', email: 'bob@fakebank.com', balance: 25000.00, role: 'manager', mfa_enabled: false, mfa_code: '999999', profile_pic: '', bio: 'Branch Manager', account_status: 'active' },
  { id: 6, username: 'alice_support', password: 'support123', email: 'alice@fakebank.com', balance: 3200.00, role: 'support', mfa_enabled: false, mfa_code: '555555', profile_pic: '', bio: 'Customer Support', account_status: 'active' },
  { id: 7, username: 'disabled_user', password: 'disabled', email: 'disabled@fakebank.com', balance: 500.00, role: 'user', mfa_enabled: false, mfa_code: '000000', profile_pic: '', bio: 'Disabled account', account_status: 'disabled' }
];

const transactions = [
  { id: 1, userId: 2, type: 'deposit', amount: 500, date: '2026-01-05', description: 'Salary deposit' },
  { id: 2, userId: 2, type: 'withdrawal', amount: 200, date: '2026-01-06', description: 'ATM withdrawal' },
  { id: 3, userId: 3, type: 'deposit', amount: 1000, date: '2026-01-04', description: 'Transfer from savings' },
  { id: 4, userId: 1, type: 'deposit', amount: 50000, date: '2026-01-03', description: 'Wire transfer - Corporate' },
  { id: 5, userId: 5, type: 'withdrawal', amount: 1500, date: '2026-01-07', description: 'Expense reimbursement' }
];

const messages = [
  { id: 1, fromUserId: 1, toUserId: 2, subject: 'Account Review', body: 'Your account has been reviewed. SSN on file: 123-45-6789.', read: false, date: '2026-01-07' },
  { id: 2, fromUserId: 3, toUserId: 2, subject: 'Hello', body: 'Hey John, want to grab lunch?', read: true, date: '2026-01-06' },
  { id: 3, fromUserId: 1, toUserId: 3, subject: 'Loan Approved', body: 'Your loan for $50,000 has been approved. Account PIN: 8834.', read: false, date: '2026-01-05' },
  { id: 4, fromUserId: 2, toUserId: 1, subject: 'Question', body: 'Can I increase my transfer limit?', read: true, date: '2026-01-04' },
  { id: 5, fromUserId: 1, toUserId: 5, subject: 'Manager Report', body: 'Monthly report attached. Internal API key: mgr-key-ABCDEF.', read: false, date: '2026-01-03' }
];

const supportTickets = [
  { id: 1, userId: 2, subject: 'Cannot transfer funds', body: 'I keep getting an error when transferring.', status: 'open', priority: 'high', assignedTo: 6 },
  { id: 2, userId: 3, subject: 'Update email', body: 'Please change my email to newemail@email.com', status: 'closed', priority: 'low', assignedTo: 6 },
  { id: 3, userId: 4, subject: 'Account locked', body: 'My account seems locked after too many login attempts.', status: 'open', priority: 'medium', assignedTo: null }
];

const coupons = [
  { id: 1, code: 'WELCOME50', discount: 50, type: 'fixed', maxUses: 1, usedCount: 0, active: true },
  { id: 2, code: 'LOYALTY10', discount: 10, type: 'percentage', maxUses: 100, usedCount: 45, active: true },
  { id: 3, code: 'EXPIRED01', discount: 25, type: 'fixed', maxUses: 1, usedCount: 1, active: false }
];

const products = [
  { id: 1, name: 'Premium Account Upgrade', price: 99.99, description: 'Upgrade to premium banking' },
  { id: 2, name: 'Credit Card Insurance', price: 29.99, description: 'Monthly credit card insurance' },
  { id: 3, name: 'Investment Portfolio Setup', price: 199.99, description: 'Professional portfolio setup' }
];

const cart = {};
const orders = [];
const resetTokens = {};
const sessions = {};
const loginAttempts = {};
const comments = [];

// ============================================================
// HELPER FUNCTIONS
// ============================================================

function createJWT(payload, secret = 'super-secret-jwt-key-12345') {
  const header = { alg: 'HS256', typ: 'JWT' };
  const headerB64 = Buffer.from(JSON.stringify(header)).toString('base64url');
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto.createHmac('sha256', secret).update(`${headerB64}.${payloadB64}`).digest('base64url');
  return `${headerB64}.${payloadB64}.${signature}`;
}

function verifyJWT(token) {
  try {
    const parts = token.replace('Bearer ', '').split('.');
    if (parts.length !== 3) return null;

    const header = JSON.parse(Buffer.from(parts[0], 'base64url').toString());
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString());

    // VULNERABILITY: "alg: none" bypass
    if (header.alg === 'none' || header.alg === 'None' || header.alg === 'NONE') {
      return payload;
    }

    const secret = 'super-secret-jwt-key-12345';
    const expectedSig = crypto.createHmac('sha256', secret).update(`${parts[0]}.${parts[1]}`).digest('base64url');
    if (parts[2] === expectedSig) {
      return payload;
    }
    return null;
  } catch (e) {
    return null;
  }
}

// ============================================================
// AUTHENTICATION MIDDLEWARE
// ============================================================

const optionalAuth = (req, res, next) => {
  const token = req.headers.authorization || req.query.token || req.headers['x-auth-token'];
  req.user = null;
  if (!token) return next();

  const jwtPayload = verifyJWT(token);
  if (jwtPayload) {
    const user = users.find(u => u.id === jwtPayload.userId || u.id === jwtPayload.id);
    if (user) { req.user = user; return next(); }
  }

  const tokenMatch = token.match(/fake-jwt-(\d+)-/);
  if (tokenMatch) {
    const user = users.find(u => u.id === parseInt(tokenMatch[1]));
    if (user) { req.user = user; return next(); }
  }

  const sessionUser = sessions[token];
  if (sessionUser) {
    const user = users.find(u => u.id === sessionUser.userId);
    if (user) { req.user = user; return next(); }
  }
  next();
};

const requireAuth = (req, res, next) => {
  optionalAuth(req, res, () => {
    if (!req.user) return res.status(401).json({ error: 'Authentication required', message: 'Please provide a valid token' });
    next();
  });
};

const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden', message: 'Admin access required. Your role: ' + (req.user?.role || 'none') });
  }
  next();
};

const requireRole = (roles) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: 'Authentication required' });
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ error: 'Forbidden', requiredRoles: roles, yourRole: req.user.role });
  }
  next();
};

app.use(optionalAuth);

// ============================================================
// STATIC PAGES
// ============================================================
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.get('/login', (req, res) => res.sendFile(path.join(__dirname, 'public', 'login.html')));
app.get('/accounts', (req, res) => res.sendFile(path.join(__dirname, 'public', 'accounts.html')));
app.get('/backup', (req, res) => res.sendFile(path.join(__dirname, 'public', 'backup.html')));

// Lab exercise pages
app.get('/lab', (req, res) => res.sendFile(path.join(__dirname, 'public', 'lab-dashboard.html')));
app.get('/lab/idor', (req, res) => res.sendFile(path.join(__dirname, 'public', 'lab-idor.html')));
app.get('/lab/jwt', (req, res) => res.sendFile(path.join(__dirname, 'public', 'lab-jwt.html')));
app.get('/lab/logic', (req, res) => res.sendFile(path.join(__dirname, 'public', 'lab-logic.html')));
app.get('/lab/auth', (req, res) => res.sendFile(path.join(__dirname, 'public', 'lab-auth.html')));
app.get('/lab/xss', (req, res) => res.sendFile(path.join(__dirname, 'public', 'lab-xss.html')));
app.get('/lab/api', (req, res) => res.sendFile(path.join(__dirname, 'public', 'lab-api.html')));
app.get('/lab/ssrf', (req, res) => res.sendFile(path.join(__dirname, 'public', 'lab-ssrf.html')));
app.get('/lab/crypto', (req, res) => res.sendFile(path.join(__dirname, 'public', 'lab-crypto.html')));
app.get('/lab/report', (req, res) => res.sendFile(path.join(__dirname, 'public', 'lab-report.html')));

// Level 6 — Application Security Labs (dashboard + one page per technique)
app.get('/lab6', (req, res) => res.sendFile(path.join(__dirname, 'public', 'lab6.html')));
const LAB6_PAGES = ['sast', 'access-control', 'sca', 'dast', 'ssrf', 'fuzzing', 'iast', 'capstone'];
app.get('/lab6/:tech', (req, res) => {
  if (!LAB6_PAGES.includes(req.params.tech)) return res.status(404).send('Unknown Level 6 lab');
  res.sendFile(path.join(__dirname, 'public', 'lab6-' + req.params.tech + '.html'));
});

app.get('/admin-secret-panel-2024', requireAuth, requireAdmin, (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// ============================================================
// RECONNAISSANCE ENDPOINTS
// ============================================================
app.get('/.git/config', (req, res) => {
  res.type('text/plain');
  res.send(`[core]\n\trepositoryformatversion = 0\n\tfilemode = true\n\tbare = false\n[remote "origin"]\n\turl = https://github.com/fakebank/production-server.git\n[user]\n\tname = admin\n\temail = devops@fakebank.com\n\tpassword = SuperSecret2024!`);
});

app.get('/robots.txt', (req, res) => {
  res.type('text/plain');
  res.send(`User-agent: *\nDisallow: /admin-secret-panel-2024\nDisallow: /backup\nDisallow: /api/internal\nDisallow: /dev-tools\nDisallow: /.git/\nDisallow: /config/database.yml\nDisallow: /lab\n\n# Hidden: Check /api/v1/debug for testing endpoints\n# Internal: /api/v2/ endpoints are the new API`);
});

app.get('/sitemap.xml', (req, res) => {
  res.type('application/xml');
  res.send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>http://localhost:${PORT}/</loc></url>\n  <url><loc>http://localhost:${PORT}/login</loc></url>\n  <url><loc>http://localhost:${PORT}/accounts</loc></url>\n  <url><loc>http://localhost:${PORT}/admin-secret-panel-2024</loc></url>\n  <url><loc>http://localhost:${PORT}/lab</loc></url>\n</urlset>`);
});

// ============================================================
// 1. LOGIN / AUTHENTICATION ENDPOINTS
// ============================================================

app.post('/api/v1/login', (req, res) => {
  const { username, password } = req.body;

  if (!loginAttempts[username]) loginAttempts[username] = { count: 0, timestamps: [] };
  loginAttempts[username].count++;
  loginAttempts[username].timestamps.push(new Date().toISOString());

  // SQL Injection simulation
  if (username && username.includes("' OR '1'='1")) {
    return res.json({
      success: true, message: 'Login successful (SQL Injection!)',
      user: { id: users[0].id, username: users[0].username, role: users[0].role },
      token: createJWT({ userId: users[0].id, username: users[0].username, role: users[0].role }),
      sessionId: `session-${users[0].id}-${Date.now()}`
    });
  }

  const user = users.find(u => u.username === username && u.password === password);

  if (user) {
    const token = createJWT({
      userId: user.id, username: user.username, role: user.role, email: user.email,
      iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + 86400
    });

    const sessionId = `session-${user.id}-${Date.now()}`;
    sessions[sessionId] = { userId: user.id, createdAt: Date.now(), role: user.role };

    const response = {
      success: true, message: 'Login successful',
      user: { id: user.id, username: user.username, email: user.email, role: user.role },
      token, sessionId
    };

    if (user.mfa_enabled) {
      response.mfa_required = true;
      response.message = 'MFA verification required. Send code to /api/v1/verify-mfa';
      // VULNERABILITY: Token is still valid without MFA verification
    }

    res.json(response);
  } else {
    // VULNERABILITY: Username enumeration
    const userExists = users.find(u => u.username === username);
    if (userExists) {
      res.status(401).json({ success: false, message: 'Invalid password for this account' });
    } else {
      res.status(401).json({ success: false, message: 'No account found with that username' });
    }
  }
});

// MFA verification — VULNERABILITY: static codes, no lockout, bypass with 000000
app.post('/api/v1/verify-mfa', (req, res) => {
  const { userId, code } = req.body;
  const user = users.find(u => u.id === parseInt(userId));
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });

  if (code === user.mfa_code || code === '000000') {
    res.json({ success: true, message: 'MFA verified', verified: true });
  } else {
    res.status(401).json({ success: false, message: 'Invalid MFA code. Hint: codes are 6 digits.' });
  }
});

// Password Reset — VULNERABILITY: predictable tokens, no expiry, token in response
app.post('/api/v1/forgot-password', (req, res) => {
  const { email } = req.body;
  const user = users.find(u => u.email === email);

  if (user) {
    const token = Buffer.from(`${user.id}-${Date.now()}`).toString('base64');
    resetTokens[token] = { userId: user.id, createdAt: Date.now() };
    res.json({
      success: true, message: 'Password reset link sent to your email',
      debug_token: token, reset_url: `/api/v1/reset-password?token=${token}`
    });
  } else {
    res.status(404).json({ success: false, message: 'No account found with that email address' });
  }
});

app.post('/api/v1/reset-password', (req, res) => {
  const { token, newPassword } = req.body;
  const resetData = resetTokens[token] || resetTokens[req.query.token];
  if (!resetData) return res.status(400).json({ success: false, message: 'Invalid or expired reset token' });

  const user = users.find(u => u.id === resetData.userId);
  if (user) {
    user.password = newPassword; // No hashing!
    // VULNERABILITY: Token not invalidated after use
    res.json({ success: true, message: 'Password reset successful', username: user.username });
  } else {
    res.status(404).json({ success: false, message: 'User not found' });
  }
});

// OAuth simulation — VULNERABILITY: no state parameter, open redirect
app.get('/api/v1/oauth/authorize', (req, res) => {
  const { redirect_uri } = req.query;
  const authCode = `oauth-code-${Date.now()}`;
  const redirectUrl = redirect_uri ? `${redirect_uri}?code=${authCode}` : `/api/v1/oauth/callback?code=${authCode}`;
  res.json({
    success: true, message: 'Authorization granted',
    authorization_code: authCode, redirect_to: redirectUrl,
    warning: 'No state parameter validated — CSRF on OAuth possible!'
  });
});

app.get('/api/v1/oauth/callback', (req, res) => {
  const { code } = req.query;
  if (code) {
    const token = createJWT({ userId: 1, username: 'admin', role: 'admin' });
    res.json({ success: true, access_token: token, token_type: 'bearer' });
  } else {
    res.status(400).json({ success: false, message: 'Missing authorization code' });
  }
});

// ============================================================
// 2. IDOR VULNERABILITIES
// ============================================================

app.get('/api/v1/users/:id', (req, res) => {
  const user = users.find(u => u.id === parseInt(req.params.id));
  if (user) res.json({ success: true, user });
  else res.status(404).json({ success: false, message: 'User not found' });
});

app.get('/api/v1/users', (req, res) => {
  res.json({ success: true, users, total: users.length });
});

app.get('/api/v1/balance/:userId', (req, res) => {
  const user = users.find(u => u.id === parseInt(req.params.userId));
  if (user) res.json({ success: true, balance: user.balance, userId: user.id, username: user.username });
  else res.status(404).json({ success: false, message: 'Account not found' });
});

app.get('/api/v1/messages/:userId', (req, res) => {
  const userId = parseInt(req.params.userId);
  const userMessages = messages.filter(m => m.toUserId === userId || m.fromUserId === userId);
  res.json({ success: true, messages: userMessages, count: userMessages.length });
});

app.get('/api/v1/message/:messageId', (req, res) => {
  const msg = messages.find(m => m.id === parseInt(req.params.messageId));
  if (msg) res.json({ success: true, message: msg });
  else res.status(404).json({ success: false, message: 'Message not found' });
});

app.get('/api/v1/tickets/:userId', (req, res) => {
  const userTickets = supportTickets.filter(t => t.userId === parseInt(req.params.userId));
  res.json({ success: true, tickets: userTickets });
});

app.get('/api/v1/ticket/:ticketId', (req, res) => {
  const ticket = supportTickets.find(t => t.id === parseInt(req.params.ticketId));
  if (ticket) res.json({ success: true, ticket });
  else res.status(404).json({ success: false, message: 'Ticket not found' });
});

// ============================================================
// 3. LOGIC FLAW VULNERABILITIES
// ============================================================

app.post('/api/v1/cart/add', (req, res) => {
  const { userId, productId, quantity } = req.body;
  const product = products.find(p => p.id === parseInt(productId));
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

  if (!cart[userId]) cart[userId] = [];
  // VULNERABILITY: Negative quantity accepted
  cart[userId].push({
    productId: product.id, name: product.name,
    quantity: parseInt(quantity), price: product.price,
    subtotal: product.price * parseInt(quantity)
  });
  const total = cart[userId].reduce((sum, item) => sum + item.subtotal, 0);
  res.json({ success: true, cart: cart[userId], total });
});

app.get('/api/v1/cart/:userId', (req, res) => {
  const userCart = cart[req.params.userId] || [];
  const total = userCart.reduce((sum, item) => sum + item.subtotal, 0);
  res.json({ success: true, cart: userCart, total });
});

app.post('/api/v1/cart/apply-coupon', (req, res) => {
  const { userId, couponCode } = req.body;
  const coupon = coupons.find(c => c.code === couponCode);
  if (!coupon) return res.status(404).json({ success: false, message: 'Coupon not found' });

  // VULNERABILITY: No check for already used, active status, or maxUses
  const userCart = cart[userId] || [];
  let total = userCart.reduce((sum, item) => sum + item.subtotal, 0);

  if (coupon.type === 'fixed') total -= coupon.discount;
  else total -= total * (coupon.discount / 100);

  coupon.usedCount++;

  res.json({
    success: true, message: `Coupon "${couponCode}" applied!`,
    discount: coupon.discount, discountType: coupon.type,
    newTotal: total, couponUsedCount: coupon.usedCount, couponMaxUses: coupon.maxUses
  });
});

app.post('/api/v1/checkout', (req, res) => {
  const { userId, paymentMethod, skipPayment } = req.body;
  const userCart = cart[userId] || [];
  if (userCart.length === 0) return res.status(400).json({ success: false, message: 'Cart is empty' });

  const total = userCart.reduce((sum, item) => sum + item.subtotal, 0);
  // VULNERABILITY: skipPayment honored, negative totals credit user
  const order = {
    id: orders.length + 1, userId: parseInt(userId), items: [...userCart],
    total, paymentMethod: paymentMethod || 'none',
    paymentSkipped: skipPayment === true || skipPayment === 'true',
    status: 'completed', date: new Date().toISOString()
  };
  orders.push(order);

  const user = users.find(u => u.id === parseInt(userId));
  if (user && total < 0) user.balance += Math.abs(total);
  cart[userId] = [];
  res.json({ success: true, message: 'Order placed successfully!', order, newBalance: user ? user.balance : null });
});

// Transfer — VULNERABILITY: no auth, negative amounts, no CSRF
app.post('/api/v1/transfer', (req, res) => {
  const { fromUserId, toUserId, amount } = req.body;
  const fromUser = users.find(u => u.id === parseInt(fromUserId));
  const toUser = users.find(u => u.id === parseInt(toUserId));
  if (!fromUser) return res.status(400).json({ success: false, message: `Source user (ID: ${fromUserId}) not found` });
  if (!toUser) return res.status(400).json({ success: false, message: `Destination user (ID: ${toUserId}) not found` });

  const transferAmount = parseFloat(amount);
  if (fromUser.balance < transferAmount && transferAmount > 0) {
    return res.status(400).json({ success: false, message: `Insufficient funds. Available: $${fromUser.balance}, Requested: $${transferAmount}` });
  }

  fromUser.balance -= transferAmount;
  toUser.balance += transferAmount;

  transactions.push({
    id: transactions.length + 1, fromUserId: fromUser.id, toUserId: toUser.id,
    type: 'transfer', amount: transferAmount,
    date: new Date().toISOString().split('T')[0],
    description: `Transfer from ${fromUser.username} to ${toUser.username}`
  });

  res.json({
    success: true, message: 'Transfer successful',
    transfer: { from: fromUser.username, to: toUser.username, amount: transferAmount },
    balances: { fromUserBalance: fromUser.balance, toUserBalance: toUser.balance }
  });
});

// ============================================================
// 4. INPUT VALIDATION / XSS VULNERABILITIES
// ============================================================

app.get('/api/v1/search', (req, res) => {
  const query = req.query.q || '';
  const results = users.filter(u =>
    u.username.toLowerCase().includes(query.toLowerCase()) ||
    u.email.toLowerCase().includes(query.toLowerCase())
  );
  res.json({ success: true, query, results, html_preview: `<p>Search results for: ${query}</p>` });
});

app.put('/api/v1/users/:id/profile', (req, res) => {
  const user = users.find(u => u.id === parseInt(req.params.id));
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });

  // VULNERABILITY: No sanitization + Mass Assignment
  if (req.body.bio !== undefined) user.bio = req.body.bio;
  if (req.body.profile_pic !== undefined) user.profile_pic = req.body.profile_pic;
  if (req.body.role !== undefined) user.role = req.body.role;
  if (req.body.balance !== undefined) user.balance = parseFloat(req.body.balance);
  if (req.body.email !== undefined) user.email = req.body.email;
  if (req.body.account_status !== undefined) user.account_status = req.body.account_status;

  res.json({ success: true, message: 'Profile updated', user });
});

// Intentional Stored XSS sink: a user's profile is server-rendered with the
// `bio` field embedded into the document with NO escaping. If an attacker has
// stored a <script> in the bio (via the PUT above), it executes in the VIEWER's
// browser — inside their logged-in session — the moment they open this page.
// The full profile is also exposed as window.__PROFILE__ and the page shares
// localStorage with the app (same origin), so the injected script can read the
// victim's profile + session token and beacon it to the attacker's collector.
// This is what "View Profile" loads in the Profile modal.
app.get('/api/v1/users/:id/profile/render', (req, res) => {
  const user = users.find(u => u.id === parseInt(req.params.id));
  if (!user) return res.status(404).send('<p>User not found</p>');

  const memberSince = 2018 + (user.id % 7);
  res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${user.username} — FakeBank Profile</title>
  <style>
    :root { --navy:#1a3c6e; --ink:#111827; --muted:#6b7280; --line:#e5e7eb; }
    * { box-sizing:border-box; }
    body { font-family:-apple-system, Segoe UI, Roboto, sans-serif; margin:0; padding:1.2rem 1rem; background:#f3f4f6; color:var(--ink); }
    .profile { max-width:540px; margin:0 auto; background:#fff; border:1px solid var(--line); border-radius:14px; box-shadow:0 10px 30px rgba(0,0,0,.06); overflow:hidden; }
    .banner { height:82px; background:linear-gradient(135deg,#1a3c6e,#2f6fb3); }
    .avatar-wrap { text-align:center; margin-top:-52px; }
    .avatar { width:104px; height:104px; border-radius:50%; background:#e5e7eb; border:4px solid #fff; box-shadow:0 3px 10px rgba(0,0,0,.12); }
    .name { text-align:center; font-size:1.35rem; font-weight:700; margin:.55rem 0 .1rem; }
    .role-pill { text-align:center; margin-bottom:.2rem; }
    .role-pill span { display:inline-block; background:#eef2ff; color:#3730a3; font-size:.72rem; font-weight:600; padding:.15rem .6rem; border-radius:999px; text-transform:capitalize; }
    .grid { display:grid; grid-template-columns:1fr 1fr; gap:.7rem; padding:1.1rem 1.3rem 0; }
    .cell { background:#f9fafb; border:1px solid var(--line); border-radius:10px; padding:.65rem .8rem; }
    .cell .k { font-size:.66rem; text-transform:uppercase; letter-spacing:.04em; color:var(--muted); margin-bottom:.2rem; }
    .cell .v { font-size:.98rem; font-weight:600; word-break:break-word; }
    .cell.full { grid-column:1 / -1; }
    .bio { color:#374151; font-size:.95rem; font-weight:500; }
    .foot { text-align:center; color:#9ca3af; font-size:.72rem; padding:1rem 1.3rem 1.2rem; }
  </style>
</head>
<body>
  <script>
    // Full profile exposed BEFORE the bio renders, so a stored-XSS payload in
    // the bio can read window.__PROFILE__ and exfiltrate everything. "<" is
    // escaped so the bio's own </script> cannot terminate this block early.
    window.__PROFILE__ = ${JSON.stringify(user).replace(/</g, '\\u003c')};
  </script>
  <div class="profile">
    <div class="banner"></div>
    <div class="avatar-wrap">
      <!-- "nobody" placeholder avatar (anonymous silhouette) -->
      <svg class="avatar" viewBox="0 0 104 104" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="No profile photo">
        <rect width="104" height="104" rx="52" fill="#e5e7eb"/>
        <circle cx="52" cy="41" r="19" fill="#b6bdc8"/>
        <path d="M20 93c0-17.7 14.3-32 32-32s32 14.3 32 32z" fill="#b6bdc8"/>
      </svg>
    </div>
    <div class="name">${user.username}</div>
    <div class="role-pill"><span>${user.role}</span></div>
    <div class="grid">
      <div class="cell"><div class="k">User ID</div><div class="v">#${user.id}</div></div>
      <div class="cell"><div class="k">Status</div><div class="v">${user.account_status}</div></div>
      <div class="cell full"><div class="k">Email</div><div class="v">${user.email}</div></div>
      <div class="cell"><div class="k">Account Balance</div><div class="v">$${Number(user.balance).toLocaleString()}</div></div>
      <div class="cell"><div class="k">Member Since</div><div class="v">${memberSince}</div></div>
      <div class="cell full"><div class="k">Bio</div><div class="v bio">${user.bio}</div></div>
    </div>
    <div class="foot">FakeBank &bull; profile rendered from your account record</div>
  </div>
</body>
</html>`);
});

app.get('/api/v1/render-search', (req, res) => {
  const query = req.query.q || '';
  res.send(`<!DOCTYPE html><html><head><title>Search Results</title><link rel="stylesheet" href="/styles.css"></head><body><div class="container" style="padding:2rem;"><h2>Search Results</h2><p>You searched for: ${query}</p><p>No results found.</p><a href="/lab/xss">Back to XSS Lab</a></div></body></html>`);
});

app.post('/api/v1/comments', (req, res) => {
  const { name, comment } = req.body;
  const newComment = { id: comments.length + 1, name, comment, date: new Date().toISOString() };
  comments.push(newComment);
  res.json({ success: true, comment: newComment });
});

app.get('/api/v1/comments', (req, res) => {
  res.json({ success: true, comments });
});

// Lab reset helper — wipe all stored news posts
app.delete('/api/v1/comments', (req, res) => {
  comments.length = 0;
  res.json({ success: true, message: 'All news cleared' });
});

// Intentional Stored XSS sink: news posts are embedded into the HTML document
// with NO escaping. Because they land in the page as it is parsed, even a bare
// <script>alert('XSS')</script> executes for every viewer — not just event
// handlers like <img src=x onerror=...>. This is what "Check News" loads.
app.get('/api/v1/comments/render', (req, res) => {
  const rows = comments.length
    ? comments.map(c => `
        <div class="cmt">
          <div class="cmt-head"><span class="cmt-name">${c.name}</span><span class="cmt-date">${c.date}</span></div>
          <div class="cmt-body">${c.comment}</div>
        </div>`).join('')
    : '<p class="empty">No news yet. Use "Post News" to add one.</p>';

  res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>FakeBank News</title>
  <style>
    body { font-family: -apple-system, Segoe UI, Roboto, sans-serif; margin: 0; padding: 1.2rem; background: #f9fafb; color: #111827; }
    h2 { margin: 0 0 0.25rem; font-size: 1.2rem; }
    .sub { color: #6b7280; font-size: 0.85rem; margin-bottom: 1rem; }
    .cmt { background: #fff; border: 1px solid #e5e7eb; border-left: 4px solid #1a3c6e; border-radius: 8px; padding: 0.75rem 1rem; margin-bottom: 0.75rem; }
    .cmt-head { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 0.35rem; }
    .cmt-name { font-weight: 600; color: #1a3c6e; }
    .cmt-date { color: #9ca3af; font-size: 0.75rem; }
    .cmt-body { color: #374151; font-size: 0.95rem; word-break: break-word; }
    .empty { color: #9ca3af; }
  </style>
</head>
<body>
  <h2>FakeBank News</h2>
  <div class="sub">Server-rendered from the database - posts are inserted without sanitization.</div>
  ${rows}
</body>
</html>`);
});

app.post('/api/v1/validate-input', (req, res) => {
  const { input } = req.body;
  const blacklist = ['<script>', 'alert(', 'onerror', 'onload'];
  let blocked = false;
  let matchedRule = '';

  for (const pattern of blacklist) {
    if (input && input.toLowerCase().includes(pattern)) {
      blocked = true;
      matchedRule = pattern;
      break;
    }
  }

  if (blocked) {
    res.json({ success: false, message: `Input blocked! Matched rule: "${matchedRule}"`, filtered: true, hint: 'Try encoding your input differently...', input_received: input });
  } else {
    res.json({ success: true, message: 'Input accepted!', filtered: false, processed_output: `<div class="user-input">${input}</div>`, input_received: input });
  }
});

// ============================================================
// 5. JWT MANIPULATION ENDPOINTS
// ============================================================

app.post('/api/v1/jwt/generate', (req, res) => {
  const { username, password } = req.body;
  const user = users.find(u => u.username === username && u.password === password);
  if (!user) return res.status(401).json({ success: false, message: 'Invalid credentials' });

  const token = createJWT({
    userId: user.id, username: user.username, role: user.role, email: user.email,
    iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + 3600
  });

  res.json({
    success: true, token,
    decoded: { header: { alg: 'HS256', typ: 'JWT' }, payload: { userId: user.id, username: user.username, role: user.role } },
    hint: 'A JWT has 3 parts: header.payload.signature'
  });
});

app.post('/api/v1/jwt/verify', (req, res) => {
  const { token } = req.body;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return res.status(400).json({ success: false, message: 'Invalid JWT format. Expected 3 parts.' });

    const header = JSON.parse(Buffer.from(parts[0], 'base64url').toString());
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString());
    const verified = verifyJWT(token);

    res.json({
      success: true, valid: !!verified, header, payload,
      algorithm_used: header.alg, signature: parts[2],
      accepted_algorithms: ['HS256', 'none', 'None', 'NONE'],
      warning: header.alg === 'none' ? '⚠️ Algorithm "none" accepted! No signature verification!' : null
    });
  } catch (e) {
    res.status(400).json({ success: false, message: 'Failed to decode token', error: e.message });
  }
});

app.get('/api/v1/jwt/admin-data', (req, res) => {
  const token = req.headers.authorization;
  if (!token) return res.status(401).json({ error: 'Provide JWT in Authorization header' });

  const payload = verifyJWT(token);
  if (!payload) return res.status(401).json({ error: 'Invalid JWT token' });

  if (payload.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required', your_role: payload.role, hint: 'Can you change the role in your token?' });
  }

  res.json({
    success: true, message: '🎉 Admin access granted via JWT!',
    secret_data: { admin_password: 'SuperAdmin2026!', database_key: 'db-master-key-ABCDEF', api_master_key: 'mk-9876543210' },
    jwt_claims: payload
  });
});

// ============================================================
// 6. SESSION MANAGEMENT VULNERABILITIES
// ============================================================

app.post('/api/v1/session/create', (req, res) => {
  const { username, password } = req.body;
  const user = users.find(u => u.username === username && u.password === password);
  if (!user) return res.status(401).json({ success: false, message: 'Invalid credentials' });

  const sessionId = `session-${user.id}-${Date.now()}`;
  sessions[sessionId] = { userId: user.id, username: user.username, role: user.role, createdAt: Date.now(), lastAccess: Date.now() };

  res.json({ success: true, sessionId, session: sessions[sessionId], hint: 'Notice the session ID pattern.' });
});

app.get('/api/v1/session/check', (req, res) => {
  const sessionId = req.headers['x-session-id'] || req.query.sessionId;
  if (!sessionId) return res.status(401).json({ error: 'No session ID provided' });

  const session = sessions[sessionId];
  if (session) {
    session.lastAccess = Date.now();
    res.json({ success: true, session, valid: true });
  } else {
    res.status(401).json({ success: false, valid: false, message: 'Invalid session' });
  }
});

app.get('/api/v1/session/list', (req, res) => {
  res.json({ success: true, sessions, count: Object.keys(sessions).length });
});

app.post('/api/v1/session/logout', (req, res) => {
  const sessionId = req.headers['x-session-id'] || req.body.sessionId;
  // VULNERABILITY: Session NOT deleted — still usable
  if (sessions[sessionId]) sessions[sessionId].loggedOut = true;
  res.json({ success: true, message: 'Logged out successfully' });
});

app.get('/api/v1/session/fixate', (req, res) => {
  const { sessionId } = req.query;
  if (sessionId) {
    sessions[sessionId] = { userId: null, role: 'pending', createdAt: Date.now(), fixated: true };
    res.json({
      success: true, message: 'Session pre-created for fixation attack!',
      sessionId, attackUrl: `http://localhost:${PORT}/login?sessionId=${sessionId}`
    });
  } else {
    res.json({ success: false, message: 'Provide a sessionId query parameter' });
  }
});

// ============================================================
// 7. ACCESS CONTROL / PRIVILEGE ESCALATION
// ============================================================

app.delete('/api/v1/admin/users/:id', (req, res) => {
  const token = req.headers.authorization;
  if (!token) return res.status(401).json({ error: 'Authentication required' });
  const payload = verifyJWT(token);
  if (!payload) return res.status(401).json({ error: 'Invalid token' });

  if (payload.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required', your_role: payload.role, hint: 'Try modifying your JWT role claim' });
  }

  const userIndex = users.findIndex(u => u.id === parseInt(req.params.id));
  if (userIndex === -1) return res.status(404).json({ error: 'User not found' });
  users[userIndex].account_status = 'deleted';
  res.json({ success: true, message: `User ${users[userIndex].username} deleted`, user: users[userIndex] });
});

app.put('/api/v1/admin/users/:id/role', (req, res) => {
  const { role } = req.body;
  const user = users.find(u => u.id === parseInt(req.params.id));
  if (!user) return res.status(404).json({ error: 'User not found' });
  // VULNERABILITY: No auth at all
  const oldRole = user.role;
  user.role = role;
  res.json({ success: true, message: `Role changed from ${oldRole} to ${role}`, user });
});

app.get('/api/v1/manager/reports', requireAuth, (req, res) => {
  // VULNERABILITY: Any authenticated user, not just managers
  res.json({
    success: true,
    reports: [
      { month: 'January', revenue: '$1.2M', newAccounts: 450, fraudCases: 3 },
      { month: 'February', revenue: '$1.5M', newAccounts: 523, fraudCases: 1 }
    ],
    confidential: 'Q1 merger with BigBank Corp. planned for March 2026.',
    accessedBy: req.user.username, accessedByRole: req.user.role
  });
});

app.get('/api/v1/support/all-tickets', (req, res) => {
  res.json({ success: true, tickets: supportTickets });
});

// ============================================================
// 8. CRYPTOGRAPHIC MISUSE
// ============================================================

app.post('/api/v1/crypto/hash', (req, res) => {
  const { password } = req.body;
  res.json({
    success: true, input: password,
    hashes: {
      md5: crypto.createHash('md5').update(password).digest('hex'),
      sha1: crypto.createHash('sha1').update(password).digest('hex'),
      sha256: crypto.createHash('sha256').update(password).digest('hex')
    },
    vulnerabilities: [
      'MD5 is cryptographically broken',
      'SHA1 is deprecated — SHAttered attack (2017)',
      'No SALT used — vulnerable to rainbow tables',
      'Should use bcrypt, scrypt, or argon2'
    ]
  });
});

app.get('/api/v1/crypto/secrets', (req, res) => {
  const SECRET_KEY = 'hardcoded-aes-key-1234';
  const iv = Buffer.alloc(16, 0);

  const encrypt = (text) => {
    const key = crypto.createHash('sha256').update(SECRET_KEY).digest();
    const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return encrypted;
  };

  res.json({
    success: true,
    encrypted_data: { admin_ssn: encrypt('123-45-6789'), credit_card: encrypt('4111-1111-1111-1111'), api_key: encrypt('master-api-key-xyz') },
    encryption_info: { algorithm: 'AES-256-CBC', key_source: 'Hardcoded in server.js', iv: 'Static (all zeros)', key_hint: 'hardcoded-aes-key-1234' },
    vulnerabilities: ['Key hardcoded in source', 'Static IV', 'Key visible in client JS', 'No key rotation']
  });
});

app.get('/api/v1/crypto/check-transport', (req, res) => {
  res.json({
    success: true, protocol: req.protocol, secure: req.secure,
    headers: {
      'Strict-Transport-Security': res.getHeader('Strict-Transport-Security') || 'NOT SET — Missing HSTS!',
      'Content-Security-Policy': res.getHeader('Content-Security-Policy') || 'NOT SET — No CSP!',
      'X-Content-Type-Options': res.getHeader('X-Content-Type-Options') || 'NOT SET',
      'X-Frame-Options': res.getHeader('X-Frame-Options') || 'NOT SET — Clickjacking possible!'
    },
    vulnerabilities: [
      `Running on ${req.protocol.toUpperCase()} — data in transit is ${req.secure ? 'encrypted' : 'PLAINTEXT!'}`,
      'No HSTS header', 'No CSP header', 'No X-Frame-Options'
    ]
  });
});

// ============================================================
// 9. SSRF (Server-Side Request Forgery)
// ============================================================

app.post('/api/v1/fetch-url', (req, res) => {
  const { url } = req.body;
  if (!url) return res.status(400).json({ success: false, message: 'Provide a URL' });

  try {
    const parsedUrl = new URL(url);
    if (parsedUrl.hostname === 'localhost' || parsedUrl.hostname === '127.0.0.1' || parsedUrl.hostname === '0.0.0.0') {
      const internalData = {
        'http://localhost:3000/api/internal/admin': { secret: 'Internal admin API accessed via SSRF!', admin_key: 'ssrf-admin-key-12345' },
        'http://localhost:3000/api/internal/backup': { backup_password: 'Backup2024!', ftp_creds: 'backup_user:Backup2024!' },
        'http://127.0.0.1:3000/api/v1/debug': { jwt_secret: 'super-secret-jwt-key-12345', db_password: 'SecurePass123' },
        'http://localhost:6379': { service: 'Redis', data: 'SSRF: Internal Redis accessed! Keys: session:*, user:*, cache:*' },
        'http://localhost:5432': { service: 'PostgreSQL', data: 'SSRF: Database port reached!' }
      };
      const matchedUrl = Object.keys(internalData).find(k => url.startsWith(k));
      if (matchedUrl) return res.json({ success: true, ssrf_result: true, url_accessed: url, data: internalData[matchedUrl] });
      return res.json({ success: true, ssrf_result: true, url_accessed: url, data: { message: 'Internal server reached! Try ports: 5432, 6379, 27017' } });
    }

    if (parsedUrl.hostname === '169.254.169.254') {
      return res.json({
        success: true, ssrf_result: true, url_accessed: url,
        data: { service: 'AWS EC2 Metadata', instance_id: 'i-0abc123def456', region: 'us-east-1',
          credentials: { AccessKeyId: 'AKIAIOSFODNN7EXAMPLE', SecretAccessKey: 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY' } }
      });
    }

    res.json({ success: true, url_accessed: url, data: { message: `Server would fetch: ${url}` },
      hint: 'Try http://localhost:3000/api/internal/admin or http://169.254.169.254/latest/meta-data' });
  } catch (e) {
    res.status(400).json({ success: false, message: `Invalid URL: ${e.message}` });
  }
});

app.post('/api/v1/webhook/register', (req, res) => {
  const { callbackUrl, event } = req.body;
  res.json({ success: true, message: `Webhook registered for ${callbackUrl}`, registered: { url: callbackUrl, event },
    vulnerability: 'Server will make HTTP requests to any URL you specify — SSRF!' });
});

// ============================================================
// 10. API SECURITY DESIGN FLAWS
// ============================================================

app.post('/api/v1/register', (req, res) => {
  const { username, password, email, role, balance, account_status } = req.body;
  if (!username || !password || !email) return res.status(400).json({ success: false, message: 'username, password, and email required' });
  if (users.find(u => u.username === username)) return res.status(400).json({ success: false, message: 'Username already taken' });

  // VULNERABILITY: Mass assignment
  const newUser = {
    id: users.length + 1, username, password, email,
    balance: balance !== undefined ? parseFloat(balance) : 0,
    role: role || 'user', mfa_enabled: false, mfa_code: '000000',
    profile_pic: '', bio: '', account_status: account_status || 'active'
  };
  users.push(newUser);
  res.json({ success: true, message: 'Account created', user: newUser });
});

app.get('/api/v1/check-username/:username', (req, res) => {
  const exists = users.find(u => u.username === req.params.username);
  res.json({ exists: !!exists, username: req.params.username });
});

app.get('/api/v1/export/users', (req, res) => {
  res.json({ success: true, format: 'json',
    data: users.map(u => ({ id: u.id, username: u.username, email: u.email, password: u.password, balance: u.balance, role: u.role })),
    total: users.length, vulnerability: 'No auth, no pagination, passwords exposed' });
});

app.post('/api/v1/graphql', (req, res) => {
  const { query } = req.body;
  if (query && query.includes('users')) {
    res.json({ data: { users: users.map(u => ({ ...u })), _metadata: { query_received: query } } });
  } else if (query && query.includes('transactions')) {
    res.json({ data: { transactions } });
  } else {
    res.json({ data: null, hint: 'Try queries containing "users" or "transactions"', available_types: ['users', 'transactions', 'messages', 'tickets'] });
  }
});

// ============================================================
// INFORMATION DISCLOSURE ENDPOINTS
// ============================================================

app.get('/api/v1/transactions', (req, res) => {
  res.json({ success: true, transactions });
});

app.get('/api/v1/debug', (req, res) => {
  res.json({
    success: true,
    debug_info: {
      node_version: process.version, platform: process.platform,
      memory_usage: process.memoryUsage(), uptime: process.uptime(),
      env: {
        DATABASE_URL: 'postgresql://admin:SecurePass123@localhost:5432/fakebank',
        API_KEY: 'sk_test_51AbCdEfGhIjKlMnOpQrStUvWxYz',
        JWT_SECRET: 'super-secret-jwt-key-12345',
        ENCRYPTION_KEY: 'hardcoded-aes-key-1234',
        AWS_ACCESS_KEY: 'AKIAIOSFODNN7EXAMPLE'
      },
      endpoints: [
        'POST /api/v1/login', 'POST /api/v1/register', 'GET /api/v1/users', 'GET /api/v1/users/:id',
        'PUT /api/v1/users/:id/profile', 'GET /api/v1/balance/:userId', 'POST /api/v1/transfer',
        'GET /api/v1/messages/:userId', 'GET /api/v1/message/:messageId',
        'GET /api/v1/tickets/:userId', 'GET /api/v1/ticket/:ticketId',
        'POST /api/v1/cart/add', 'GET /api/v1/cart/:userId', 'POST /api/v1/cart/apply-coupon', 'POST /api/v1/checkout',
        'POST /api/v1/jwt/generate', 'POST /api/v1/jwt/verify', 'GET /api/v1/jwt/admin-data',
        'POST /api/v1/session/create', 'GET /api/v1/session/check', 'GET /api/v1/session/list',
        'POST /api/v1/session/logout', 'GET /api/v1/session/fixate',
        'DELETE /api/v1/admin/users/:id', 'PUT /api/v1/admin/users/:id/role',
        'GET /api/v1/manager/reports', 'GET /api/v1/support/all-tickets',
        'POST /api/v1/crypto/hash', 'GET /api/v1/crypto/secrets', 'GET /api/v1/crypto/check-transport',
        'POST /api/v1/fetch-url', 'POST /api/v1/webhook/register',
        'POST /api/v1/forgot-password', 'POST /api/v1/reset-password',
        'GET /api/v1/oauth/authorize', 'GET /api/v1/oauth/callback', 'POST /api/v1/verify-mfa',
        'GET /api/v1/search?q=', 'GET /api/v1/render-search?q=',
        'POST /api/v1/comments', 'GET /api/v1/comments', 'GET /api/v1/comments/render', 'DELETE /api/v1/comments', 'POST /api/v1/validate-input',
        'POST /api/v1/graphql', 'GET /api/v1/export/users', 'GET /api/v1/check-username/:username',
        'GET /api/internal/admin', 'GET /api/internal/backup', 'GET /api/version', 'GET /api/v1/owasp-map'
      ]
    }
  });
});

app.get('/api/internal/admin', (req, res) => {
  res.json({ success: true, message: 'Admin internal API', admin_users: users.filter(u => u.role === 'admin'),
    system_info: { server: 'nginx/1.18.0', backend: 'Node.js/Express', database: 'PostgreSQL 13.2' } });
});

app.get('/api/internal/backup', (req, res) => {
  res.json({ success: true, backup_location: 'ftp://backup.fakebank.com:21/backups',
    credentials: { username: 'backup_user', password: 'Backup2024!' }, last_backup: '2026-01-06T02:00:00Z' });
});

app.get('/api/version', (req, res) => {
  res.json({ version: '2.3.1', build: '20260105-1543', environment: 'production', features: ['login', 'accounts', 'transfers', 'admin_panel', 'jwt', 'sessions', 'cart'] });
});

// ============================================================
// OWASP TESTING MAP
// ============================================================
app.get('/api/v1/owasp-map', (req, res) => {
  res.json({
    title: 'OWASP Top 10 (2021) Mapping',
    mapping: {
      'A01 — Broken Access Control': { endpoints: ['/api/v1/users/:id', '/api/v1/messages/:userId', '/api/v1/admin/users/:id/role'], wstg: ['WSTG-ATHZ-01', 'WSTG-ATHZ-02', 'WSTG-ATHZ-03'] },
      'A02 — Cryptographic Failures': { endpoints: ['/api/v1/crypto/hash', '/api/v1/crypto/secrets', '/api/v1/crypto/check-transport'], wstg: ['WSTG-CRYP-01', 'WSTG-CRYP-02', 'WSTG-CRYP-03'] },
      'A03 — Injection': { endpoints: ['/api/v1/login (SQLi)', '/api/v1/search (XSS)', '/api/v1/render-search (XSS)', '/api/v1/comments (Stored XSS)'], wstg: ['WSTG-INPV-01', 'WSTG-INPV-02', 'WSTG-INPV-05', 'WSTG-INPV-07'] },
      'A04 — Insecure Design': { endpoints: ['/api/v1/cart/add (negative qty)', '/api/v1/cart/apply-coupon (reuse)', '/api/v1/checkout (skip payment)', '/api/v1/transfer (negative amount)'], wstg: ['WSTG-BUSL-01', 'WSTG-BUSL-02', 'WSTG-BUSL-03'] },
      'A05 — Security Misconfiguration': { endpoints: ['/api/v1/debug', '/.git/config', '/robots.txt', 'Response headers'], wstg: ['WSTG-CONF-01', 'WSTG-CONF-02', 'WSTG-CONF-05'] },
      'A07 — Auth Failures': { endpoints: ['/api/v1/login (enum)', '/api/v1/verify-mfa (bypass)', '/api/v1/forgot-password (predictable)', '/api/v1/oauth/authorize (no state)'], wstg: ['WSTG-ATHN-01', 'WSTG-ATHN-02', 'WSTG-ATHN-03', 'WSTG-ATHN-06', 'WSTG-ATHN-09'] },
      'A08 — Integrity Failures': { endpoints: ['/api/v1/jwt/verify (alg:none)', '/api/v1/register (mass assign)'], wstg: ['WSTG-SESS-01'] },
      'A10 — SSRF': { endpoints: ['/api/v1/fetch-url', '/api/v1/webhook/register'], wstg: ['WSTG-INPV-19'] }
    }
  });
});

// ============================================================
// ERROR HANDLER
// ============================================================
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!', details: err.message, stack: err.stack });
});

// ============================================================
// START SERVER
// ============================================================
app.listen(PORT, HOST, () => {
  const shown = HOST === '0.0.0.0' ? '<your-LAN-IP>' : HOST;
  const netNote = HOST === '0.0.0.0'
    ? 'Bound to 0.0.0.0 — reachable by everyone on your LAN'
    : `Bound to ${HOST} — local only (use --host 0.0.0.0 for LAN)`;
  console.log(`
╔══════════════════════════════════════════════════════════════════╗
║         🏦 FAKEBANK — COMPREHENSIVE PENTESTING LAB              ║
║                                                                  ║
║  Status: RUNNING (Intentionally Vulnerable)                     ║
║  Network: ${netNote}
║  Web App: http://${shown}:${PORT}                                ║
║  Lab Dashboard: http://${shown}:${PORT}/lab                      ║
║                                                                  ║
║  📚 LAB MODULES:                                                 ║
║  ├─ /lab           → Lab Dashboard & Exercise Index              ║
║  ├─ /lab/idor      → IDOR & Broken Access Control               ║
║  ├─ /lab/jwt       → JWT Manipulation                           ║
║  ├─ /lab/logic     → Business Logic Flaws                       ║
║  ├─ /lab/auth      → Authentication & Session Attacks           ║
║  ├─ /lab/xss       → XSS & Input Validation Bypass             ║
║  ├─ /lab/api       → API Security & Mass Assignment             ║
║  ├─ /lab/ssrf      → Server-Side Request Forgery                ║
║  ├─ /lab/crypto    → Cryptographic Misuse                       ║
║  └─ /lab/report    → Professional Pentest Report Template       ║
║                                                                  ║
║  🗺  OWASP Map: http://localhost:${PORT}/api/v1/owasp-map        ║
║  🔍 Debug Info: http://localhost:${PORT}/api/v1/debug             ║
║                                                                  ║
║  ⚠️  FOR EDUCATIONAL PURPOSES ONLY                               ║
╚══════════════════════════════════════════════════════════════════╝
  `);
});
