import { Page, Locator, FrameLocator } from "@playwright/test";

export class HighchartsPage {
    readonly page: Page;
    readonly dynamicDataLink: Locator;
    readonly lineChartsButton: Locator;
    // readonly lineChartLink: Locator;
    readonly lineChart : Locator;
    readonly chartFrame: FrameLocator;
    readonly chartTitle: Locator;

    constructor(page: Page) {
        this.page = page;

        this.dynamicDataLink = page.getByRole("link", { name: "Dynamic Data" });
        this.lineChartsButton = page.getByRole("button", { name: "Line charts" });

        // this.lineChartLink = page
        //     .getByRole("listitem")
        //     .filter({ hasText: /^Line chart$/ })
        //     .getByRole("link");
        this.lineChart = page.getByRole('listitem').filter({ hasText: /^Line chart$/ }).getByRole('link');
        this.chartFrame = page.frameLocator("//iframe[@id='demo']");
        this.chartTitle = this.chartFrame.locator(
            "//*[local-name()='svg']/*[local-name()='text' and normalize-space()='U.S Solar Employment Growth']"
        );
    }

    
    async clickDynamicData() {
        await this.dynamicDataLink.scrollIntoViewIfNeeded();
        await this.dynamicDataLink.click();
    }

    async clickLineChartsButton() {
        await this.lineChartsButton.click();
    }

    // async clickLineChartLink() {
    //     await this.lineChart.click();
    // }

//     async waitForChartTitle() {
//         await this.chartTitle.waitFor({ state: "visible" });
//     }
}
