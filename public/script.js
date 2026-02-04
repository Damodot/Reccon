// Simple client-side JavaScript for FakeBank

// Log reconnaissance hints to console
console.log('%c🔍 RECONNAISSANCE TRAINING LAB', 'color: #2563eb; font-size: 16px; font-weight: bold;');
console.log('%cThis is an intentionally vulnerable application for cybersecurity training.', 'color: #666;');
console.log('\n📚 Discovery Hints:');
console.log('  - Check robots.txt for disallowed paths');
console.log('  - Examine sitemap.xml for all pages');
console.log('  - Look at HTTP response headers');
console.log('  - Try accessing /api/v1/debug');
console.log('  - Search for hidden admin panels');
console.log('  - Test API endpoints with different IDs');
console.log('  - View page source for HTML comments');
console.log('\n🎯 Try these API endpoints:');
console.log('  GET  /api/v1/users - List all users');
console.log('  GET  /api/v1/users/:id - Get user by ID');
console.log('  GET  /api/v1/balance/:userId - Get balance (IDOR)');
console.log('  POST /api/v1/login - Login endpoint');
console.log('  GET  /api/v1/debug - Debug information');
console.log('  GET  /api/v1/transactions - All transactions');
console.log('  POST /api/v1/transfer - Money transfer (no auth)');

// Intentional vulnerability: Expose API helper functions
window.api = {
    baseUrl: '/api/v1',
    
    async getAllUsers() {
        const response = await fetch(`${this.baseUrl}/users`);
        return await response.json();
    },
    
    async getUser(id) {
        const response = await fetch(`${this.baseUrl}/users/${id}`);
        return await response.json();
    },
    
    async getBalance(userId) {
        const response = await fetch(`${this.baseUrl}/balance/${userId}`);
        return await response.json();
    },
    
    async getDebugInfo() {
        const response = await fetch(`${this.baseUrl}/debug`);
        return await response.json();
    },
    
    async login(username, password) {
        const response = await fetch(`${this.baseUrl}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        return await response.json();
    }
};

console.log('\n💡 Use window.api object to make API calls:');
console.log('  api.getAllUsers() - Get all users');
console.log('  api.getUser(1) - Get user by ID');
console.log('  api.getBalance(2) - Get balance for user');
console.log('  api.getDebugInfo() - Get debug information');

// Add some interactive help
window.help = function() {
    console.clear();
    console.log('%c🎓 FAKEBANK RECONNAISSANCE LAB - HELP', 'color: #2563eb; font-size: 18px; font-weight: bold;');
    console.log('\n📖 Student Objectives:');
    console.log('  1. Discover all hidden URLs and pages');
    console.log('  2. Enumerate all API endpoints');
    console.log('  3. Find exposed credentials and secrets');
    console.log('  4. Test for IDOR vulnerabilities');
    console.log('  5. Check for SQL injection vulnerabilities');
    console.log('  6. Identify information disclosure issues');
    console.log('  7. Find the admin panel');
    console.log('  8. Document all security findings');
    
    console.log('\n🛠️ Recommended Tools:');
    console.log('  - Browser Developer Tools (Network tab)');
    console.log('  - curl or Postman for API testing');
    console.log('  - Burp Suite or OWASP ZAP');
    console.log('  - dirb or gobuster for directory enumeration');
    console.log('  - nikto for web server scanning');
    
    console.log('\n🎯 Test Accounts:');
    console.log('  Username: admin | Password: admin123');
    console.log('  Username: test  | Password: test');
    console.log('  Username: john_doe | Password: password123');
    
    console.log('\n💻 Useful Console Commands:');
    console.log('  help() - Show this help message');
    console.log('  api.getAllUsers() - List all users');
    console.log('  api.getDebugInfo() - Get debug info');
};

console.log('\n💡 Type help() for more information');
