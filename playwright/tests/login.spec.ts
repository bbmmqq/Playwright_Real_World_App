import { expect, test } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

const testUsername = process.env.TEST_USERNAME;
const testPassword = process.env.TEST_PASSWORD;

if (!testUsername || !testPassword) {
  throw new Error('Set TEST_USERNAME and TEST_PASSWORD in playwright/.env');
}

test.describe('Login', () => {
  let login: LoginPage;

  test.beforeEach(async ({ page }) => {
    login = new LoginPage(page);
    await login.goto();
  });

  test('LOGIN-01: signs in with valid credentials', async ({ page }) => {
    await login.login(testUsername, testPassword);
    await expect(page).toHaveURL(/\/$/);
  });

  test('LOGIN-02: requires username and password', async () => {
    await test.step('shows an error when username is empty', async () => {
      await login.enterUsername('temporary');
      await login.enterUsername('');
      await login.enterPassword('temporary-password');
      await login.enterPassword('');
      await login.blurPassword();
      await login.expectFieldError('username', 'Username is required');
      await login.expectSubmitDisabled();
    });

    await test.step('keeps sign in disabled when password is empty', async () => {
      await login.enterUsername(testUsername);
      await login.blurPassword();
      await login.expectSubmitDisabled();
    });

    await test.step('shows the username error after username is cleared again', async () => {
      await login.enterUsername('');
      await login.expectFieldError('username', 'Username is required');
      await login.expectSubmitDisabled();
    });
  });

  test('LOGIN-03: rejects invalid username and password combinations', async ({ page }) => {
    for (const [username, password] of [
      ['invalid-user-e2e', 'wrong-password'],
      [testUsername, 'wrong-password'],
      ['invalid-user-e2e', 'wrong-password'],
    ]) {
      await login.enterUsername(username);
      await login.enterPassword(password);
      await login.submit();
      await login.expectError('Username or password is invalid');
      await login.goto();
    }
  });

  test('LOGIN-04: enforces the four-character password minimum', async ({ page }) => {
    await login.enterUsername(testUsername);
    await login.enterPassword('abc');
    await login.blurPassword();
    await login.expectFieldError('password', 'Password must contain at least 4 characters');
    await login.expectSubmitDisabled();

    await login.enterPassword(testPassword);
    await login.expectSubmitEnabled();
    await login.submit();
    await expect(page).toHaveURL(/\/$/);
  });

  test('LOGIN-05: navigates to sign up', async ({ page }) => {
    await login.openSignUp();
    await expect(page).toHaveURL('http://localhost:3000/signup');
    await expect(page.locator('[data-test="signup-title"]')).toHaveText('Sign Up');
  });
});
