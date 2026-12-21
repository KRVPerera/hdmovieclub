import {tmdb, cachedJson, handle, API_URL} from '../lib/tmdb.js';

export default handle(async (params) => {
    const term = params.get('term') || '';
    const page = Number(params.get('page')) || 1;
    const url = term
        ? `${API_URL}search/movie?language=en-US&query=${encodeURIComponent(term)}&page=${page}`
        : `${API_URL}movie/popular?language=en-US&page=${page}`;
    return cachedJson(await tmdb(url));
});
