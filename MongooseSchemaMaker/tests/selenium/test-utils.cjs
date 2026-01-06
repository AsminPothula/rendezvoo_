const { Builder, By, until, Key } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
require('chromedriver');

const BASE_URL = process.env.BASE_URL || 'http://localhost:5000';
const TIMEOUT = 10000;

/**
 * Create a new Chrome WebDriver instance
 */
async function createDriver(headless = true) {
  const options = new chrome.Options();
  
  options.setChromeBinaryPath('/nix/store/zi4f80l169xlmivz8vja8wlphq74qqk0-chromium-125.0.6422.141/bin/chromium');
  
  if (headless) {
    options.addArguments('--headless=new');
  }
  
  options.addArguments('--no-sandbox');
  options.addArguments('--disable-dev-shm-usage');
  options.addArguments('--disable-gpu');
  options.addArguments('--window-size=1920,1080');
  options.addArguments('--disable-software-rasterizer');
  options.addArguments('--disable-extensions');
  
  const driver = await new Builder()
    .forBrowser('chrome')
    .setChromeOptions(options)
    .build();
  
  await driver.manage().setTimeouts({ implicit: TIMEOUT });
  
  return driver;
}

/**
 * Wait for an element and return it
 */
async function waitForElement(driver, selector, timeout = TIMEOUT) {
  return await driver.wait(
    until.elementLocated(By.css(selector)),
    timeout,
    `Element not found: ${selector}`
  );
}

/**
 * Wait for element by test ID
 */
async function waitForTestId(driver, testId, timeout = TIMEOUT) {
  return await driver.wait(
    until.elementLocated(By.css(`[data-testid="${testId}"]`)),
    timeout,
    `Element not found: [data-testid="${testId}"]`
  );
}

/**
 * Type text into an input field
 */
async function typeText(driver, selector, text) {
  const element = await waitForElement(driver, selector);
  await element.clear();
  await element.sendKeys(text);
}

/**
 * Click an element
 */
async function clickElement(driver, selector) {
  const element = await waitForElement(driver, selector);
  await element.click();
}

/**
 * Click element by test ID
 */
async function clickTestId(driver, testId) {
  const element = await waitForTestId(driver, testId);
  await element.click();
}

/**
 * Click element using JavaScript (bypasses element blocking)
 */
async function jsClickTestId(driver, testId) {
  const element = await waitForTestId(driver, testId);
  await driver.executeScript('arguments[0].click();', element);
}

/**
 * Get text from an element
 */
async function getElementText(driver, selector) {
  const element = await waitForElement(driver, selector);
  return await element.getText();
}

/**
 * Check if element exists
 */
async function elementExists(driver, selector) {
  try {
    await driver.findElement(By.css(selector));
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * Wait for URL to contain a specific string
 */
async function waitForUrl(driver, urlFragment, timeout = TIMEOUT) {
  await driver.wait(
    until.urlContains(urlFragment),
    timeout,
    `URL does not contain: ${urlFragment}`
  );
}

/**
 * Navigate to a path
 */
async function navigateTo(driver, path) {
  await driver.get(`${BASE_URL}${path}`);
}

/**
 * Take a screenshot
 */
async function takeScreenshot(driver, filename) {
  const screenshot = await driver.takeScreenshot();
  const fs = require('fs');
  fs.writeFileSync(`tests/selenium/screenshots/${filename}.png`, screenshot, 'base64');
}

/**
 * Generate unique email
 */
function generateUniqueEmail(prefix = 'test') {
  const timestamp = Date.now();
  return `${prefix}-${timestamp}@test.com`;
}

/**
 * Wait for a specific amount of time
 */
async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Scroll to element
 */
async function scrollToElement(driver, selector) {
  const element = await waitForElement(driver, selector);
  await driver.executeScript('arguments[0].scrollIntoView(true);', element);
  await sleep(300);
}

/**
 * Select dropdown option using test ID for the specific option
 */
async function selectDropdown(driver, testId, value) {
  // Click to open the dropdown
  const trigger = await waitForTestId(driver, testId);
  await trigger.click();
  await sleep(800);
  
  // Click the specific option using its test ID
  const optionTestId = `select-option-${value}`;
  try {
    await jsClickTestId(driver, optionTestId);
    await sleep(500);
  } catch (e) {
    console.error(`Failed to find option with test ID: ${optionTestId}`);
    throw e;
  }
}

module.exports = {
  BASE_URL,
  TIMEOUT,
  createDriver,
  waitForElement,
  waitForTestId,
  typeText,
  clickElement,
  clickTestId,
  jsClickTestId,
  getElementText,
  elementExists,
  waitForUrl,
  navigateTo,
  takeScreenshot,
  generateUniqueEmail,
  sleep,
  scrollToElement,
  selectDropdown
};
