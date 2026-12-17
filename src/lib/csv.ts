type Cell = string | number | null | undefined;

function escape(value: Cell): string {
  if (value === null || value === undefined) return "";
  let text = String(value);
  // a leading =, +, - or @ would be run as a formula by spreadsheet programs
  if (typeof value === "string" && /^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function toCsv(header: string[], rows: Cell[][]): string {
  return [header, ...rows].map((r) => r.map(escape).join(",")).join("\r\n");
}

/** Saves a CSV file that Excel opens directly (the byte-order mark keeps non-Latin letters intact). */
export function downloadCsv(name: string, header: string[], rows: Cell[][]) {
  const blob = new Blob(["﻿", toCsv(header, rows)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${name}-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
