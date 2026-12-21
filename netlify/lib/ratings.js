// Age ratings (US) as TMDB orders them; used to validate filters and pick ratings

export const MOVIE_CERTIFICATIONS = ['G', 'PG', 'PG-13', 'R', 'NC-17']
export const TV_CERTIFICATIONS = ['TV-Y', 'TV-Y7', 'TV-G', 'TV-PG', 'TV-14', 'TV-MA']

/**
 * The US age rating of a movie from TMDB release_dates: prefer the theatrical
 * release (type 3), then any US release with a rating.
 */
export const movieCertification = releaseDates => {
    const us = (releaseDates && releaseDates.results || []).find(r => r.iso_3166_1 === 'US')
    const rated = (us && us.release_dates || []).filter(r => r.certification)
    const theatrical = rated.find(r => r.type === 3)
    return (theatrical || rated[0] || {}).certification || ''
}

/** The US age rating of a TV show from TMDB content_ratings. */
export const tvCertification = contentRatings => {
    const us = (contentRatings && contentRatings.results || []).find(r => r.iso_3166_1 === 'US')
    return (us && us.rating) || ''
}
