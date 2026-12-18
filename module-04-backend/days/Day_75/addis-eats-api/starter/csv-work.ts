export type CsvWorkResult = {
  rows: number;
  checksum: number;
};

export function calculateCsvWork(rows: number): CsvWorkResult {
  let checksum = 2_166_136_261;
  for (let index = 0; index < rows; index += 1) {
    const line = `${index},dish-${index % 97},${(index % 100_000) / 100}`;
    for (let character = 0; character < line.length; character += 1) {
      checksum = Math.imul(checksum ^ line.charCodeAt(character), 16_777_619);
    }
  }

  return { rows, checksum: checksum >>> 0 };
}
