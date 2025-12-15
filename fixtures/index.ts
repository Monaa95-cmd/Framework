// import { test, expect } from "@playwright/test";
// export { test, expect };


import { test as base, chromium } from "@playwright/test";

export const test = base.extend({
  page: async ({}, use) => {
    const browser = await chromium.launch({ headless: false });
    const context = await browser.newContext();
    const page = await context.newPage();

    await use(page);

    await context.close();
    await browser.close();
  }
});

export const expect = base.expect;
