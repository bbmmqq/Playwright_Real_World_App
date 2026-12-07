import { BasePage } from './BasePage';

export class TransactionPage extends BasePage {
  newTransactionButton = this.page.locator('[data-test="nav-top-new-transaction"]');
  friendsList = this.page.locator('[data-test="users-list"]');
  friendItems = this.page.locator('[data-test^="user-list-item-"]');
  amountInput = this.page.locator('[data-test="transaction-create-amount-input"] input');
  noteInput = this.page.locator('[data-test="transaction-create-description-input"] input');
  transactionForm = this.page.locator('[data-test="transaction-create-form"]');
  payButton = this.page.locator('[data-test="transaction-create-submit-payment"]');
  requestButton = this.page.locator('[data-test="transaction-create-submit-request"]');
  successMessage = this.page.locator('[data-test="alert-bar-success"]');
  returnToTransactionsButton = this.page.locator('[data-test="new-transaction-return-to-transactions"]');
  senderBalance = this.page.locator('[data-test="sidenav-user-balance"]');

  async goto() {
    await this.click(this.newTransactionButton);
  }

  async selectFirstFriend() {
    await this.click(this.friendItems.first());
  }

  async enterAmount(amount: string) {
    await this.fill(this.amountInput, amount);
  }

  async enterNote(note: string) {
    await this.fill(this.noteInput, note);
  }
}
