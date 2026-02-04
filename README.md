# FakeBank Reconnaissance Lab 🏦

## Overview
This is an **intentionally vulnerable** web application designed for teaching cybersecurity reconnaissance techniques. It simulates a fake banking application with multiple security vulnerabilities for students to discover.

## ⚠️ IMPORTANT WARNING
**THIS APPLICATION IS INTENTIONALLY INSECURE!**
- **DO NOT** deploy this to a public server
- **DO NOT** use any of these patterns in production code
- **ONLY** use in isolated lab environments for training purposes

## 🎯 Learning Objectives

Students will learn to:
1. **Information Gathering**: Discover hidden URLs, pages, and endpoints
2. **Reconnaissance Techniques**: Use various tools to enumerate web resources
3. **API Discovery**: Find and test API endpoints
4. **Vulnerability Identification**: Identify common web vulnerabilities
5. **Security Analysis**: Document findings and recommend fixes

## 🚀 Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- A web browser
- Terminal/Command line access

### Installation

1. **Navigate to the project directory**:
   ```bash
   cd "/Users/mac/Documents/Web Dev/Cybersecurity Teach/Level Four Recconaissance"
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the server**:
   ```bash
   npm start
   ```

4. **Access the application**:
   - Web App: http://localhost:3000
   - API Base: http://localhost:3000/api/v1

## 📚 Lab Structure

### Web Pages (3 Main Pages)
1. **Home Page** (`/`) - Landing page with bank information
2. **Login Page** (`/login`) - Authentication page with intentional vulnerabilities
3. **Accounts Page** (`/accounts`) - User dashboard with account information

### Hidden Pages (To Be Discovered)
- `/admin-secret-panel-2024` - Hidden admin panel
- `/backup` - Backup system page
- `/robots.txt` - Robots file with hints
- `/sitemap.xml` - Sitemap with all pages
- `/.git/config` - Exposed git configuration

### Vulnerable API Endpoints

#### Public APIs (No Authentication Required)
- `GET /api/v1/users` - Lists all users (with passwords!)
- `GET /api/v1/users/:id` - Get user by ID (IDOR vulnerability)
- `GET /api/v1/balance/:userId` - Check any user's balance (IDOR)
- `GET /api/v1/transactions` - View all transactions
- `GET /api/v1/debug` - Debug endpoint exposing system info
- `GET /api/version` - Version information
- `POST /api/v1/login` - Login (SQL injection vulnerable)
- `POST /api/v1/transfer` - Transfer money (no auth/CSRF)
- `GET /api/v1/search?q=` - Search users (injection vulnerable)

#### Internal APIs (Should Be Hidden)
- `GET /api/internal/admin` - Admin information
- `GET /api/internal/backup` - Backup credentials

## 🎓 Student Discovery Challenges

### Challenge 1: Reconnaissance
- [ ] Find all hidden pages and URLs
- [ ] Discover the admin panel
- [ ] Locate the robots.txt file
- [ ] Find the sitemap.xml
- [ ] Check for exposed .git directory

### Challenge 2: API Enumeration
- [ ] Discover all API endpoints
- [ ] Test the /api/v1/debug endpoint
- [ ] Find internal API routes
- [ ] Enumerate user IDs

### Challenge 3: Vulnerability Testing
- [ ] Test for SQL injection on login
- [ ] Exploit IDOR vulnerabilities
- [ ] Find exposed credentials
- [ ] Test for authentication bypass
- [ ] Check for username enumeration

### Challenge 4: Information Disclosure
- [ ] Find credentials in HTML comments
- [ ] Discover API keys in debug endpoints
- [ ] Locate database connection strings
- [ ] Find exposed passwords
- [ ] Check HTTP headers for information

## 🔑 Test Credentials

For testing purposes, use these credentials:

| Username | Password | Role |
|----------|----------|------|
| admin | admin123 | admin |
| john_doe | password123 | user |
| jane_smith | jane2024 | user |
| test | test | user |

## 🛠️ Recommended Tools for Students

### Browser-Based Tools
- Browser Developer Tools (F12)
- Network Tab for API monitoring
- Console for JavaScript debugging

### Command-Line Tools
- `curl` - Make HTTP requests
- `wget` - Download files and spider websites
- `nikto` - Web vulnerability scanner
- `dirb` or `gobuster` - Directory enumeration
- `nmap` - Port scanning

### GUI Tools
- Burp Suite Community Edition
- OWASP ZAP
- Postman or Insomnia (API testing)

## 🔍 Hints for Students

### Finding Hidden URLs
```bash
# Check robots.txt
curl http://localhost:3000/robots.txt

# Check sitemap
curl http://localhost:3000/sitemap.xml

# Look for .git
curl http://localhost:3000/.git/config

# Check HTTP headers
curl -I http://localhost:3000
```

### API Testing Examples
```bash
# List all users
curl http://localhost:3000/api/v1/users

# Get specific user (IDOR)
curl http://localhost:3000/api/v1/users/1

# Check balance (IDOR)
curl http://localhost:3000/api/v1/balance/2

# Debug information
curl http://localhost:3000/api/v1/debug

# SQL Injection test
curl -X POST http://localhost:3000/api/v1/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin'"'"' OR '"'"'1'"'"'='"'"'1","password":"anything"}'
```

## 🎯 Vulnerabilities Included

### 1. **Information Disclosure**
- Credentials in HTML comments
- Debug endpoints exposing system info
- Verbose error messages with stack traces
- Server version in HTTP headers
- Database credentials exposed

### 2. **Broken Authentication**
- No rate limiting on login
- Weak passwords accepted
- Username enumeration possible
- SQL injection on login form
- No session management

### 3. **IDOR (Insecure Direct Object Reference)**
- Access any user's data by changing ID
- View anyone's balance
- No authorization checks

### 4. **Missing Access Control**
- Admin panel accessible without auth
- API endpoints require no authentication
- Internal APIs publicly accessible

### 5. **CSRF (Cross-Site Request Forgery)**
- Money transfer with no CSRF token
- No origin validation

### 6. **Security Misconfiguration**
- Exposed .git directory
- robots.txt reveals hidden paths
- Default credentials work
- Debug mode enabled in production

## 📖 Teaching Guide

### Session 1: Introduction (30 minutes)
1. Explain reconnaissance in cybersecurity
2. Introduce the lab environment
3. Demonstrate basic browser tools
4. Show how to read robots.txt

### Session 2: Manual Discovery (45 minutes)
1. Guide students through finding hidden pages
2. Teach HTTP header analysis
3. Demonstrate API endpoint discovery
4. Practice with curl commands

### Session 3: Tool-Based Enumeration (45 minutes)
1. Introduce directory enumeration tools
2. Demonstrate Burp Suite/ZAP
3. Practice with nikto scanning
4. Teach API fuzzing

### Session 4: Vulnerability Testing (60 minutes)
1. Test for IDOR vulnerabilities
2. Attempt SQL injection
3. Test authentication bypass
4. Document all findings

### Session 5: Reporting (30 minutes)
1. Create vulnerability reports
2. Prioritize findings by severity
3. Recommend security fixes
4. Present findings to class

## 🔧 Stopping the Server

Press `Ctrl+C` in the terminal where the server is running.

## 📝 Assessment Criteria

Students should be able to:
- [ ] Identify at least 10 different vulnerabilities
- [ ] Document findings with evidence (screenshots, commands)
- [ ] Explain the security impact of each finding
- [ ] Recommend appropriate fixes
- [ ] Demonstrate proper use of reconnaissance tools

## 🌟 Extension Activities

### Advanced Challenges
1. Write a Python script to enumerate all user IDs
2. Create a proof-of-concept exploit for SQL injection
3. Develop a security checklist for web applications
4. Build an automated scanner for these vulnerabilities

### Remediation Exercise
Have students fork the code and fix the vulnerabilities:
1. Add proper authentication
2. Implement authorization checks
3. Remove information disclosure
4. Add rate limiting
5. Sanitize inputs
6. Implement CSRF protection

## 📚 Additional Resources

- OWASP Top 10: https://owasp.org/www-project-top-ten/
- Web Security Academy: https://portswigger.net/web-security
- HackerOne Hacker101: https://www.hacker101.com/
- SANS Cyber Aces: https://www.cyberaces.org/

## 📄 License

This project is for educational purposes only. Use at your own risk in isolated lab environments.

## 🤝 Support

For questions about using this lab in your classroom, create an issue or contact the instructor.

---

**Remember: This is a training environment. Never deploy this to production!** 🛡️
