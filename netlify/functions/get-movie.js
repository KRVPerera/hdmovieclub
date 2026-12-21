import {tmdb, cachedJson, handle, API_URL} from '../lib/tmdb.js';
import {movieCertification} from '../lib/ratings.js';

export default handle(async (params) => {
    const movieId = encodeURIComponent(params.get('movieId') || '1');
    const {release_dates: releaseDates, ...movie} =
        await tmdb(`${API_URL}movie/${movieId}?language=en-US&append_to_response=release_dates`);
    // Send only the US age rating, not every country's release list
    return cachedJson({...movie, certification: movieCertification(releaseDates)}, 86400);
});
