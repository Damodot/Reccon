# Quick Start Guide - FakeBank Reconnaissance Lab

## 🚀 Getting Started in 3 Steps

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Start the Server
```bash
npm start
```

### Step 3: Access the Lab
Open your browser to: **http://localhost:3000**

---

## ✅ Quick Verification

After starting the server, test these URLs to confirm everything is working:

1. **Main Site**: http://localhost:3000
2. **Login Page**: http://localhost:3000/login
3. **API Test**: http://localhost:3000/api/v1/users
4. **Robots File**: http://localhost:3000/robots.txt

If all URLs load, you're ready to begin! 🎉

---

## 🎯 Quick Discovery Hints

### For Students Starting Out

1. **Check the browser console** (F12) - There are helpful hints there
2. **Always check** `robots.txt` and `sitemap.xml` first
3. **Look at HTTP headers** using: `curl -I http://localhost:3000`
4. **Read HTML source code** - Developers leave comments!
5. **Try the debug endpoint**: `/api/v1/debug`

### Test Credentials
- Username: `admin` / Password: `admin123`
- Username: `test` / Password: `test`

---

## 🛠️ Essential Commands

```bash
# See all users (no auth required!)
curl http://localhost:3000/api/v1/users

# Check debug information
curl http://localhost:3000/api/v1/debug

# Test login
curl -X POST http://localhost:3000/api/v1/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'

# Check HTTP headers
curl -I http://localhost:3000

# Get robots.txt
curl http://localhost:3000/robots.txt
```

---

## ⚠️ Important Notes

- **This is intentionally vulnerable** - DO NOT deploy to a public server
- **Use only in isolated lab environments** for training
- **All vulnerabilities are for educational purposes**

---

## 📚 Files Overview

- `server.js` - Main application server with all APIs
- `public/` - Web pages (index, login, accounts, admin, backup)
- `STUDENT_WORKSHEET.md` - Guided lab exercises
- `TEACHER_ANSWER_KEY.md` - Complete solutions (keep confidential!)
- `README.md` - Full documentation

---

## 🔧 Troubleshooting

**Port 3000 already in use?**
```bash
# Edit .env file and change PORT to different number
# Or kill the process using port 3000
lsof -ti:3000 | xargs kill -9
```

**Dependencies not installing?**
```bash
# Clear npm cache and try again
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

---

## 💡 Quick Tips for Teachers

1. **Walk through** the first hidden URL together (robots.txt)
2. **Demonstrate** one API call with curl
3. **Let students explore** independently after initial guidance
4. **Review findings** as a class at the end
5. **Use the worksheet** to keep students on track

---

## 📖 Learning Path

1. **Start**: Home page and basic navigation (10 min)
2. **Discover**: Hidden pages via robots.txt (15 min)
3. **Enumerate**: API endpoints and test them (30 min)
4. **Test**: Vulnerabilities like SQL injection (30 min)
5. **Document**: Findings in the worksheet (30 min)
6. **Present**: Share discoveries with class (15 min)

**Total Time**: ~2.5 hours

---

## 🎓 Success Criteria

Students should find at least:
- ✅ 3 hidden pages
- ✅ 5+ API endpoints
- ✅ 5+ vulnerabilities
- ✅ Multiple credential exposures

---

## 🆘 Need Help?

Check the full README.md for:
- Complete tool recommendations
- Detailed vulnerability explanations
- Step-by-step teaching guide
- Extended activities

---

**Ready to begin? Start the server and happy hacking! 🔐**
