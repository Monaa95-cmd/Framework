import { test as base } from "@playwright/test";

type TestDataFixture = Record<string, unknown>;

export const coreTest = base.extend<{ testData: TestDataFixture }>({
  testData: async ({}, use) => {
    await use({}); // empty or load your data here
  }
  
});
