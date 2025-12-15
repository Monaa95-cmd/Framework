import * as XLSX from 'xlsx';
import fs from 'fs';
import { logger } from '@setup/custom-logger';

export class ExcelUtils {
  /**
   * Read Excel file and return sheet data as 2D array
   * @param filePath Path of the Excel file
   * @param sheetName Optional: sheet name to read (default: first sheet)
   */
  static readExcelFile(filePath: string, sheetName?: string): string[][] {
    // logger.info(`in readExcelFile filepath : ${filePath}`)
    if (!fs.existsSync(filePath)) {
      throw new Error(`Excel file not found at: ${filePath}`);
    }

    // Read buffer instead of using readFile (safe in Node + avoids mismatch issues)
    const fileBuffer = fs.readFileSync(filePath);

    // Parse workbook from buffer
    const workbook = XLSX.read(fileBuffer, { type: 'buffer' });

    // Pick sheet
    const sheet =
      sheetName && workbook.Sheets[sheetName] ? workbook.Sheets[sheetName] : workbook.Sheets[workbook.SheetNames[0]];

    // Convert to JSON rows
    return XLSX.utils.sheet_to_json(sheet, { header: 1, raw: false }) as string[][];
  }

  /**
   * Get headers from Excel (first row)
   */
  static getHeaders(data: string[][]): string[] {
    if (!data.length) return [];
    return data[0].map(h => (h !== undefined ? String(h).trim() : ''));
  }

  /**
   * Get row count (with option to exclude header row)
   */
    static getRowCount(data: string[][], excludeHeader = true): number {
    return excludeHeader ? Math.max(0, data.length - 1) : data.length;
  }

  /**
   * Check if any cell is empty (zero allowed)
   */
  static hasEmptyCells(data: string[][], excludeHeader = true): boolean {
    const rows = excludeHeader ? data.slice(1) : data;
    return rows.some(row => row.some(cell => cell === undefined || cell === null || cell === ''));
  }

  /**
   * Compare UI headers with Excel headers
   * @returns mismatch list instead of boolean
   */
  static compareHeaders(uiHeaders: string[], excelHeaders: string[]): string[] {
    const mismatches: string[] = [];
    const maxLen = Math.max(uiHeaders.length, excelHeaders.length);

    for (let i = 0; i < maxLen; i++) {
      const ui = uiHeaders[i] || 'N/A';
      const xl = excelHeaders[i] || 'N/A';
      if (ui.trim() !== xl.trim()) {
        mismatches.push(`UI[${i}]: "${ui}" != Excel[${i}]: "${xl}"`);
      }
    }
    return mismatches;
  }

  /**
   * Validate a column against a regex (e.g. date, numeric, custom formats)
   * @param data Excel 2D array
   * @param columnIndex Index of column (0-based)
   * @param regex Validation regex
   */
  static validateColumnFormat(data: string[][], columnIndex: number, regex: RegExp): string[] {
    const errors: string[] = [];
    data.slice(1).forEach((row, idx) => {
      const value = row[columnIndex];
      if (value && !regex.test(String(value).trim())) {
        errors.push(`Row ${idx + 2}, Col ${columnIndex + 1}: "${value}"`);
      }
    });
    return errors;
  }


  /**
   * Normalize values by removing formatting if flag is true
   */
  static normalizeValue(val: string, removeFormatting: boolean = false): string {
    if (!val) return '';

    let cleaned = val.trim();

    if (removeFormatting) {
      // Remove $, commas, quotes
      cleaned = cleaned.replace(/[$,"]/g, '');

      // Convert accounting format e.g. (20000.00) -> -20000.00
      if (/^\(.*\)$/.test(cleaned)) {
        cleaned = '-' + cleaned.replace(/[()]/g, '');
      }
    }

    return cleaned;
  }

  /**
   * Deep compare UI data vs Excel data row by row
   */
  static compareData(
    uiData: string[][],
    excelData: string[][],
    removeFormatting: boolean = false
  ): string[] {
    const mismatches: string[] = [];
    const uiRows = uiData.length;
    const xlRows = excelData.length - 1; // exclude header

    if (uiRows !== xlRows) {
      mismatches.push(`Row count mismatch: UI=${uiRows}, Excel=${xlRows}`);
    }

    const rowsToCompare = Math.min(uiRows, xlRows);

    for (let i = 0; i < rowsToCompare; i++) {
      const uiRow = uiData[i];
      const xlRow = excelData[i + 1].map(c => String(c).trim());
      const maxLen = Math.max(uiRow.length, xlRow.length);

      for (let j = 0; j < maxLen; j++) {
        const uiVal = this.normalizeValue(uiRow[j] || '', removeFormatting);
        const xlVal = this.normalizeValue(xlRow[j] || '', removeFormatting);

        if (uiVal !== xlVal) {
          mismatches.push(
            `Row ${i + 2}, Col ${j + 1}: UI="${uiRow[j] || ''}" != Excel="${xlRow[j] || ''}"`
          );
        }
      }
    }
    return mismatches;
  }

  /**
   * Ensures numeric columns in excelData have no empty cells (only 0 or number allowed).
   * @param excelData Parsed data from Excel (array of objects or rows)
   * @param numericColumns Array of header names considered numeric
   */
  static validateNumericCellsNotEmpty(excelData: string[][], numericColumns: string[]): string[] {
    const issues: string[] = [];

    // First row is the header
    const headers = excelData[0].map(h => String(h).trim());

    // Map each required column to its index
    const colIndexMap: Record<string, number> = {};
    numericColumns.forEach(col => {
      const idx = headers.indexOf(col.trim());
      if (idx === -1) {
        issues.push(`Column "${col}" not found in Excel headers.`);
      } else {
        colIndexMap[col] = idx;
      }
    });

    // Validate each row (skip header row at index 0)
    for (let rowIndex = 1; rowIndex < excelData.length; rowIndex++) {
      const row = excelData[rowIndex];

      numericColumns.forEach(col => {
        const colIdx = colIndexMap[col];
        if (colIdx === undefined) return; // column missing, already logged as issue

        const value = row[colIdx];
        // logger.info(`Row ${rowIndex + 1}, Column "${col}" → value: ${value}`);

        if (value === '' || value === null || value === undefined) {
          issues.push(`Row ${rowIndex + 1}, Column "${col}" is empty (expected 0 or number).`);
        }
      });
    }

    return issues; // empty array = all good
  }

  /**
   * Validates alignment of cells in numeric vs string columns
   * @param filePath Path of Excel file
   * @param columnTypes Map of header → type ("string" | "number")
   */
  static validateAlignment(filePath: string, columnTypes: Record<string, string>): string[] {
    const workbook = XLSX.readFile(filePath, { cellStyles: true });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];

    const headers: string[] = [];
    const issues: string[] = [];

    const range = XLSX.utils.decode_range(sheet['!ref']!);

    // Read headers
    for (let C = range.s.c; C <= range.e.c; ++C) {
      const headerCell = sheet[XLSX.utils.encode_cell({ r: range.s.r, c: C })];
      headers.push(headerCell?.v);
    }

    // Iterate data rows
    for (let R = range.s.r + 1; R <= range.e.r; ++R) {
      for (let C = range.s.c; C <= range.e.c; ++C) {
        const cellAddress = XLSX.utils.encode_cell({ r: R, c: C });
        const cell = sheet[cellAddress];
        const header = headers[C];
        const expectedType = columnTypes[header];

        if (!cell || !expectedType) continue;

        const alignment = cell?.s?.alignment?.horizontal;

        if (expectedType === 'number' && alignment !== 'right') {
          issues.push(`Row ${R + 1}, Col "${header}" expected RIGHT align but found ${alignment || 'none'}`);
        }
        if (expectedType === 'string' && alignment !== 'left') {
          issues.push(`Row ${R + 1}, Col "${header}" expected LEFT align but found ${alignment || 'none'}`);
        }
      }
    }

    return issues;
  }

  /**
   * Reads headers and detects alignment from up to first 5 rows of data.
   * If alignment is not found in one row, continues to check next rows.
   * Returns one object per header: { header, alignment }
   */
  static readExcelDataAlignments(filePath: string, sheetName?: string): { header: string; alignment: string }[] {
    if (!fs.existsSync(filePath)) {
      throw new Error(`Excel file not found at: ${filePath}`);
    }

    // Read as buffer instead of readFile()
    const fileBuffer = fs.readFileSync(filePath);
    const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
    const sheet = workbook.Sheets[sheetName || workbook.SheetNames[0]];

    if (!sheet) {
      throw new Error(`Sheet not found: ${sheetName}`);
    }

    const data: string[][] = XLSX.utils.sheet_to_json(sheet, { header: 1 });
    if (data.length < 2) {
      throw new Error('Excel must have at least header row + one data row');
    }

    const headers = data[0];
    const results: { header: string; alignment: string }[] = [];

    headers.forEach((header: string, colIndex: number) => {
      let alignment: string = 'none';

      // Look at first 5 rows if available
      for (let rowOffset = 1; rowOffset <= 5; rowOffset++) {
        if (rowOffset >= data.length) break;

        const cellAddress = XLSX.utils.encode_cell({ r: rowOffset, c: colIndex });
        const cell = sheet[cellAddress];

        if (cell?.s?.alignment?.horizontal) {
          alignment = cell.s.alignment.horizontal;
          break;
        }
      }

      results.push({ header, alignment });
    });

    return results;
  }

  /**
 * Check if a column is sorted ascending or descending
 */
  static isColumnSorted(
    data: string[][],
    columnIndex: number,
    order: string ,
    removeFormatting: boolean = false
  ): boolean {
    const values = data
      .slice(1) // exclude header
      .map(r => this.normalizeValue(r[columnIndex] || "", removeFormatting));

    const numericValues = values.map(v => parseFloat(v)).filter(v => !isNaN(v));
    // logger.info(`in ExcelUtils/isColumnSorted():numeric values -- ${numericValues}`)
    
    for (let i = 0; i < numericValues.length - 1; i++) {
      if (order === "asc" && numericValues[i] > numericValues[i + 1]) {
        // logger.info(`Excel cell value ${JSON.stringify(numericValues[i],null,0)}`)
        return false;
      }
      if (order === "desc" && numericValues[i] < numericValues[i + 1]) {
        // logger.info(`Excel cell value ${numericValues[i]}`)

        return false;
      }
    }
    return true;
  }

/**
   * Get normalized headers from Excel data
   * Trims whitespace and removes leading/trailing single or double quotes
   */
 static getNormalizedHeaders(data: string[][]): string[] {
    if (!data.length) return [];
    return data[0].map(h => {
      if (!h) return '';
      return String(h)
        .trim()
        .replace(/^['"]+|['"]+$/g, ''); // remove leading/trailing ' or "
    });
  }


// /**
//  * Get the sum of a numeric column by header name
//  * @param data Excel 2D array
//  * @param columnName Name of the column to sum
//  */
// static getColumnSum(data: string[][], columnName: string): number {
//   if (!data.length) return 0;

//   const headers = data[0].map(h => String(h).trim());
//   const colIndex = headers.indexOf(columnName.trim());
//   if (colIndex === -1) throw new Error(`Column "${columnName}" not found in Excel headers`);

//   let total = 0;
//   for (let i = 1; i < data.length; i++) { // skip header row
//     const cell = data[i][colIndex];
//     if (!cell) continue;

//     // Remove $, commas, parentheses (accounting format)
//     let val = String(cell).replace(/[$,"]/g, "").trim();
//     if (/^\(.*\)$/.test(val)) val = "-" + val.replace(/[()]/g, "");

//     const num = Number(val);
//     if (!isNaN(num)) total += num;
//   }

//   return total;
// }


 /**
   * Updated getColumnSum to use normalized headers
   */
  static getColumnSum(data: string[][], columnName: string): number {
  const headers = data[0].map(h => String(h).trim());
  const colIndex = headers.indexOf(columnName.trim());
  if (colIndex === -1) throw new Error(`Column "${columnName}" not found in Excel headers: ${headers.join(', ')}`);

  let total = 0;
  for (let i = 1; i < data.length; i++) {
    let cell = data[i][colIndex] || '';
    let valStr = String(cell).trim();

    // Handle negative numbers in accounting format (e.g., (1234.56) → -1234.56)
    // const isNegative = /^\(.*\)$/.test(valStr);
    // valStr = valStr.replace(/[$,()]/g, ''); // remove $, commas, parentheses
    valStr = this.normalizeValue(valStr)
    const numericValue = Number(valStr) 
    total += isNaN(numericValue) ? 0 : numericValue;
  }

  return total;
}
//
static getColumnsSumTotal(data: string[][], columnNames: string[]): number[] {
  const headers = data[0].map(h => String(h).trim());

  // Get indexes of all columns once
  const colIndexes = columnNames.map(colName => {
    const index = headers.indexOf(colName.trim());
    if (index === -1) throw new Error(`Column "${colName}" not found in Excel headers: ${headers.join(', ')}`);
    return index;
  });

  // Initialize totals array
  const totals = Array(columnNames.length).fill(0);

  // Loop through rows once
  for (let i = 1; i < data.length; i++) {
    for (let j = 0; j < colIndexes.length; j++) {
      let cell = data[i][colIndexes[j]] || '';
      let valStr = String(cell).trim();
      valStr = this.normalizeValue(valStr);
      const numericValue = Number(valStr);
      totals[j] += isNaN(numericValue) ? 0 : numericValue;
    }
  }

  return totals;
}



static getColumnsFirstRowValues(data: string[][], columnNames: string[]): string[] {
  const headers = data[0].map(h => String(h).trim());

  // Get indexes of all columns once
  const colIndexes = columnNames.map(colName => {
    const index = headers.indexOf(colName.trim());
    if (index === -1) throw new Error(`Column "${colName}" not found in Excel headers: ${headers.join(', ')}`);
    return index;
  });

  // Extract first row values
  const firstRowValues = colIndexes.map(colIndex => {
    let cell = data[1][colIndex] || '';
    let valStr = String(cell).trim();
    valStr = this.normalizeValue(valStr); // optional normalization
    return valStr;
  });

  return firstRowValues;
}






  /**
   * Normalize values by removing formatting if flag is true
   */
   normalizeValue(val: string, removeFormatting: boolean = false): string {
    if (!val) return '';
 
    let cleaned = val.trim();
 
    if (removeFormatting) {
      // Remove $, commas, quotes
      cleaned = cleaned.replace(/[$,"]/g, '');
 
     
 
      // Convert accounting format e.g. (20000.00) -> -20000.00
      if (/^\(.*\)$/.test(cleaned)) {
        cleaned = '-' + cleaned.replace(/[()]/g, '');
      }
    }
 
    return cleaned;
  }



  
}
