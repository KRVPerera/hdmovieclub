// Turns the age rating / year query parameters into TMDB discover parameters.
// Only known ratings and 4-digit years are passed on.

const YEAR = /^\d{4}$/

/**
 * @param params URLSearchParams with optional cert_gte, cert_lte, year_gte, year_lte
 * @param certifications allowed US ratings, e.g. MOVIE_CERTIFICATIONS
 * @param dateField 'primary_release_date' (movies) or 'first_air_date' (TV)
 * @returns a query string fragment starting with "&", or "" when nothing is filtered
 */
export const discoverFilters = (params, certifications, dateField) => {
    const parts = []
    const certGte = params.get('cert_gte')
    const certLte = params.get('cert_lte')
    const validGte = certifications.includes(certGte)
    const validLte = certifications.includes(certLte)
    if (validGte || validLte) {
        parts.push('certification_country=US')
        if (validGte) parts.push(`certification.gte=${encodeURIComponent(certGte)}`)
        if (validLte) parts.push(`certification.lte=${encodeURIComponent(certLte)}`)
    }
    const yearGte = params.get('year_gte')
    const yearLte = params.get('year_lte')
    if (YEAR.test(yearGte || '')) parts.push(`${dateField}.gte=${yearGte}-01-01`)
    if (YEAR.test(yearLte || '')) parts.push(`${dateField}.lte=${yearLte}-12-31`)
    return parts.map(p => `&${p}`).join('')
}
