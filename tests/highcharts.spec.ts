import { test, expect } from "../fixtures";
import { allure } from "allure-playwright";
import { HighchartsPage } from "../pages/HighchartsPage";

test("Verify that chart loads", async ({ page }) => {

  await allure.step("Open HomePage", async () => {
    await page.goto("https://www.highcharts.com/products/stock/");
  });

  const highchartsPage = new HighchartsPage(page);

  await allure.step("Click Dynamic Data", async () => {
    await highchartsPage.clickDynamicData();
  });

  await allure.step("Click Line Chart", async () => {
    await highchartsPage.clickLineChartLink();
  });

  // await allure.step("Click Dynamic Data", async () => {
  //   await highchartsPage.clickLineChartsButton();
  // });

  // await allure.step("Click Chart", async () => {
  //   await highchartsPage.clickLineChartLink();
  // });

  // await allure.step("Click Line Chart", async () => {
  //   await highchartsPage.waitForChartTitle();
  // });

});
