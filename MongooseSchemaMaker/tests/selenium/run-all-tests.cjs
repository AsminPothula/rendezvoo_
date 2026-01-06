const { runTests: runAuthTests } = require('./auth.test.cjs');
const { runAdminTests } = require('./admin.test.cjs');
const { runAttendeeTests } = require('./attendee.test.cjs');
const { runSpeakerTests } = require('./speaker.test.cjs');

async function runAllTests() {
  console.log('\n╔═══════════════════════════════════════════╗');
  console.log('║   Event Management Platform - Selenium   ║');
  console.log('║            Test Suite Runner             ║');
  console.log('╚═══════════════════════════════════════════╝\n');
  
  const testSuites = [
    { name: 'Authentication Tests', fn: runAuthTests },
    { name: 'Admin Workflow Tests', fn: runAdminTests },
    { name: 'Attendee Workflow Tests', fn: runAttendeeTests },
    { name: 'Speaker Workflow Tests', fn: runSpeakerTests }
  ];
  
  let passed = 0;
  let failed = 0;
  
  for (const suite of testSuites) {
    console.log(`\n${'='.repeat(50)}`);
    console.log(`Running: ${suite.name}`);
    console.log('='.repeat(50));
    
    try {
      await suite.fn();
      passed++;
      console.log(`\n✓ ${suite.name} PASSED`);
    } catch (error) {
      failed++;
      console.error(`\n✗ ${suite.name} FAILED`);
      console.error(`Error: ${error.message}`);
    }
  }
  
  console.log('\n' + '='.repeat(50));
  console.log('TEST SUMMARY');
  console.log('='.repeat(50));
  console.log(`Total Suites: ${testSuites.length}`);
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  console.log('='.repeat(50) + '\n');
  
  if (failed > 0) {
    console.error('❌ Some tests failed');
    process.exit(1);
  } else {
    console.log('✅ All tests passed!');
    process.exit(0);
  }
}

if (require.main === module) {
  runAllTests().catch(error => {
    console.error('Fatal error running test suite:', error);
    process.exit(1);
  });
}

module.exports = { runAllTests };
