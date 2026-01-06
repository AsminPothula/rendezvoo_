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
  elementExists
} = require('./test-utils.cjs');

async function runSpeakerTests() {
  const driver = await createDriver(false);
  const speakerEmail = generateUniqueEmail('speaker');
  
  try {
    console.log('\n=== SPEAKER WORKFLOW TESTS ===\n');
    
    console.log('▶ Test: Speaker signup');
    await navigateTo(driver, '/signup');
    await typeText(driver, '[data-testid="input-firstName"]', 'Jane');
    await typeText(driver, '[data-testid="input-lastName"]', 'Speaker');
    await typeText(driver, '[data-testid="input-email"]', speakerEmail);
    await typeText(driver, '[data-testid="input-password"]', 'speaker123');
    await selectDropdown(driver, 'select-role', 'speaker');
    await clickTestId(driver, 'button-signup');
    await sleep(2000);
    await waitForUrl(driver, '/speaker/dashboard');
    console.log('✓ Speaker signup successful\n');
    
    console.log('▶ Test: Navigate to profile tab');
    await clickTestId(driver, 'tab-profile');
    await sleep(1000);
    console.log('✓ Profile tab accessible\n');
    
    console.log('▶ Test: Navigate to sessions tab');
    await clickTestId(driver, 'tab-sessions');
    await sleep(1000);
    console.log('✓ Sessions tab accessible\n');
    
    console.log('▶ Test: Navigate to applications tab');
    await clickTestId(driver, 'tab-applications');
    await sleep(1000);
    console.log('✓ Applications tab accessible\n');
    
    console.log('▶ Test: Navigate to invitations tab');
    await clickTestId(driver, 'tab-invitations');
    await sleep(1000);
    console.log('✓ Invitations tab accessible\n');
    
    console.log('✓ All speaker tests PASSED');
    
  } catch (error) {
    console.error('✗ Speaker test FAILED:', error.message);
    throw error;
  } finally {
    await driver.quit();
  }
}

if (require.main === module) {
  runSpeakerTests()
    .then(() => {
      console.log('\n✓ Speaker test suite completed successfully');
      process.exit(0);
    })
    .catch(error => {
      console.error('\n✗ Speaker test suite failed');
      process.exit(1);
    });
}

module.exports = { runSpeakerTests };
