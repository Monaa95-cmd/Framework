import { Page, Locator } from "@playwright/test";

/**
 * Returns a locator for the first <span> of a given column inside a table widget,
 * specifically when the header cell has class 'ag-header-cell-sorted-none'.
 *
 * @param page - Playwright Page instance
 * @param tableName - The widget/table title (text inside <h6>)
 * @param columnName - The column header text to match
 * @returns Locator pointing to the column options dots locator
 */
export const getTableColumnOptionsDotsLocator = (
  page: Page,
  tableName: string,
  columnName: string,
  isTableExpanded:boolean
): Locator => {
  return page.locator(
 `(//${isTableExpanded ? 'h5' : 'h6'}[contains(text(),'${tableName}')]/parent::div/following-sibling::div[1])[1]//div[@class="ag-header-cell-label"]//span[contains(text(),'${columnName}')]/parent::div/parent::div[contains(@class,'ag-cell-label-container')]/span[1]`
 
    );
};


/**
  * Returns a locator for the filter icon of a given column inside a table widget.
 * 
 * Locates the column header cell based on the provided table name and column name,
 * then returns the locator pointing to the filter icon (<span>[2]) within the header.
 * @param page - Playwright Page instance
 * @param tableName - The widget/table title (text inside <h6>)
 * @param columnName - The column header text to match
 * @returns Locator pointing to the filter icon for the specified column in the table
 */
export const getTableColumnFilterIconLocator = (
  page: Page,
  tableName: string,
  columnName: string,
  isTableExpanded:boolean
): Locator => {
  return page.locator(
 `(//${isTableExpanded ? 'h5' : 'h6'}[contains(text(),'${tableName}')]/parent::div/following-sibling::div[1])[1]//div[@class="ag-header-cell-label"]//span[contains(text(),'${columnName}')]/parent::div/parent::div[contains(@class,'ag-cell-label-container')]/span[2]`
 
    );
};

//  Sort menu locators
export const getSortAscendingLocator = (page: Page): Locator =>
  page.getByText("Sort Ascending");

export const getSortDescendingLocator = (page: Page): Locator =>
  page.getByText("Sort Descending");

export const getClearSortLocator = (page: Page): Locator =>
  page.getByText('Clear Sort');
/**
 * Returns the sort icon locator for a given table and column.
 *
 * @param page - Playwright Page instance
 * @param tableName - The widget/table heading text
 * @param columnName - The column header text
 */
export const getTableColumnSortIcon = (
  page: Page,
  tableName: string,
  columnName: string,
  isTableExpanded : boolean 
): Locator => {
  return page.locator(
    `(//${isTableExpanded ? 'h5' : 'h6'}[contains(text(),'${tableName}')]/parent::div/following-sibling::div[1])[1]` +
      `//div[contains(@class,"ag-header-cell-label")]//span[contains(text(),'${columnName}')]` +
      `/parent::div[contains(@class,"ag-header-cell-label")]` +
      `//span[contains(@class,"ag-icon") and (contains(@class,"ag-icon-asc") or contains(@class,"ag-icon-desc"))]`
  );
};

/**
 * Returns the "No results found" locator for a given table.
 *
 * @param page - Playwright Page instance
 * @param tableName - The table widget heading title text
 * @param isTableExpanded - Whether the table is expanded (h5) or not (h6)
 */
export const getTableNoResultsLocator = (
  page: Page,
  tableName: string,
  isTableExpanded: boolean
): Locator => {
  return page.locator(
    `(//${isTableExpanded ? 'h5' : 'h6'}[contains(text(),'${tableName}')]/parent::div/following-sibling::div[1])` +
      `//p[contains(text(),'No results found meeting selected criteria.')]`
  );
};

/**
 * Returns the table grid locator for a given widget.
 *
 * @param page - Playwright Page instance
 * @param widgetTitle - The widget/table heading text
 * @param isTableExpanded - Whether the table is expanded (h5) or collapsed (h6)
 */
export const getTableGridLocator = (
  page: Page,
  widgetTitle: string,
  isTableExpanded: boolean
): Locator => {
  return page.locator(
    `//${isTableExpanded ? 'h5' : 'h6'}[contains(text(),'${widgetTitle}')]/parent::div/following-sibling::div[1]` +
      `//div[contains(@class,'ag-body ag-layout-normal')]`
  );
};

/**
 * Returns locator for filtering operator dropdown (combobox).
 */
export const getFilterOperatorDropdownLocator = (page: Page): Locator =>
  page.getByRole('combobox', { name: 'Filtering operator' });

/**
 * Returns locator for filter value input textbox.
 */
export const getFilterValueInputLocator = (page: Page): Locator =>
  page.getByRole('textbox', { name: 'Filter Value' });

/**
 * Returns locator for Apply filter button.
 */
export const getFilterApplyButtonLocator = (page: Page): Locator =>
  page.getByRole('button', { name: 'Apply' });


// 🔹 Specific operator option
export const getFilterOperatorOptionLocator = (
  page: Page,
  operator: string
): Locator => page.getByRole("option", { name: operator });
