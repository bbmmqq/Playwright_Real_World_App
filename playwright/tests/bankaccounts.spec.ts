import { expect, test } from '@playwright/test';
import { BankAccountDetails, BankAccountPage } from '../pages/BankAccountPage';
import { LoginPage } from '../pages/LoginPage';

const testUsername = process.env.TEST_USERNAME;
const testPassword = process.env.TEST_PASSWORD;

if (!testUsername || !testPassword) {
  throw new Error('Set TEST_USERNAME and TEST_PASSWORD in playwright/.env');
}

const validBankDetails = (): BankAccountDetails => {
  const uniqueNumber = Date.now().toString().slice(-12);

  return {
    bankName: `Playwright Bank ${Date.now()}`,
    routingNumber: '987654321',
    accountNumber: uniqueNumber,
  };
};

test.describe('Bank Accounts', () => {
  let bankAccount: BankAccountPage;

  test.beforeEach(async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.login(testUsername, testPassword);
    bankAccount = new BankAccountPage(page);
  });

  test('BANK-01: displays the user bank accounts', async () => {
    await bankAccount.goto();

    await expect(bankAccount.bankAccountList).toBeVisible();
    await expect(bankAccount.bankAccountItems.first()).toBeVisible();
    await expect(bankAccount.createButton).toBeVisible();
  });

  test('BANK-02: creates a bank account with valid information', async ({ page }) => {
    const details = validBankDetails();
    await bankAccount.goto();
    await bankAccount.openCreateForm();

    await expect(page).toHaveURL(/\/bankaccounts\/new$/);
    await expect(page.getByRole('heading', { name: 'Create Bank Account' })).toBeVisible();
    await bankAccount.fillForm(details);
    await bankAccount.save();

    await expect(page).toHaveURL(/\/bankaccounts$/);
    await expect(page.getByText(details.bankName, { exact: true })).toBeVisible();
  });
  test('BANK-03 and BANK-07: checks required fields and Save state', async ({ page }) => {
    await bankAccount.goto();
    await bankAccount.openCreateForm();

    await test.step('BANK-03: checks required fields', async () => {
      const details = validBankDetails();
      await bankAccount.fillForm(details);

      await bankAccount.bankNameInput.fill('');
      await bankAccount.bankNameInput.blur();
      await expect(bankAccount.bankNameError).toContainText('Enter a bank name');
      await expect(bankAccount.saveButton).toBeDisabled();
      await bankAccount.bankNameInput.fill(details.bankName);

      await bankAccount.routingNumberInput.fill('');
      await bankAccount.routingNumberInput.blur();
      await expect(bankAccount.routingNumberError).toContainText('Enter a valid bank routing number');
      await expect(bankAccount.saveButton).toBeDisabled();
      await bankAccount.routingNumberInput.fill(details.routingNumber);

      await bankAccount.accountNumberInput.fill('');
      await bankAccount.accountNumberInput.blur();
      await expect(bankAccount.accountNumberError).toContainText('Enter a valid bank account number');
      await expect(bankAccount.saveButton).toBeDisabled();

      await bankAccount.bankNameInput.fill('');
      await bankAccount.routingNumberInput.fill('');
      await bankAccount.accountNumberInput.fill('');
      await bankAccount.bankNameInput.blur();
      await bankAccount.routingNumberInput.blur();
      await bankAccount.accountNumberInput.blur();

      await expect(bankAccount.bankNameError).toContainText('Enter a bank name');
      await expect(bankAccount.routingNumberError).toContainText('Enter a valid bank routing number');
      await expect(bankAccount.accountNumberError).toContainText('Enter a valid bank account number');
      await expect(bankAccount.saveButton).toBeDisabled();
    });

    await test.step('BANK-07: checks Save after leaving a required field empty', async () => {
      await page.goto('/bankaccounts/new');

      await bankAccount.bankNameInput.click();
      await bankAccount.routingNumberInput.click();

      await expect(bankAccount.bankNameError).toContainText('Enter a bank name');
      await expect(bankAccount.saveButton).toBeDisabled();
    });
  });

  test('BANK-04 to BANK-06: checks bank account field length limits', async () => {
    await bankAccount.goto();
    await bankAccount.openCreateForm();

    await test.step('BANK-04: checks the minimum bank name length', async () => {
      await bankAccount.fillForm(validBankDetails());

      await bankAccount.bankNameInput.fill('Bank');
      await bankAccount.bankNameInput.blur();
      await expect(bankAccount.bankNameError).toContainText('Must contain at least 5 characters');
      await expect(bankAccount.saveButton).toBeDisabled();

      await bankAccount.bankNameInput.fill('First');
      await bankAccount.bankNameInput.blur();
      await expect(bankAccount.bankNameError).not.toBeVisible();
    });

    await test.step('BANK-05: checks routing number length', async () => {
      await bankAccount.routingNumberInput.fill('12345678');
      await bankAccount.routingNumberInput.blur();
      await expect(bankAccount.routingNumberError).toContainText('Must contain a valid routing number');
      await expect(bankAccount.saveButton).toBeDisabled();

      await bankAccount.routingNumberInput.fill('123456789');
      await bankAccount.routingNumberInput.blur();
      await expect(bankAccount.routingNumberError).not.toBeVisible();

      await bankAccount.routingNumberInput.fill('1234567890');
      await bankAccount.routingNumberInput.blur();
      await expect(bankAccount.routingNumberError).toContainText('Must contain a valid routing number');
      await expect(bankAccount.saveButton).toBeDisabled();
    });

    await test.step('BANK-06: checks account number length', async () => {
      await bankAccount.accountNumberInput.fill('12345678');
      await bankAccount.accountNumberInput.blur();
      await expect(bankAccount.accountNumberError).toContainText('Must contain at least 9 digits');
      await expect(bankAccount.saveButton).toBeDisabled();

      await bankAccount.accountNumberInput.fill('123456789');
      await bankAccount.accountNumberInput.blur();
      await expect(bankAccount.accountNumberError).not.toBeVisible();

      await bankAccount.accountNumberInput.fill('123456789012');
      await bankAccount.accountNumberInput.blur();
      await expect(bankAccount.accountNumberError).not.toBeVisible();

      await bankAccount.accountNumberInput.fill('1234567890123');
      await bankAccount.accountNumberInput.blur();
      await expect(bankAccount.accountNumberError).toContainText('Must contain no more than 12 digits');
      await expect(bankAccount.saveButton).toBeDisabled();
    });
  });

  test('BANK-08: soft deletes an existing bank account', async ({ page }) => {
    const details = validBankDetails();
    await bankAccount.goto();
    await bankAccount.openCreateForm();
    await bankAccount.fillForm(details);
    await bankAccount.save();

    const account = bankAccount.bankAccountItems.filter({ hasText: details.bankName });
    await expect(account).toBeVisible();
    await bankAccount.deleteFromRow(account);

    await expect(account).toContainText('(Deleted)');
    await expect(account.locator('[data-test="bankaccount-delete"]')).toHaveCount(0);
  });

  test('BANK-09: creates a bank account again after it was deleted', async ({ page }) => {
    const details = validBankDetails();
    await bankAccount.goto();
    await bankAccount.openCreateForm();
    await bankAccount.fillForm(details);
    await bankAccount.save();

    const matchingAccounts = bankAccount.bankAccountItems.filter({ hasText: details.bankName });
    await expect(matchingAccounts).toHaveCount(1);
    await bankAccount.deleteFromRow(matchingAccounts);
    await expect(matchingAccounts).toContainText('(Deleted)');

    await bankAccount.openCreateForm();
    await bankAccount.fillForm(details);
    await bankAccount.save();

    await expect(page).toHaveURL(/\/bankaccounts$/);
    await expect(matchingAccounts).toHaveCount(2);
    await expect(matchingAccounts.filter({ hasText: '(Deleted)' })).toHaveCount(1);
    await expect(matchingAccounts.getByRole('button', { name: 'Delete' })).toHaveCount(1);
  });

  test('BANK-10: rejects a duplicate bank account', async ({ page }) => {
    const details = validBankDetails();
    await bankAccount.goto();
    await bankAccount.openCreateForm();
    await bankAccount.fillForm(details);
    await bankAccount.save();

    const matchingAccounts = bankAccount.bankAccountItems.filter({ hasText: details.bankName });
    await expect(matchingAccounts).toHaveCount(1);

    await bankAccount.openCreateForm();
    await bankAccount.fillForm(details);
    const duplicateResponse = page.waitForResponse((response) => {
      const request = response.request();
      return request.url().includes('/graphql') &&
        request.postDataJSON()?.operationName === 'CreateBankAccount';
    });
    await bankAccount.save();
    await duplicateResponse;
    await page.reload();

    await expect(matchingAccounts).toHaveCount(1);
  });
});
