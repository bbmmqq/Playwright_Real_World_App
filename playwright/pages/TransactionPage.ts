import { BasePage } from './BasePage';

export class TransactionPage extends BasePage {
  newTransactionButton = this.page.getByRole('button', { name: 'New' });
  friendsList = this.page.getByRole('list');
  friendItems = this.friendsList.getByRole('listitem');
  amountInput = this.page.getByRole('textbox').nth(0);
  noteInput = this.page.getByRole('textbox').nth(1);
  transactionForm = this.page.locator('[data-test="transaction-create-form"]');
  payButton = this.page.getByRole('button', { name: 'Pay' });
  requestButton = this.page.getByRole('button', { name: 'Request' });
  successMessage = this.page.getByRole('alert');
  returnToTransactionsButton = this.page.getByRole('button', { name: 'Return To Transactions' });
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
