const {
  createDriver,
  navigateTo,
  waitForTestId,
  clickTestId,
  jsClickTestId,
  typeText,
  waitForUrl,
  generateUniqueEmail,
  selectDropdown,
  sleep,
  takeScreenshot
} = require('./test-utils.cjs');

async function runTests() {
  const tests = [
    { name: 'Sign up as attendee', fn: async (driver) => {
      await navigateTo(driver, '/signup');
      await takeScreenshot(driver, '01-signup-page');
      const email = generateUniqueEmail('attendee');
      await typeText(driver, '[data-testid="input-firstName"]', 'John');
      await typeText(driver, '[data-testid="input-lastName"]', 'Doe');
      await typeText(driver, '[data-testid="input-email"]', email);
      await typeText(driver, '[data-testid="input-password"]', 'password123');
      await selectDropdown(driver, 'select-role', 'attendee');
      await takeScreenshot(driver, '02-signup-form-filled');
      await jsClickTestId(driver, 'button-signup');
      await sleep(2000);
      await waitForUrl(driver, '/attendee/dashboard');
      await takeScreenshot(driver, '03-attendee-dashboard');
    }},
    { name: 'Sign up as speaker', fn: async (driver) => {
      await navigateTo(driver, '/signup');
      const email = generateUniqueEmail('speaker');
      await typeText(driver, '[data-testid="input-firstName"]', 'Jane');
      await typeText(driver, '[data-testid="input-lastName"]', 'Smith');
      await typeText(driver, '[data-testid="input-email"]', email);
      await typeText(driver, '[data-testid="input-password"]', 'password123');
      await selectDropdown(driver, 'select-role', 'speaker');
      await takeScreenshot(driver, '03b-before-speaker-signup');
      await jsClickTestId(driver, 'button-signup');
      await sleep(2000);
      await waitForUrl(driver, '/speaker/dashboard');
      await takeScreenshot(driver, '04-speaker-dashboard');
    }},
    { name: 'Sign up as admin', fn: async (driver) => {
      await navigateTo(driver, '/signup');
      const email = generateUniqueEmail('admin');
      await typeText(driver, '[data-testid="input-firstName"]', 'Admin');
      await typeText(driver, '[data-testid="input-lastName"]', 'User');
      await typeText(driver, '[data-testid="input-email"]', email);
      await typeText(driver, '[data-testid="input-password"]', 'password123');
      await selectDropdown(driver, 'select-role', 'admin');
      await jsClickTestId(driver, 'button-signup');
      await sleep(2000);
      await waitForUrl(driver, '/admin/events');
      await takeScreenshot(driver, '05-admin-events-page');
    }}
  ];

  const driver = await createDriver(false);
  
  try {
    for (const test of tests) {
      console.log(`\n▶ Running: ${test.name}`);
      try {
        await test.fn(driver);
        console.log(`✓ ${test.name} PASSED`);
      } catch (error) {
        console.error(`✗ ${test.name} FAILED:`, error.message);
        await takeScreenshot(driver, `error-${test.name.replace(/\s+/g, '-')}`);
      }
    }
  } finally {
    await driver.quit();
  }
}

if (require.main === module) {
  runTests().then(() => {
    console.log('\n✓ All authentication tests completed');
    process.exit(0);
  }).catch(error => {
    console.error('Test suite failed:', error);
    process.exit(1);
  });
}

module.exports = { runTests };
