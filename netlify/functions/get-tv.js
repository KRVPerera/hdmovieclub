import {tmdb, cachedJson, handle, API_URL} from '../lib/tmdb.js';
import {tvCertification} from '../lib/ratings.js';

// A TV show with its US age rating and YouTube trailers, in one request
export default handle(async (params) => {
    const tvId = encodeURIComponent(params.get('tvId') || '1');
    const {content_ratings: contentRatings, videos, ...tv} =
        await tmdb(`${API_URL}tv/${tvId}?language=en-US&append_to_response=content_ratings,videos`);

    const youtube = (videos && videos.results || []).filter(v => v.site === 'YouTube');
    // Trailers first; shows without one often have a teaser
    const trailers = youtube.filter(v => v.type === 'Trailer');
    return cachedJson({
        ...tv,
        certification: tvCertification(contentRatings),
        trailers: trailers.length ? trailers : youtube.filter(v => v.type === 'Teaser'),
    }, 86400);
});
