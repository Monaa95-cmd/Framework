
export class CommonHelper {

// This function will round off 10.49 to 10 and 10.5 or more than that to 11.
static async customRound(value: number): Promise <number> {
    const decimal = value - Math.floor(value);
    return decimal < 0.5 ? Math.floor(value) : Math.ceil(value);
}

static async extractRowCount(paginationDetails: string):Promise<number> {
  // Example: "Showing pages 1 - 1 of 1 pages, 1 - 51 of 51 rows"
  const match = paginationDetails.match(/,\s*\d+\s*-\s*(\d+)\s*of/i);
  // logger.info(`${paginationDetails}`)
  if (!match) {
    throw new Error(`Could not extract row count from text: ${paginationDetails}`);
  }

  return Number(match[1]);
};
}
