import {tmdb, cachedJson, handle, API_URL} from '../lib/tmdb.js';
import {discoverFilters} from '../lib/filters.js';
import {MOVIE_CERTIFICATIONS} from '../lib/ratings.js';

export default handle(async (params) => {
    const term = params.get('term') || '';
    const page = Number(params.get('page')) || 1;
    // One or more numeric genre ids, comma-separated (TMDB: comma = movie has all of them)
    const genreParam = params.get('genre') || '';
    const genre = /^\d+(,\d+)*$/.test(genreParam) ? genreParam : '';
    // Age rating and year ranges
    const filters = discoverFilters(params, MOVIE_CERTIFICATIONS, 'primary_release_date');

    let url;
    if (term) {
        // TMDB search can't filter by genre, rating or year; the client narrows results
        url = `${API_URL}search/movie?language=en-US&query=${encodeURIComponent(term)}&page=${page}`;
    } else if (genre || filters) {
        const genreFilter = genre ? `&with_genres=${genre}` : '';
        url = `${API_URL}discover/movie?language=en-US&sort_by=popularity.desc&include_adult=false${genreFilter}${filters}&page=${page}`;
    } else {
        url = `${API_URL}movie/popular?language=en-US&page=${page}`;
    }
    return cachedJson(await tmdb(url));
});
