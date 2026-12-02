import { describe, expect, it } from 'vitest'
import { toCsv } from './csv'

describe('toCsv', () => {
  it('quotes commas, quotes and new lines', () => {
    expect(toCsv([['a,b', 'say "hi"', 'two\nlines', 3]])).toBe('"a,b","say ""hi""","two\nlines",3\r\n')
  })

  it('stops a spreadsheet running a cell as a formula', () => {
    expect(toCsv([['=HYPERLINK("x")', '+1', '-1', '@SUM(A1)', 'Aminah']])).toBe(
      `"'=HYPERLINK(""x"")",'+1,'-1,'@SUM(A1),Aminah\r\n`,
    )
  })

  it('keeps Malay and Arabic text as it is', () => {
    expect(toCsv([['Nur ‘Aisyah', 'إِقْلَابٌ']])).toBe('Nur ‘Aisyah,إِقْلَابٌ\r\n')
  })
})
