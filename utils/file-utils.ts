import fs, { readFileSync } from 'fs';
import path, { resolve } from 'path';
import { logger } from '../setup/custom-logger';
import { fileURLToPath } from 'url';
import { Download } from '@playwright/test';

// Get environment variables
const CUSTOMER = (process.env.CUSTOMER || '').trim().toLowerCase();
const ENV = (process.env.ENV || '').trim().toLowerCase();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export class FileUtils {
  /**
   * Check if a file exists
   */
  static fileExists(filePath: string): boolean {
    return fs.existsSync(filePath);
  }
  /**
   * Read a JSON file synchronously and parse its contents
   */
  static readTestData<T>(fileName: string): T | null {
    const filePath = resolve(__dirname, `../tests/test-data/${CUSTOMER}/${ENV}/${fileName}`);
    try {
      const raw = readFileSync(filePath, 'utf-8');
      return JSON.parse(raw) as T;
    } catch (err) {
      logger.error(`Error reading JSON from ${filePath}:`, err);
      return null;
    }
  }

  /**
   * Save a Playwright download into downloads/<customer>/ folder
   * Returns both filePath and fileName
   */
  static async saveDownload(
    download: Download,
    customer: string = CUSTOMER,
  ): Promise<{ filePath: string; fileName: string }> {
    const fileName = download.suggestedFilename();
    const downloadsRoot = resolve(__dirname, '../downloads');
    const targetDir = path.join(downloadsRoot, customer);

    // Ensure customer folder exists
    fs.mkdirSync(targetDir, { recursive: true });

    const filePath = path.join(targetDir, fileName);
    await download.saveAs(filePath);

    logger.info(`Download saved: ${filePath}`);

    return { filePath, fileName };
  }

  /**
   *
   * Delete a file if it exists
   *
   */
  static deleteFile(filePath: string): void {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      logger.info('File deleted successfully!');
    } else {
      logger.warn('File deleted successfully!');
    }
  }

  /**
   * Get the most recently modified file in a directory
   */
  static getLatestFile(dirPath: string): string | null {
    const files = fs.readdirSync(dirPath);
    if (!files.length) return null;

    const fullPaths = files.map(file => {
      const fullPath = path.join(dirPath, file);
      const stats = fs.statSync(fullPath);
      return { file: fullPath, time: stats.mtime.getTime() };
    });

    const sorted = fullPaths.sort((a, b) => b.time - a.time);
    return sorted[0]?.file || null;
  }

  /**
   * Get absolute path from a relative one
   */
  static getAbsolutePath(relativePath: string): string {
    return path.resolve(process.cwd(), relativePath);
  }

  /**
   * Generate a timestamped file path to avoid overwriting
   * e.g., report-2025-07-20_14-39-22.pdf
   */
  static getTimestampedFilePath(dir: string, filename: string): string {
    const ext = path.extname(filename);
    const baseName = path.basename(filename, ext);
    const now = new Date();
    const date = now.toISOString().split('T')[0]; // YYYY-MM-DD
    const time = now.toTimeString().slice(0, 8).replace(/:/g, '-'); // HH-MM-SS
    const timestamp = `${date}_${time}`;
    const newName = `${baseName}-${timestamp}${ext}`;
    return path.join(dir, newName);
  }
}
