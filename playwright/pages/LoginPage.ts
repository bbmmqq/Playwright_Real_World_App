import { expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  usernameInput = this.page.getByRole('textbox', { name: 'Username' });
  passwordInput = this.page.getByRole('textbox', { name: 'Password' });
  signInButton = this.page.getByRole('button', { name: 'Sign In' });
  signUpLink = this.page.getByRole('link', { name: 'Sign Up' });
  errorMessage = this.page.getByRole('alert');
  usernameError = this.fieldError('signin-username');
  passwordError = this.fieldError('signin-password');

  async goto() {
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
    await this.signUpLink.press('Enter');
  }
}
