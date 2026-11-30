import { expect, test } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

const openLogin = async (page: import('@playwright/test').Page) => {
  const login = new LoginPage(page);
  await login.open();
  return login;
};

test.describe('Login', () => {
  test('LOGIN-01: signs in with valid credentials', async ({ page }) => {
    const login = await openLogin(page);
    await login.login('Heath93', 's3cret');
    await expect(page).toHaveURL(/\/$/);
  });

  test('LOGIN-02: requires username and password', async ({ page }) => {
    const login = await openLogin(page);
    await login.enterUsername('temporary');
    await login.enterUsername('');
    await login.enterPassword('s3cret');
    await login.enterPassword('');
    await login.blurPassword();
    await login.expectFieldError('username', 'Username is required');
    await login.expectFieldError('password', 'Enter your password');
    await login.expectSubmitDisabled();

    await login.enterUsername('Heath93');
    await login.blurPassword();
    await login.expectFieldError('password', 'Enter your password');
    await login.expectSubmitDisabled();

    await login.enterUsername('');
    await login.expectFieldError('username', 'Username is required');
    await login.expectSubmitDisabled();
  });

  test('LOGIN-03: rejects invalid username and password combinations', async ({ page }) => {
    const login = await openLogin(page);
    for (const [username, password] of [
      ['invalid-user-e2e', 's3cret'],
      ['Heath93', 'wrong-password'],
      ['invalid-user-e2e', 'wrong-password'],
    ]) {
      await login.enterUsername(username);
      await login.enterPassword(password);
      await login.submit();
      await login.expectError('Username or password is invalid');
      await login.open();
    }
  });

  test('LOGIN-04: enforces the four-character password minimum', async ({ page }) => {
    const login = await openLogin(page);
    await login.enterUsername('Heath93');
    await login.enterPassword('abc');
    await login.blurPassword();
    await login.expectFieldError('password', 'Password must contain at least 4 characters');
    await login.expectSubmitDisabled();

    await login.enterPassword('s3cret');
    await login.expectSubmitEnabled();
    await login.submit();
    await expect(page).toHaveURL(/\/$/);
  });

  test('LOGIN-05: navigates to sign up', async ({ page }) => {
    const login = await openLogin(page);
    await login.openSignUp();
    await expect(page).toHaveURL('http://localhost:3000/signup');
    await expect(page.locator('[data-test="signup-title"]')).toHaveText('Sign Up');
  });
});
