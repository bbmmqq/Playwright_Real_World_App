import { Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export type BankAccountDetails = {
  bankName: string;
  routingNumber: string;
  accountNumber: string;
};

export class BankAccountPage extends BasePage {
  bankAccountsLink = this.page.getByRole('link', { name: 'Bank Accounts' });
  createButton = this.page.getByRole('link', { name: 'Create' });
  bankAccountList = this.page.locator('[data-test="bankaccount-list"]');
  bankAccountItems = this.page.locator('[data-test^="bankaccount-list-item-"]');
  bankNameInput = this.page.getByRole('textbox').nth(0);
  routingNumberInput = this.page.getByRole('textbox').nth(1);
  accountNumberInput = this.page.getByRole('textbox').nth(2);
  bankNameError = this.page.locator('#bankaccount-bankName-input-helper-text');
  routingNumberError = this.page.locator('#bankaccount-routingNumber-input-helper-text');
  accountNumberError = this.page.locator('#bankaccount-accountNumber-input-helper-text');
  saveButton = this.page.getByRole('button', { name: 'Save' });
  emptyListMessage = this.page.locator('[data-test="empty-list-header"]');
  onboardingDialog = this.page.locator('[data-test="user-onboarding-dialog"]');

  async goto() {
    await this.click(this.bankAccountsLink);
  }

  async openCreateForm() {
    await this.click(this.createButton);
  }

  async fillForm(details: BankAccountDetails) {
    await this.fill(this.bankNameInput, details.bankName);
    await this.fill(this.routingNumberInput, details.routingNumber);
    await this.fill(this.accountNumberInput, details.accountNumber);
  }

  async save() {
    await this.click(this.saveButton);
  }

  async deleteFromRow(account: Locator) {
    await this.click(account.getByRole('button', { name: 'Delete' }));
  }
}
