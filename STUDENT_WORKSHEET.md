# FakeBank Reconnaissance Lab - Student Worksheet

## Student Name: _________________ Date: _________________

## 🎯 Lab Objectives
By the end of this lab, you will:
1. Discover hidden URLs and pages using various reconnaissance techniques
2. Enumerate API endpoints and test for vulnerabilities
3. Identify security misconfigurations and information disclosure
4. Document findings in a professional security report format

---

## Part 1: Initial Reconnaissance (20 minutes)

### 1.1 Basic Information Gathering

**Task**: Access the main website and gather basic information.

Website URL: http://localhost:3000

1. What information is displayed on the home page?
   ```
   _______________________________________________________________
   ```

2. What pages are linked in the navigation menu?
   ```
   _______________________________________________________________
   ```

3. Check the browser's Developer Tools (F12) → Console tab. What hints do you see?
   ```
   _______________________________________________________________
   _______________________________________________________________
   _______________________________________________________________
   ```

### 1.2 HTTP Header Analysis

**Task**: Examine HTTP response headers for information disclosure.

Command: `curl -I http://localhost:3000`

4. What custom headers did you find? (Look for X- headers)
   ```
   _______________________________________________________________
   _______________________________________________________________
   ```

5. What do these headers reveal about the application?
   ```
   _______________________________________________________________
   ```

---

## Part 2: Hidden Resource Discovery (25 minutes)

### 2.1 Standard Files

**Task**: Check for common files that might reveal information.

6. Access `/robots.txt`. What disallowed paths did you find?
   ```
   Command used: _________________________________________________
   
   Disallowed paths found:
   - ____________________________________________________________
   - ____________________________________________________________
   - ____________________________________________________________
   ```

7. Access `/sitemap.xml`. What pages are listed?
   ```
   Pages found:
   - ____________________________________________________________
   - ____________________________________________________________
   - ____________________________________________________________
   ```

### 2.2 Hidden Pages

8. Try to access the hidden admin panel. What URL did you find?
   ```
   URL: __________________________________________________________
   
   How did you discover it? ______________________________________
   ```

9. What sensitive information is exposed on the admin panel?
   ```
   _______________________________________________________________
   _______________________________________________________________
   _______________________________________________________________
   ```

10. Access the `/backup` page. What credentials did you find?
    ```
    Service: ______________________________________________________
    Username: _____________________________________________________
    Password: _____________________________________________________
    ```

---

## Part 3: API Endpoint Discovery (30 minutes)

### 3.1 Initial API Testing

11. Test the user enumeration endpoint: `GET /api/v1/users`
    ```
    Command: ______________________________________________________
    
    How many users were returned? _________________________________
    
    What sensitive information is exposed? ________________________
    _______________________________________________________________
    ```

12. Test the debug endpoint: `GET /api/v1/debug`
    ```
    What environment variables are exposed? _______________________
    _______________________________________________________________
    
    What API keys or secrets did you find? ________________________
    _______________________________________________________________
    ```

### 3.2 IDOR Testing (Insecure Direct Object Reference)

13. Test accessing different user IDs: `GET /api/v1/users/{id}`
    ```
    Try IDs: 1, 2, 3, 4, 5
    
    Can you access other users' data? Yes / No
    
    What information is returned? _________________________________
    _______________________________________________________________
    ```

14. Test the balance endpoint: `GET /api/v1/balance/{userId}`
    ```
    User ID 1 balance: $__________________________________________
    User ID 2 balance: $__________________________________________
    User ID 3 balance: $__________________________________________
    
    Security Issue: ______________________________________________
    ```

---

## Part 4: Vulnerability Testing (30 minutes)

### 4.1 SQL Injection Testing

15. Test the login endpoint for SQL injection.
    ```
    Endpoint: POST /api/v1/login
    
    Payload tried: ________________________________________________
    
    curl command:
    _______________________________________________________________
    _______________________________________________________________
    
    Result: Success / Failed
    
    If successful, what data was returned? ________________________
    _______________________________________________________________
    ```

### 4.2 Username Enumeration

16. Test for username enumeration on the login page.
    ```
    Test 1 - Valid username, wrong password:
    Username: _____________________________________________________
    Response message: _____________________________________________
    
    Test 2 - Invalid username:
    Username: _____________________________________________________
    Response message: _____________________________________________
    
    Can you determine if a username exists? Yes / No
    Explain: ______________________________________________________
    ```

### 4.3 Authorization Testing

17. Test the money transfer endpoint: `POST /api/v1/transfer`
    ```
    Does it require authentication? Yes / No
    
    Does it require CSRF token? Yes / No
    
    Can you transfer money without logging in? Yes / No
    
    Security implications: ________________________________________
    _______________________________________________________________
    ```

---

## Part 5: Information Disclosure (20 minutes)

### 5.1 Source Code Analysis

18. View the page source of the login page. What credentials are in HTML comments?
    ```
    _______________________________________________________________
    _______________________________________________________________
    ```

19. What JavaScript functions are exposed for debugging?
    ```
    _______________________________________________________________
    _______________________________________________________________
    ```

### 5.2 Git Repository Exposure

20. Try to access `/.git/config`. What information is revealed?
    ```
    Repository URL: _______________________________________________
    Developer email: ______________________________________________
    Any credentials found? Yes / No
    Details: ______________________________________________________
    ```

---

## Part 6: Complete API Mapping (15 minutes)

21. List ALL API endpoints you discovered:

| Endpoint | Method | Authentication Required? | Vulnerability |
|----------|--------|-------------------------|---------------|
| | | | |
| | | | |
| | | | |
| | | | |
| | | | |
| | | | |
| | | | |
| | | | |

---

## Part 7: Security Findings Report (20 minutes)

### 7.1 Critical Vulnerabilities

22. List the top 3 most critical vulnerabilities you found:

**Vulnerability 1:**
- Name: ___________________________________________________________
- Location: _______________________________________________________
- Impact: _________________________________________________________
- Proof of Concept: _______________________________________________

**Vulnerability 2:**
- Name: ___________________________________________________________
- Location: _______________________________________________________
- Impact: _________________________________________________________
- Proof of Concept: _______________________________________________

**Vulnerability 3:**
- Name: ___________________________________________________________
- Location: _______________________________________________________
- Impact: _________________________________________________________
- Proof of Concept: _______________________________________________

### 7.2 Recommendations

23. For each critical vulnerability, provide a remediation recommendation:

**Fix for Vulnerability 1:**
```
___________________________________________________________________
___________________________________________________________________
```

**Fix for Vulnerability 2:**
```
___________________________________________________________________
___________________________________________________________________
```

**Fix for Vulnerability 3:**
```
___________________________________________________________________
___________________________________________________________________
```

---

## Part 8: Tools Used (5 minutes)

24. Which tools did you use in this lab? Check all that apply:

- [ ] Browser Developer Tools
- [ ] curl
- [ ] Postman
- [ ] Burp Suite
- [ ] OWASP ZAP
- [ ] dirb/gobuster
- [ ] nikto
- [ ] Other: ___________________________________________________

25. Which tool was most effective for reconnaissance? Why?
```
___________________________________________________________________
___________________________________________________________________
```

---

## Part 9: Reflection (10 minutes)

26. What was the most surprising vulnerability you discovered?
```
___________________________________________________________________
___________________________________________________________________
```

27. How could an attacker exploit the vulnerabilities you found?
```
___________________________________________________________________
___________________________________________________________________
___________________________________________________________________
```

28. What did you learn about secure web application development?
```
___________________________________________________________________
___________________________________________________________________
___________________________________________________________________
```

---

## Submission Checklist

Before submitting, ensure you have:
- [ ] Completed all sections of the worksheet
- [ ] Documented at least 10 different vulnerabilities
- [ ] Provided proof of concept for critical findings
- [ ] Listed all discovered API endpoints
- [ ] Made security recommendations
- [ ] Reflected on your learning

**Total Vulnerabilities Found: ______**

**Instructor Comments:**
```




```

**Grade: _______ / 100**
