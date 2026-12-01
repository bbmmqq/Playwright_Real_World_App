import { expect, test } from '@playwright/test';
import { SignUpDetails, SignUpPage } from '../pages/SignUpPage';
import { LoginPage } from '../pages/LoginPage';

const testUsername = process.env.TEST_USERNAME;
const testPassword = process.env.TEST_PASSWORD;
const testFirstName = process.env.TEST_FIRST_NAME;
const testLastName = process.env.TEST_LAST_NAME;

if (!testUsername || !testPassword || !testFirstName || !testLastName) {
  throw new Error('Set TEST_USERNAME, TEST_PASSWORD, TEST_FIRST_NAME, and TEST_LAST_NAME in playwright/.env');
}

const uniqueUsername = (prefix: string) => `${prefix}${Date.now()}${Math.floor(Math.random() * 1000)}`;

const validDetails = (username = uniqueUsername('pw')): SignUpDetails => ({
  firstName: testFirstName,
  lastName: testLastName,
  username,
  password: testPassword,
  confirmPassword: testPassword,
});

test.describe('Sign up', () => {
  let signUp: SignUpPage;

  test.beforeEach(async ({ page }) => {
    signUp = new SignUpPage(page);
    await signUp.goto();
  });

  test('SIGNUP-01: creates an account with valid registration details', async ({ page }) => {
    await signUp.fillForm(validDetails());
    await signUp.expectSubmitEnabled();
    await signUp.submit();
    await expect(page).toHaveURL(/\/signin$/);
  });

  test('SIGNUP-02: requires every registration field', async ({ page }) => {
    const details = validDetails();
    await signUp.fillForm(details);

    const requiredErrors: [keyof SignUpDetails, string][] = [
      ['firstName', 'First Name is required'],
      ['lastName', 'Last Name is required'],
      ['username', 'Username is required'],
      ['password', 'Enter your password'],
      ['confirmPassword', 'Confirm your password'],
    ];

    for (const [field, message] of requiredErrors) {
      await signUp.fillField(field, '');
      await signUp.pageLocator(field).blur();
      await signUp.expectFieldError(field, message);
      await signUp.expectSubmitDisabled();
      await signUp.fillField(field, details[field]);
    }

    for (const [field, message] of requiredErrors) {
      await signUp.fillField(field, '');
      await signUp.pageLocator(field).blur();
      await signUp.expectFieldError(field, message);
    }
    await signUp.expectSubmitDisabled();
  });

  test('SIGNUP-03: accepts a four-character password at the minimum boundary', async ({ page }) => {
    await signUp.fillField('firstName', 'Four');
    await signUp.fillField('lastName', 'Chars');
    await signUp.fillField('username', uniqueUsername('min'));
    await signUp.fillField('password', 'abc');
    await signUp.fillField('confirmPassword', 'abc');
    await signUp.expectFieldError('password', 'Password must contain at least 4 characters');
    await signUp.expectSubmitDisabled();

    await signUp.fillField('password', 'abcd');
    await signUp.fillField('confirmPassword', 'abcd');
    await signUp.expectSubmitEnabled();
    await signUp.submit();
    await expect(page).toHaveURL(/\/signin$/);
  });

  test('SIGNUP-04: rejects mismatched passwords', async ({ page }) => {
    await signUp.fillForm({ ...validDetails(), password: testPassword, confirmPassword: 'different' });
    await signUp.pageLocator('confirmPassword').blur();
    await signUp.expectFieldError('confirmPassword', 'Password does not match');
    await signUp.expectSubmitDisabled();
  });

  test('SIGNUP-05: rejects an already registered username', async ({ page }) => {
    await signUp.fillForm(validDetails(testUsername));
    const response = page.waitForResponse((res) => res.url().endsWith('/users') && res.request().method() === 'POST');
    await signUp.submit();
    expect((await response).ok()).toBeFalsy();
    await expect(page).toHaveURL(/\/signup$/);
  });

  test('SIGNUP-06: trims surrounding spaces from the registered username', async ({ page }) => {
    const username = uniqueUsername('trim');
    await signUp.fillForm({ ...validDetails(username), username: `   ${username}   ` });
    await signUp.submit();
    await expect(page).toHaveURL(/\/signin$/);

    const login = new LoginPage(page);
    await login.login(username, testPassword);
    await expect(page).toHaveURL(/\/$/);
  });

  test('SIGNUP-07: navigates to sign in', async ({ page }) => {
    await signUp.openSignIn();
    await expect(page).toHaveURL(/\/signin$/);
    await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
  });
});
