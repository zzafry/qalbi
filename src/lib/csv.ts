// RFC 4180 CSV. A cell starting with = + - @ (or a tab/return) gets a leading ' so a spreadsheet never runs it
// as a formula: names are typed in by people.
export function toCsv(rows: (string | number)[][]) {
  const cell = (value: string | number) => {
    let text = String(value)
    if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`
    return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
  }
  return rows.map((row) => row.map(cell).join(',')).join('\r\n') + '\r\n'
}
