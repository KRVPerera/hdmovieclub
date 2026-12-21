import {tmdb, cachedJson, handle, HDMC_LIST_URL} from '../lib/tmdb.js';

export default handle(async () => {
    const data = await tmdb(`${HDMC_LIST_URL}&page=1`);
    const totalPages = Number(data.total_pages) || 1;

    // Fetch the remaining pages in parallel (previously sequential, and the last page was skipped)
    const rest = await Promise.all(
        Array.from({length: totalPages - 1}, (_, i) => tmdb(`${HDMC_LIST_URL}&page=${i + 2}`))
    );

    data.results = [data.results, ...rest.map((p) => p.results)].flat();
    data.page = 'all';
    return cachedJson(data);
});
