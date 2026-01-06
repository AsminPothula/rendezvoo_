const {
  createDriver,
  navigateTo,
  waitForTestId,
  clickTestId,
  typeText,
  waitForUrl,
  generateUniqueEmail,
  selectDropdown,
  sleep,
  elementExists,
  getElementText
} = require('./test-utils.cjs');

async function runAttendeeTests() {
  const driver = await createDriver(false);
  const attendeeEmail = generateUniqueEmail('attendee');
  
  try {
    console.log('\n=== ATTENDEE WORKFLOW TESTS ===\n');
    
    console.log('▶ Test: Attendee signup');
    await navigateTo(driver, '/signup');
    await typeText(driver, '[data-testid="input-firstName"]', 'John');
    await typeText(driver, '[data-testid="input-lastName"]', 'Attendee');
    await typeText(driver, '[data-testid="input-email"]', attendeeEmail);
    await typeText(driver, '[data-testid="input-password"]', 'attendee123');
    await selectDropdown(driver, 'select-role', 'attendee');
    await clickTestId(driver, 'button-signup');
    await sleep(2000);
    await waitForUrl(driver, '/attendee/dashboard');
    console.log('✓ Attendee signup successful\n');
    
    console.log('▶ Test: Navigate to browse events tab');
    await clickTestId(driver, 'tab-browse');
    await sleep(1000);
    console.log('✓ Browse events tab accessible\n');
    
    console.log('▶ Test: Check my events tab');
    await clickTestId(driver, 'tab-my-events');
    await sleep(1000);
    console.log('✓ My events tab loaded\n');
    
    console.log('▶ Test: Check tickets tab');
    await clickTestId(driver, 'tab-tickets');
    await sleep(1000);
    console.log('✓ Tickets tab accessible\n');
    
    console.log('▶ Test: Navigate back to dashboard');
    await navigateTo(driver, '/attendee/dashboard');
    await sleep(1000);
    console.log('✓ Dashboard navigation works\n');
    
    console.log('✓ All attendee tests PASSED');
    
  } catch (error) {
    console.error('✗ Attendee test FAILED:', error.message);
    throw error;
  } finally {
    await driver.quit();
  }
}

if (require.main === module) {
  runAttendeeTests()
    .then(() => {
      console.log('\n✓ Attendee test suite completed successfully');
      process.exit(0);
    })
    .catch(error => {
      console.error('\n✗ Attendee test suite failed');
      process.exit(1);
    });
}

module.exports = { runAttendeeTests };
