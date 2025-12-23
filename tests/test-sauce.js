const { Builder, By, until } = require('selenium-webdriver');
const assert = require('assert');
const chrome = require('selenium-webdriver/chrome');

describe('SauceDemo - Login & Sort', function () {
  let driver;
  let options;

  const BASE_URL = 'https://www.saucedemo.com/';
  const USERNAME = 'standard_user';
  const PASSWORD = 'secret_sauce';

  it('Sukses Login', async function () {

    //init driver chrome
    options = new chrome.Options();
    options.addArguments('--incognito'); // supaya tidak muncul popup password manager
    options.addArguments('--start-maximized');

    driver = await new Builder()
      .forBrowser('chrome')
      .setChromeOptions(options)
      .build();

    try {
      //open web saucedemo
      await driver.get(BASE_URL);

      //Assertion: cek page title
      const title = await driver.getTitle();
      assert.strictEqual(title, 'Swag Labs');

      //Action: input credential & login
      await driver.wait(until.elementLocated(By.id('user-name')), 10000);
      await driver.findElement(By.css('[data-test="username"]')).sendKeys(USERNAME);
      await driver.findElement(By.xpath('//*[@data-test="password"]')).sendKeys(PASSWORD);
      await driver.findElement(By.className('submit-button btn_action')).click();

      //Wait untuk masuk ke products page
      await driver.wait(until.urlContains('inventory.html'), 10000);

      //Assertion: elemen cart harus muncul untuk pastikan login sukses
      const cartLink = await driver.wait(
        until.elementLocated(By.css('[data-test="shopping-cart-link"]')),
        10000
      );
      await driver.wait(until.elementIsVisible(cartLink), 5000, 'Shopping cart harus tampil');
      assert.ok(await cartLink.isDisplayed(), 'Shopping cart tidak tampil setelah login');

      //Assertion cek text logo
      const logoText = await driver.findElement(By.css('.app_logo')).getText();
      assert.strictEqual(logoText, 'Swag Labs');
    } finally {
      //Close browser
      if (driver) await driver.quit();
    }
  });

  it('Urutkan Produk dari A-Z', async function () {
    this.timeout(120000);

    //Inisiasi driver Chrome
    options = new chrome.Options();
    options.addArguments('--incognito');
    options.addArguments('--start-maximized');

    driver = await new Builder()
      .forBrowser('chrome')
      .setChromeOptions(options)
      .build();

    try {
      //Action: buka website saucedemo
      await driver.get(BASE_URL);

      //Action: input credential & login
      await driver.wait(until.elementLocated(By.id('user-name')), 10000);
      await driver.findElement(By.id('user-name')).sendKeys(USERNAME);
      await driver.findElement(By.id('password')).sendKeys(PASSWORD);
      await driver.findElement(By.id('login-button')).click();

      //wait u/ pastikan product page ready
      await driver.wait(until.urlContains('inventory.html'), 10000);
      await driver.wait(until.elementsLocated(By.css('.inventory_item_name')), 10000);

      //Action: pilih sorting option Produk (A to Z)
      const sortDropdown = await driver.findElement(
        By.css('[data-test="product-sort-container"]')
      );
      await sortDropdown.click();
      await driver.findElement(By.css('option[value="az"]')).click();

      //Action: ambil nama produk
      const els = await driver.findElements(By.css('.inventory_item_name'));
      const names = [];
      for (const el of els) {
        names.push(await el.getText());
      }

      //Assertion: validasi urutan proudk dari A-Z
      const sorted = [...names].sort((a, b) => a.localeCompare(b));
      assert.deepStrictEqual(names, sorted, 'Produk tidak terurut dari A ke Z');
    } finally {
      //Close browser ===
      if (driver) await driver.quit();
    }
  });
});
