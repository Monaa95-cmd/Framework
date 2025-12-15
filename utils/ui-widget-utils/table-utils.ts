// import { scrollIntoView } from " @utils/action-utils";
// import { getTableNoResultsLocator } from " @utils/locator-utils/table-widget-locators";

//   /**
//     * Checks if the "No results found" message is displayed for a given table.
//     *
//     * @param tableName - The widget/table heading text
//     * @param isTableExpanded - Whether the table is expanded (h5) or collapsed (h6)
//     * @returns Promise<boolean>
//     */
//   export async function isNoResultsDisplayed(tableName: string, isTableExpanded: boolean = true): Promise<boolean> {
//     const noResultsLocator = getTableNoResultsLocator(page, tableName, isTableExpanded);
//     const isVisible = await noResultsLocator.isVisible();
//   if (isVisible) {
//     await scrollIntoView( noResultsLocator); // scroll into view for better visibility
//   }      return isVisible;
//   }
