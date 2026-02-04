#!/bin/bash

# Admin Panel Discovery Script
# This demonstrates how to find hidden admin panels without hints

TARGET="http://localhost:3000"
echo "═══════════════════════════════════════════════════"
echo "🔍 ADMIN PANEL DISCOVERY SCRIPT"
echo "Target: $TARGET"
echo "═══════════════════════════════════════════════════"
echo ""

# Method 1: Check robots.txt
echo "📋 Method 1: Checking robots.txt..."
curl -s "$TARGET/robots.txt" | grep -i "admin\|secret\|panel" && echo "✅ Found admin references in robots.txt!" || echo "❌ Nothing in robots.txt"
echo ""

# Method 2: Check HTTP headers
echo "🔍 Method 2: Checking HTTP headers..."
curl -sI "$TARGET" | grep -i "x-.*admin\|x-.*panel\|x-.*secret" && echo "✅ Found admin info in headers!" || echo "❌ Nothing in headers"
echo ""

# Method 3: Check sitemap.xml
echo "🗺️  Method 3: Checking sitemap.xml..."
curl -s "$TARGET/sitemap.xml" | grep -i "admin\|secret\|panel" && echo "✅ Found admin URL in sitemap!" || echo "❌ Nothing in sitemap"
echo ""

# Method 4: Check common admin URLs
echo "🎯 Method 4: Testing common admin URLs..."
ADMIN_URLS=(
  "/admin"
  "/administrator"
  "/admin-panel"
  "/adminpanel"
  "/admin_panel"
  "/control-panel"
  "/cp"
  "/dashboard"
  "/manage"
  "/panel"
  "/admin-secret-panel-2024"
  "/admin-2024"
  "/admin-secret-2024"
)

for url in "${ADMIN_URLS[@]}"; do
  status=$(curl -sI "$TARGET$url" | head -n 1 | cut -d' ' -f2)
  if [ "$status" = "200" ] || [ "$status" = "302" ] || [ "$status" = "301" ]; then
    echo "✅ FOUND: $url (HTTP $status)"
  fi
done
echo ""

# Method 5: Check JavaScript files
echo "📜 Method 5: Searching JavaScript files..."
curl -s "$TARGET/script.js" | grep -io "\/[a-z-]*admin[a-z-]*" | sort -u && echo "✅ Found admin references in JS!" || echo "❌ Nothing in JS files"
echo ""

# Method 6: Check HTML source
echo "📄 Method 6: Searching HTML source..."
curl -s "$TARGET" | grep -io "href=[\"'][^\"']*admin[^\"']*[\"']" && echo "✅ Found admin links in HTML!" || echo "❌ Nothing in HTML"
echo ""

# Method 7: Check .git exposure
echo "🔐 Method 7: Checking for exposed .git..."
curl -sI "$TARGET/.git/config" | head -n 1 | grep "200" && echo "✅ .git directory exposed!" || echo "❌ .git not accessible"
echo ""

# Method 8: Try year-based patterns
echo "📅 Method 8: Testing year-based patterns..."
CURRENT_YEAR=$(date +%Y)
for year in $CURRENT_YEAR $(($CURRENT_YEAR-1)) $(($CURRENT_YEAR-2)); do
  status=$(curl -sI "$TARGET/admin-panel-$year" | head -n 1 | cut -d' ' -f2)
  [ "$status" = "200" ] && echo "✅ FOUND: /admin-panel-$year"
  
  status=$(curl -sI "$TARGET/admin-secret-panel-$year" | head -n 1 | cut -d' ' -f2)
  [ "$status" = "200" ] && echo "✅ FOUND: /admin-secret-panel-$year"
done
echo ""

echo "═══════════════════════════════════════════════════"
echo "🎉 DISCOVERY COMPLETE"
echo "═══════════════════════════════════════════════════"
