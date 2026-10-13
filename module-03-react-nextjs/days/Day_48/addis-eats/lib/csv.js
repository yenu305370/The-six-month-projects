export function csvCell(value) {
  let text = String(value ?? '');
  // Prefix formula-like cells so spreadsheet software treats them as text.
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

export function toCsv(rows) {
  return rows.map((row) => row.map(csvCell).join(',')).join('\r\n');
}

