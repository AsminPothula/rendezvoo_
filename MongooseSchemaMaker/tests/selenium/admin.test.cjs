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
  getElementText,
  elementExists
} = require('./test-utils.cjs');

async function runAdminTests() {
  const driver = await createDriver(false);
  const adminEmail = generateUniqueEmail('admin');
  
  try {
    console.log('\n=== ADMIN WORKFLOW TESTS ===\n');
    
    console.log('▶ Test: Admin signup and login');
    await navigateTo(driver, '/signup');
    await typeText(driver, '[data-testid="input-firstName"]', 'Admin');
    await typeText(driver, '[data-testid="input-lastName"]', 'Test');
    await typeText(driver, '[data-testid="input-email"]', adminEmail);
    await typeText(driver, '[data-testid="input-password"]', 'admin123');
    await selectDropdown(driver, 'select-role', 'admin');
    await clickTestId(driver, 'button-signup');
    await sleep(2000);
    await waitForUrl(driver, '/admin/events');
    console.log('✓ Admin signup successful\n');
    
    console.log('▶ Test: Create new event');
    await clickTestId(driver, 'button-create-event');
    await sleep(1000);
    
    await typeText(driver, '[data-testid="input-title"]', 'Tech Conference 2025');
    await typeText(driver, '[data-testid="input-description"]', 'A premier technology conference');
    await typeText(driver, '[data-testid="input-date"]', '2025-12-31');
    await typeText(driver, '[data-testid="input-venue"]', 'Convention Center');
    await typeText(driver, '[data-testid="input-capacity"]', '500');
    
    await clickTestId(driver, 'button-save-event');
    await sleep(2000);
    await waitForUrl(driver, '/admin/events');
    console.log('✓ Event created successfully\n');
    
    console.log('▶ Test: View created event');
    const eventExists = await elementExists(driver, '[data-testid^="card-event-"]');
    if (!eventExists) {
      throw new Error('Created event not found in list');
    }
    console.log('✓ Event appears in events list\n');
    
    console.log('▶ Test: Navigate to event details');
    await clickTestId(driver, 'button-manage-' + await getEventId(driver));
    await sleep(1000);
    console.log('✓ Navigated to event management page\n');
    
    console.log('▶ Test: Add session to event');
    await clickTestId(driver, 'tab-sessions');
    await sleep(500);
    await clickTestId(driver, 'button-add-session');
    await sleep(1000);
    
    await typeText(driver, '[data-testid="input-session-title"]', 'Keynote: Future of AI');
    await typeText(driver, '[data-testid="input-session-time"]', '2025-12-31T09:00');
    await typeText(driver, '[data-testid="input-session-room"]', 'Main Hall');
    await clickTestId(driver, 'button-submit-session');
    await sleep(2000);
    console.log('✓ Session added successfully\n');
    
    console.log('▶ Test: View registrations tab');
    await clickTestId(driver, 'tab-registrations');
    await sleep(500);
    console.log('✓ Registrations tab loaded\n');
    
    console.log('▶ Test: Navigate to analytics');
    await navigateTo(driver, '/admin/analytics');
    await sleep(2000);
    const analyticsVisible = await elementExists(driver, 'h1');
    if (!analyticsVisible) {
      throw new Error('Analytics page not loaded');
    }
    console.log('✓ Analytics page accessible\n');
    
    console.log('✓ All admin tests PASSED');
    
  } catch (error) {
    console.error('✗ Admin test FAILED:', error.message);
    throw error;
  } finally {
    await driver.quit();
  }
}

async function getEventId(driver) {
  const manageButton = await driver.findElement({ css: '[data-testid^="button-manage-"]' });
  const testId = await manageButton.getAttribute('data-testid');
  return testId.replace('button-manage-', '');
}

if (require.main === module) {
  runAdminTests()
    .then(() => {
      console.log('\n✓ Admin test suite completed successfully');
      process.exit(0);
    })
    .catch(error => {
      console.error('\n✗ Admin test suite failed');
      process.exit(1);
    });
}

module.exports = { runAdminTests };
