# Selenium Test Suite

Comprehensive Selenium WebDriver tests for the Event Management Platform.

## 📋 Prerequisites

- Node.js installed
- Chrome browser installed
- Application running on `http://localhost:5000` (or set `BASE_URL` environment variable)

## 🚀 Installation

Packages are already installed via npm:
- `selenium-webdriver` - Selenium WebDriver for Node.js
- `chromedriver` - ChromeDriver for Chrome automation

## 📁 Test Structure

```
tests/selenium/
├── test-utils.js          # Shared utilities and helper functions
├── auth.test.js           # Authentication tests (signup, login)
├── admin.test.js          # Admin workflow tests
├── attendee.test.js       # Attendee workflow tests
├── speaker.test.js        # Speaker workflow tests
├── run-all-tests.js       # Main test runner
├── screenshots/           # Test screenshots directory
└── README.md             # This file
```

## 🏃 Running Tests

### Run All Tests
```bash
node tests/selenium/run-all-tests.js
```

### Run Individual Test Suites
```bash
# Authentication tests
node tests/selenium/auth.test.js

# Admin workflow tests
node tests/selenium/admin.test.js

# Attendee workflow tests
node tests/selenium/attendee.test.js

# Speaker workflow tests
node tests/selenium/speaker.test.js
```

### Headless Mode

Tests run in headless mode by default. To see the browser:
- Edit the test file
- Change `createDriver(false)` to `createDriver(false)` (already set to visible mode)

Or in `test-utils.js`, modify the `headless` parameter default.

## 🧪 Test Coverage

### Authentication Tests (`auth.test.js`)
- ✅ Sign up as attendee
- ✅ Sign up as speaker  
- ✅ Sign up as admin
- ✅ Login with valid credentials
- ✅ Error handling for invalid credentials

### Admin Tests (`admin.test.js`)
- ✅ Admin signup and login
- ✅ Create new event
- ✅ View created event in list
- ✅ Navigate to event management page
- ✅ Add session to event
- ✅ View registrations
- ✅ Access analytics dashboard

### Attendee Tests (`attendee.test.js`)
- ✅ Attendee signup
- ✅ Navigate dashboard tabs
- ✅ Browse events
- ✅ View my events
- ✅ View tickets

### Speaker Tests (`speaker.test.js`)
- ✅ Speaker signup
- ✅ Access profile tab
- ✅ View sessions
- ✅ View applications
- ✅ Access messages

## 🔧 Configuration

### Environment Variables
```bash
# Base URL for the application
export BASE_URL=http://localhost:5000

# Timeout for element waits (milliseconds)
export TIMEOUT=10000
```

### Browser Options

Tests are configured with the following Chrome options:
- `--headless` - Run without UI (configurable)
- `--no-sandbox` - Required for some environments
- `--disable-dev-shm-usage` - Prevents memory issues
- `--window-size=1920,1080` - Standard desktop resolution

## 📸 Screenshots

Screenshots are automatically saved to `tests/selenium/screenshots/` when using the `takeScreenshot()` utility.

Example:
```javascript
await takeScreenshot(driver, 'test-name');
```

## 🛠️ Utilities (`test-utils.js`)

### Driver Management
- `createDriver(headless)` - Create Chrome WebDriver instance
- `navigateTo(driver, path)` - Navigate to application path

### Element Interactions
- `waitForElement(driver, selector)` - Wait for CSS selector
- `waitForTestId(driver, testId)` - Wait for data-testid attribute
- `typeText(driver, selector, text)` - Type into input field
- `clickElement(driver, selector)` - Click element by selector
- `clickTestId(driver, testId)` - Click element by test ID
- `selectDropdown(driver, testId, value)` - Select dropdown option

### Assertions & Checks
- `elementExists(driver, selector)` - Check if element exists
- `getElementText(driver, selector)` - Get element text content
- `waitForUrl(driver, urlFragment)` - Wait for URL to contain string

### Helpers
- `generateUniqueEmail(prefix)` - Generate unique test email
- `sleep(ms)` - Wait for specified milliseconds
- `scrollToElement(driver, selector)` - Scroll element into view
- `takeScreenshot(driver, filename)` - Save screenshot

## 📝 Writing New Tests

Example test structure:
```javascript
const { createDriver, navigateTo, clickTestId } = require('./test-utils');

async function myTest() {
  const driver = await createDriver(false);
  
  try {
    console.log('▶ Test: My feature');
    
    await navigateTo(driver, '/my-page');
    await clickTestId(driver, 'my-button');
    
    console.log('✓ Test passed');
  } catch (error) {
    console.error('✗ Test failed:', error.message);
    throw error;
  } finally {
    await driver.quit();
  }
}

myTest();
```

## 🐛 Troubleshooting

### Chrome/ChromeDriver Version Mismatch
```bash
npm install chromedriver@latest
```

### Port Already in Use
Make sure the application is running on the correct port (default: 5000)

### Element Not Found
- Check if `data-testid` attributes are present
- Increase timeout in `test-utils.js`
- Use `sleep()` before interacting with dynamic elements

### Headless Mode Issues
Some features (like file uploads) may behave differently in headless mode. Set `headless: false` to debug.

## 📊 Test Reports

Test output includes:
- ✓ Green checkmarks for passed tests
- ✗ Red X for failed tests
- Detailed error messages
- Test suite summary with pass/fail counts

## 🔄 CI/CD Integration

To run tests in CI/CD pipelines:

```bash
# Install dependencies
npm install

# Start application in background
npm run dev &

# Wait for server to start
sleep 10

# Run tests
node tests/selenium/run-all-tests.js

# Kill background process
kill %1
```

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Review test output for detailed error messages
3. Enable visible mode to see browser interactions

## 🎯 Best Practices

1. **Use data-testid** - Always prefer `data-testid` over CSS selectors
2. **Add waits** - Use explicit waits instead of fixed sleeps when possible
3. **Clean up** - Always call `driver.quit()` in `finally` block
4. **Unique emails** - Use `generateUniqueEmail()` to avoid conflicts
5. **Screenshots** - Capture screenshots for debugging failures
6. **Descriptive logs** - Add console.log statements to track test progress
