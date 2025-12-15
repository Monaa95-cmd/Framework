import { logger } from '@setup/custom-logger';

export class DateTimeHelper {
  /**
   * Checks if given text contains today's date
   * Example input: "8/27/2025, 5:15:48 pm CDT"
   */
  static validateIsTodayDate(dateText: string): boolean {
    // const dateText = '8/20/2025, 4:37:51 am CDT';
    const today = new Date();
    const todayFormatted = today.toLocaleDateString('en-US');
    logger.info(`in date utils-- date string read :${dateText} , todays formatted date : ${todayFormatted}`);
    return dateText.includes(todayFormatted);
  }
}
