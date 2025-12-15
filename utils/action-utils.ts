import { Locator, test, Page, Download } from '@playwright/test';
// import { logger } from '@setup/custom-logger';

export async function safeFill(locator: Locator, value: string, isSecret: boolean = false) {
  await test.step(`Fill ${isSecret ? 'secret field' : 'field'}`, async () => {
    await locator.fill(value); // actual action
    if (isSecret) {
      // logger.info('🔒 Secret field filled with ******'); // mask in console/logs
    }
  });
}

// Handles download triggered by an action (like clicking "Export")
export async function downloadFile(page: Page, actionFn: () => Promise<void>): Promise<Download> {
  const downloadPromise = page.waitForEvent('download');
  await actionFn();
  return await downloadPromise;
}

// Generic scroll into view
export async function scrollIntoView(locator: Locator) {
  await locator.scrollIntoViewIfNeeded();
}

export async function scrollToLocator(locator: Locator) {
  const box = await locator.boundingBox();
  if (box) {
    await locator.page().mouse.wheel(0, box.y); // scroll vertically to element's y position
  }
}
