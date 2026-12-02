// Malaysia is UTC+8 all year (no daylight saving), so a fixed offset is exact.
export const TIME_ZONE = 'Asia/Kuala_Lumpur'

// The calendar date (YYYY-MM-DD) in Malaysia for an instant. Defaults to now.
export const klDate = (instant = new Date()) => instant.toLocaleDateString('en-CA', { timeZone: TIME_ZONE })

// The UTC instant at the start of a Malaysian calendar date (YYYY-MM-DD).
export const klDateToUtc = (date: string) => new Date(`${date}T00:00:00+08:00`)
