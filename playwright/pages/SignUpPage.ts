import { expect } from '@playwright/test';
import { BasePage } from './BasePage';

export type SignUpDetails = {
  firstName: string;
  lastName: string;
  username: string;
  password: string;
  confirmPassword: string;
};

export class SignUpPage extends BasePage {
  firstNameInput = this.page.locator('[data-test="signup-first-name"] input');
  lastNameInput = this.page.locator('[data-test="signup-last-name"] input');
  usernameInput = this.page.locator('[data-test="signup-username"] input');
  passwordInput = this.page.locator('[data-test="signup-password"] input');
  confirmPasswordInput = this.page.locator('[data-test="signup-confirmPassword"] input');
  signUpButton = this.page.locator('[data-test="signup-submit"]');
  signUpTitle = this.page.locator('[data-test="signup-title"]');
  firstNameError = this.page.locator('#firstName-helper-text');
  lastNameError = this.page.locator('#lastName-helper-text');
  usernameError = this.page.locator('#username-helper-text');
  passwordError = this.page.locator('#password-helper-text');
  confirmPasswordError = this.page.locator('#confirmPassword-helper-text');
  signInLink = this.page.getByRole('link', { name: 'Have an account? Sign In' });

  async open() {
    await this.navigate('/signup');
  }

  async fillField(field: keyof SignUpDetails, value: string) {
    if (field === 'firstName') {
      await this.fill(this.firstNameInput, value);
    } else if (field === 'lastName') {
      await this.fill(this.lastNameInput, value);
    } else if (field === 'username') {
      await this.fill(this.usernameInput, value);
    } else if (field === 'password') {
      await this.fill(this.passwordInput, value);
    } else {
      await this.fill(this.confirmPasswordInput, value);
    }
  }

  pageLocator(field: keyof SignUpDetails) {
    if (field === 'firstName') {
      return this.firstNameInput;
    }
    if (field === 'lastName') {
      return this.lastNameInput;
    }
    if (field === 'username') {
      return this.usernameInput;
    }
    if (field === 'password') {
      return this.passwordInput;
    }
    return this.confirmPasswordInput;
  }

  async fillForm(details: SignUpDetails) {
    await this.fillField('firstName', details.firstName);
    await this.fillField('lastName', details.lastName);
    await this.fillField('username', details.username);
    await this.fillField('password', details.password);
    await this.fillField('confirmPassword', details.confirmPassword);
  }

  async submit() {
    await this.click(this.signUpButton);
  }

  async expectSubmitDisabled() {
    await expect(this.signUpButton).toBeDisabled();
  }

  async expectSubmitEnabled() {
    await expect(this.signUpButton).toBeEnabled();
  }

  async expectFieldError(field: keyof SignUpDetails, message: string) {
    if (field === 'firstName') {
      await expect(this.firstNameError).toContainText(message);
    } else if (field === 'lastName') {
      await expect(this.lastNameError).toContainText(message);
    } else if (field === 'username') {
      await expect(this.usernameError).toContainText(message);
    } else if (field === 'password') {
      await expect(this.passwordError).toContainText(message);
    } else {
      await expect(this.confirmPasswordError).toContainText(message);
    }
  }

  async expectTitle() {
    await expect(this.signUpTitle).toHaveText('Sign Up');
  }

  async openSignIn() {
    await this.signInLink.evaluate((link) => (link as HTMLAnchorElement).click());
  }
}
