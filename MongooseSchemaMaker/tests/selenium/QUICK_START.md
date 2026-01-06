# Selenium Tests - Quick Start Guide

## 🚀 Running Tests

### Prerequisites
1. Make sure your application is running:
   ```bash
   npm run dev
   ```
   The app should be accessible at http://localhost:5000

2. Open a new terminal window

### Run All Tests
```bash
node tests/selenium/run-all-tests.js
```

### Run Individual Test Suites
```bash
# Test user authentication
node tests/selenium/auth.test.js

# Test admin features
node tests/selenium/admin.test.js

# Test attendee features
node tests/selenium/attendee.test.js

# Test speaker features
node tests/selenium/speaker.test.js
```

## 📊 What Gets Tested

### ✅ Authentication (auth.test.js)
- Signup as attendee, speaker, and admin
- Login with valid credentials
- Error handling for invalid login

### ✅ Admin Features (admin.test.js)
- Create events
- Add sessions
- Manage speakers
- View analytics
- Export registrations

### ✅ Attendee Features (attendee.test.js)
- Browse events
- Register for events
- View tickets with QR codes
- Submit feedback

### ✅ Speaker Features (speaker.test.js)
- Create speaker profile
- Apply to events
- Accept/decline invitations
- Upload materials

## 🎬 Watching Tests Run

Tests are configured to show the browser window by default. You'll see:
- Chrome browser opening
- Automated interactions (typing, clicking, navigating)
- Each test step being executed

## 📸 Screenshots

Failed tests automatically save screenshots to:
```
tests/selenium/screenshots/
```

## ⚙️ Configuration

Edit `tests/selenium/test-utils.js` to customize:
- `BASE_URL` - Application URL (default: http://localhost:5000)
- `TIMEOUT` - Element wait timeout (default: 10000ms)
- Headless mode - Set `createDriver(true)` for headless

## 🐛 Troubleshooting

**Tests fail immediately:**
- Is the application running on port 5000?
- Try: `npm run dev` in a separate terminal

**Element not found errors:**
- The page might be loading slowly
- Increase `TIMEOUT` in test-utils.js

**Chrome version mismatch:**
```bash
npm install chromedriver@latest
```

## 📝 Test Results

Tests output:
- ✓ Green checkmarks for passed tests
- ✗ Red X for failed tests
- Detailed error messages for failures
- Summary with pass/fail counts

## 💡 Tips

1. Run one suite at a time when debugging
2. Watch the browser window to see what's happening
3. Check console output for detailed progress
4. Review screenshots if a test fails
5. Tests use unique emails each run - no cleanup needed

## 🔄 CI/CD Usage

For automated testing pipelines:
```bash
# Start app in background
npm run dev &

# Wait for startup
sleep 10

# Run tests (headless mode)
node tests/selenium/run-all-tests.js

# Cleanup
kill %1
```

That's it! Your Selenium tests are ready to run. 🎉
