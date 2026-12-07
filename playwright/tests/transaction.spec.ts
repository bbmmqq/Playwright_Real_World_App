import { expect, test } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { TransactionPage } from '../pages/TransactionPage';

const testUsername = process.env.TEST_USERNAME;
const testPassword = process.env.TEST_PASSWORD;

if (!testUsername || !testPassword) {
  throw new Error('Set TEST_USERNAME and TEST_PASSWORD in playwright/.env');
}

test.describe('Transaction', () => {
  let transaction: TransactionPage;

  test.beforeEach(async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.login(testUsername, testPassword);
    transaction = new TransactionPage(page);
  });

  test('TRANSACTION-01: opens the new transaction form', async ({ page }) => {
    await transaction.goto();

    await expect(page).toHaveURL(/\/transaction\/new$/);
    await expect(page.getByText('Select Contact', { exact: true })).toBeVisible();
    await expect(page.getByText('Payment', { exact: true })).toBeVisible();
    await expect(page.getByText('Complete', { exact: true })).toBeVisible();
    await expect(transaction.friendsList).toBeVisible();
    await expect(transaction.friendItems.first()).toBeVisible();
  });

  test('TRANSACTION-02: selects an existing friend', async () => {
    await transaction.goto();
    await transaction.selectFirstFriend();

    await expect(transaction.transactionForm).toBeVisible();
    await expect(transaction.amountInput).toBeVisible();
    await expect(transaction.noteInput).toBeVisible();
  });

  test('TRANSACTION-03: accepts a valid amount', async () => {
    await transaction.goto();
    await transaction.selectFirstFriend();
    await transaction.enterAmount('30');

    await expect(transaction.amountInput).toHaveValue(/30/);
  });

  test('TRANSACTION-04: accepts a valid note', async () => {
    await transaction.goto();
    await transaction.selectFirstFriend();
    await transaction.enterNote('Test_note');

    await expect(transaction.noteInput).toHaveValue('Test_note');
  });

  test('TRANSACTION-05: sends money with valid information', async () => {
    await transaction.goto();
    await transaction.selectFirstFriend();
    await transaction.enterAmount('30');
    await transaction.enterNote('Test_note');

    const balanceBeforeText = await transaction.senderBalance.innerText();
    const balanceBefore = Number(balanceBeforeText.replace(/[$,]/g, ''));

    await transaction.payButton.click();

    await expect(transaction.successMessage).toHaveText('Transaction Submitted!');
    await expect(transaction.returnToTransactionsButton).toBeVisible();

    const expectedBalanceAfter = (balanceBefore - 30).toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
    });
    await expect(transaction.senderBalance).toHaveText(expectedBalanceAfter);
  });

  test('TRANSACTION-06: enables Pay and Request after all required fields are valid', async () => {
    await transaction.goto();
    await transaction.selectFirstFriend();

    await expect(transaction.payButton).toBeDisabled();
    await expect(transaction.requestButton).toBeDisabled();

    await transaction.enterAmount('30');
    await expect(transaction.payButton).toBeDisabled();
    await expect(transaction.requestButton).toBeDisabled();

    await transaction.enterNote('Test_note');
    await expect(transaction.payButton).toBeEnabled();
    await expect(transaction.requestButton).toBeEnabled();
  });

  test('TRANSACTION-07: sends money with special characters in the note', async () => {
    await transaction.goto();
    await transaction.selectFirstFriend();
    await transaction.enterAmount('30');
    await transaction.enterNote('Test#@!$%^');
    await transaction.payButton.click();

    await expect(transaction.successMessage).toHaveText('Transaction Submitted!');
    await expect(transaction.returnToTransactionsButton).toBeVisible();
  });

  test('TRANSACTION-08: disables Pay and Request when the amount is zero', async () => {
    await transaction.goto();
    await transaction.selectFirstFriend();
    await transaction.enterAmount('0');
    await transaction.enterNote('Test_note');

    await expect(transaction.payButton).toBeDisabled();
    await expect(transaction.requestButton).toBeDisabled();
  });

  test('TRANSACTION-09: disables Pay and Request when the amount is negative', async () => {
    await transaction.goto();
    await transaction.selectFirstFriend();
    await transaction.enterAmount('-1');
    await transaction.enterNote('Test_note');

    await expect(transaction.payButton).toBeDisabled();
    await expect(transaction.requestButton).toBeDisabled();
  });

  test('TRANSACTION-10: disables Pay and Request when the note contains only spaces', async () => {
    await transaction.goto();
    await transaction.selectFirstFriend();
    await transaction.enterAmount('30');
    await transaction.enterNote('   ');

    await expect(transaction.payButton).toBeDisabled();
    await expect(transaction.requestButton).toBeDisabled();
  });

  test('TRANSACTION-11: enforces the sender balance limit', async () => {
    await transaction.goto();
    await transaction.selectFirstFriend();
    await transaction.enterNote('Test_note');

    const balanceText = await transaction.senderBalance.innerText();
    const senderBalance = Number(balanceText.replace(/[$,]/g, ''));

    await transaction.enterAmount((senderBalance + 1).toFixed(2));
    await expect(transaction.payButton).toBeDisabled();

    if (senderBalance <= 0) {
      test.skip(true, 'This check also needs a test account with a positive balance.');
    }

    await transaction.enterAmount((senderBalance - 0.01).toFixed(2));
    await expect(transaction.payButton).toBeEnabled();

    await transaction.enterAmount(senderBalance.toFixed(2));
    await expect(transaction.payButton).toBeEnabled();
  });

  test('TRANSACTION-12: requests money with valid information', async () => {
    await transaction.goto();
    await transaction.selectFirstFriend();
    await transaction.enterAmount('30');
    await transaction.enterNote('Test_note');
    await transaction.requestButton.click();

    await expect(transaction.successMessage).toHaveText('Transaction Submitted!');
    await expect(transaction.returnToTransactionsButton).toBeVisible();
  });
});
