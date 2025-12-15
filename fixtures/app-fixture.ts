import { Page, BrowserContext, Browser } from "@playwright/test";

export const appFixture = {

  // Provide page fixture
  page: async ({ browser }: { browser: Browser }, use: (value: Page) => Promise<void>) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    await use(page);
    await context.close();
  },

  // Add context fixture (optional)
  context: async ({ browser }: { browser: Browser }, use: (value: BrowserContext) => Promise<void>) => {
    const context = await browser.newContext();
    await use(context);
    await context.close();
  }
};

