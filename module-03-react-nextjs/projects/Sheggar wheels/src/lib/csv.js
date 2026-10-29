export function csvCell(v) {
  if (v === null || v === undefined) return '';

  const s = String(v);

  const trimmed = s.trimStart();
  const startsWithFormulaChar = /^[=+\-@\t\r|]/.test(trimmed);

  let cell = s;
  if (startsWithFormulaChar && Number.isNaN(Number(trimmed))) {
    cell = `'${s}`;
  }

  // RFC 4180: Enclose in quotes if the cell contains commas, double quotes, or newlines
  return /[",\r\n]/.test(cell) ? `"${cell.replaceAll('"', '""')}"` : cell;
}

/**
 * Convert array of objects to CSV string
 * @param {Array} data - Array of objects to convert
 * @param {Array} columns - Array of column definitions with { label, key } or { label, value: fn }
 * @returns {string} CSV string
 */
export function toCSV(data, columns) {
  if (!data || data.length === 0) return '';
  
  // Build header row
  const headers = columns.map(col => csvCell(col.label)).join(',');
  
  // Build data rows
  const rows = data.map(item => {
    return columns.map(col => {
      const value = col.value ? col.value(item) : item[col.key];
      return csvCell(value);
    }).join(',');
  });
  
  return [headers, ...rows].join('\n');
}

/**
 * Download CSV string as a file
 * @param {string} filename - Name of file to download
 * @param {string} csvContent - CSV content string
 */
export function downloadCSV(filename, csvContent) {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}
