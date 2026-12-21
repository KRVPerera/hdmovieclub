import {tmdb, cachedJson, handle, API_URL} from '../lib/tmdb.js';

export default handle(async (params) => {
    const term = params.get('term') || '';
    const page = Number(params.get('page')) || 1;
    // One or more numeric genre ids, comma-separated (TMDB: comma = movie has all of them)
    const genreParam = params.get('genre') || '';
    const genre = /^\d+(,\d+)*$/.test(genreParam) ? genreParam : '';

    let url;
    if (term) {
        // TMDB search can't filter by genre; the client narrows search results itself
        url = `${API_URL}search/movie?language=en-US&query=${encodeURIComponent(term)}&page=${page}`;
    } else if (genre) {
        url = `${API_URL}discover/movie?language=en-US&sort_by=popularity.desc&include_adult=false&with_genres=${genre}&page=${page}`;
    } else {
        url = `${API_URL}movie/popular?language=en-US&page=${page}`;
    }
    return cachedJson(await tmdb(url));
});
