import { expect, Locator, Page } from '@playwright/test';
import { DateTimeHelper } from './date-time-utils';
import { logger } from '@setup/custom-logger';
import { allure } from 'allure-playwright';
import { test } from '@fixtures';

export class PortalValidators {
  /**
   * Validate welcome message with username
   * Expected text: "Good Morning, <username>" or similar.
   */
  static async validateWelcomeMessage(page: Page, expectedUsername: string) {
    const welcomeLocator = page.getByRole('heading', { level: 5 }).filter({ hasText: 'Good' });

    // Ensure at least one element with "Good" exists
    await expect(welcomeLocator).toHaveCount(1);

    const message = (await welcomeLocator.first().textContent())?.trim();

    // Log actual welcome message in Allure
    await allure.parameter(
      'Assertion - Welcome Message',
      message
        ? `Displayed: "${message}" | Expected username part: "${expectedUsername.split('@')[0]}"`
        : 'Welcome message is empty ❌'
    );
    await test.step('Verify welcome message is displayed', async () => {
      expect(message, 'Welcome message should not be empty').not.toBeNull();
    });

    logger.info(`in validate welcome message :  from homepage : ${message} ;  username passed : ${expectedUsername} `);
    // Extract part before @
    const fullName = expectedUsername.split('@')[0];

    // Handle cases with or without "."
    const username = fullName.includes('.')
      ? fullName.split('.')[0] // take first part if dotted
      : fullName;

    // // Assert that welcome message contains the extracted username
    await allure.step(`Verify welcome message contains username: ${username}`, async () => {
      await expect(welcomeLocator.first(), `Displayed:${message} | Expected: ${username}`).toContainText(username, {
        ignoreCase: true,
      });
    });
  }

  /**
   * Validate Last Updated Date is Today
   * Uses DateTimeHelper to check only date part, ignores time/zone
   */
  static async validateLastUpdatedDate(page: Page) {
    const lastUpdatedLocator: Locator = page.locator('[data-tour="last-updated"] p').nth(1);
    const lastUpdatedText = (await lastUpdatedLocator.textContent())?.trim();

    expect(lastUpdatedText, 'Last updated text should not be empty').not.toBeNull();

    const isToday = await DateTimeHelper.validateIsTodayDate(lastUpdatedText!);
    // Log the last updated date in Allure
    await allure.parameter(
      'Assertion - Last Updated Date',
      isToday
        ? `Last updated date is today ✅ (${lastUpdatedText})`
        : `Last updated date mismatch → Expected: ${new Date().toLocaleDateString('en-US')}, Actual: ${lastUpdatedText}`
    );
    await test.step('Verify last updated date is today', async () => {
      expect(
        isToday,
        `Date displayed: ${lastUpdatedText}  | expected Date: ${new Date().toLocaleDateString('en-US')}`,
      ).toBeTruthy();
    });
  }

  /**
   * Validates login error messages.
   * Throws an error if the given error locator is visible
   * or if a "locked account" message span is visible.
   *
   * @param {Locator} errorLocator - Locator for generic login error message.
   * @param {Page} page - Playwright Page object (for checking locked message).
   * @throws {Error} Throws an error if login failed or account is locked.
   */
  static async validateLoginError(errorLocator: Locator, page: Page) {
    let errorMessage: string | null = null;

    // Check generic login error
    if (await errorLocator.isVisible()) {
      errorMessage = (await errorLocator.textContent()) || 'Unknown error';
    }

    // Check for locked account message only if no other error
    const lockedSpan = page.locator('span', {
      hasText: 'Your account has been locked out due to many failed login attempts.',
    });
    if (!errorMessage && (await lockedSpan.isVisible())) {
      errorMessage = 'Your account has been locked out due to many failed login attempts.';
    }

    // Throw error if any message found
    if (errorMessage) {
      await allure.parameter('Login Error Message', errorMessage);

      throw new Error(`❌ Login failed: ${errorMessage}`);
    }
  }

  /**
   * Validate snackbar message text
   * @param {string} actualMessage - Snackbar message fetched from UI
   * @param {string} expectedMessage - Expected snackbar text
   */

  static async validateSnackbarMessage(actualMessage: string, expectedMessage: string) {
    const trimmedMessage = actualMessage.trim();

    await test.step(`Verify snackbar message after export → "${trimmedMessage}"`, async () => {

      //  Run the assertion
      await expect.soft(
        trimmedMessage,
        `Snackbar message validation → Expected="${expectedMessage}", Actual="${trimmedMessage}"`
      ).toBe(expectedMessage);
      //  Add assertion details as parameters in report
      allure.parameter(
        'Assertion - Snackbar Message Validation',
        trimmedMessage === expectedMessage
          ? `Snackbar message matches ✅ ("${trimmedMessage}")`
          : `Snackbar message mismatch → Expected: "${expectedMessage}", Actual: "${trimmedMessage}"`
      );
    });


  }

    /**
   * Validate that a given table has data (i.e., "No results found" message is not displayed).
   *
   * @param page - Playwright Page instance
   * @param pageInstance - <perspectivePage ex. ARSummaryHistory>Page instance
   * @param tableName - Table widget heading text
   * @param isTableExpanded - Whether the table is expanded (defaults to false)
   */
  static async validateTableHasData(
   
    pageInstance: any, // Or use ARSummaryHistoryPage type if imported
    tableName: string,
    isTableExpanded: boolean = false
  ) {
    await test.step(`Validate table data availability for ${tableName}`, async () => {
      await allure.step('Check for "No results found meeting selected criteria." message', async () => {
        if (await pageInstance.isNoResultsDisplayed(tableName, isTableExpanded)) {
          expect(
            false,
            `No results found for table: ${tableName} with selected criteria.`
          ).toBe(true);
        }
      });
    });
  }


}
