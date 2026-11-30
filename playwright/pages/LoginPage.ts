import { expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  usernameInput = this.page.locator('[data-test="signin-username"] input');
  passwordInput = this.page.locator('[data-test="signin-password"] input');
  signInButton = this.page.locator('[data-test="signin-submit"]');
  signUpLink = this.page.locator('a[data-test="signup"]');
  errorMessage = this.page.locator('[data-test="signin-error"]');
  usernameError = this.page.locator('#username-helper-text');
  passwordError = this.page.locator('#password-helper-text');

  async open() {
    await this.navigate('/signin');
  }

  async enterUsername(username: string) {
    await this.fill(this.usernameInput, username);
  }

  async enterPassword(password: string) {
    await this.fill(this.passwordInput, password);
  }

  async blurPassword() {
    await this.passwordInput.blur();
  }

  async login(username: string, password: string) {
    await this.enterUsername(username);
    await this.enterPassword(password);
    await this.submit();
  }

  async submit() {
    await this.click(this.signInButton);
  }

  async expectSubmitDisabled() {
    await expect(this.signInButton).toBeDisabled();
  }

  async expectSubmitEnabled() {
    await expect(this.signInButton).toBeEnabled();
  }

  async expectError(message: string) {
    await expect(this.errorMessage).toHaveText(message);
  }

  async expectFieldError(field: string, message: string) {
    if (field === 'username') {
      await expect(this.usernameError).toContainText(message);
    } else {
      await expect(this.passwordError).toContainText(message);
    }
  }

  async openSignUp() {
    await this.signUpLink.evaluate((link) => (link as HTMLAnchorElement).click());
  }
}
