import {tmdb, cachedJson, handle, API_URL} from '../lib/tmdb.js';
import {discoverFilters} from '../lib/filters.js';
import {TV_CERTIFICATIONS} from '../lib/ratings.js';

// Popular TV shows filtered by genre (all listed), age rating and first-air year
export default handle(async (params) => {
    const page = Number(params.get('page')) || 1;
    const genreParam = params.get('genre') || '';
    const genre = /^\d+(,\d+)*$/.test(genreParam) ? genreParam : '';
    const genreFilter = genre ? `&with_genres=${genre}` : '';
    const filters = discoverFilters(params, TV_CERTIFICATIONS, 'first_air_date');
    return cachedJson(await tmdb(
        `${API_URL}discover/tv?language=en-US&sort_by=popularity.desc&include_adult=false${genreFilter}${filters}&page=${page}`
    ));
});
