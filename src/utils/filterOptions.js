// Choices for the range sliders. Age ratings are TMDB's US certifications, in order.

export const MOVIE_AGE_RATINGS = ['G', 'PG', 'PG-13', 'R', 'NC-17']
export const TV_AGE_RATINGS = ['TV-Y', 'TV-Y7', 'TV-G', 'TV-PG', 'TV-14', 'TV-MA']

export const FIRST_YEAR = 1900
export const LAST_YEAR = new Date().getFullYear() + 1 // include announced releases
export const YEARS = Array.from({length: LAST_YEAR - FIRST_YEAR + 1}, (_, i) => String(FIRST_YEAR + i))

/** True when a movie/show's date (YYYY-MM-DD) falls inside a [fromYear, toYear] range. */
export const inYearRange = (date, years) => {
    if (!years) return true
    const year = Number((date || '').slice(0, 4))
    return Boolean(year) && year >= Number(years[0]) && year <= Number(years[1])
}
