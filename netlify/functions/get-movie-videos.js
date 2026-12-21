import {tmdb, cachedJson, handle, API_URL} from '../lib/tmdb.js';

export default handle(async (params) => {
    const movieId = encodeURIComponent(params.get('movieId') || '1');
    return cachedJson(await tmdb(`${API_URL}movie/${movieId}/videos?language=en-US`), 86400);
});
