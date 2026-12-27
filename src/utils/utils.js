export function getExpiryTime(club, minutes) {
    const now = new Date()
    return club ? now.getTime() + minutes*60000 : now.setDate(now.getDate() + 1);
}

/**
 * TMDB sends release and first-air dates as calendar days ("YYYY-MM-DD").
 * `new Date("2023-09-21")` parses that as UTC midnight, which is still the
 * previous day in every time zone west of UTC, so detail pages showed the
 * wrong day (and the wrong year for New Year releases). Build a local date
 * from the parts instead, so the calendar day TMDB sent is the one shown.
 */
export function parseDateOnly(value) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || '')
    if (!match) return new Date(value)
    return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
}
