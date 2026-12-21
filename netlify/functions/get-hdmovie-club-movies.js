import {tmdb, cachedJson, handle, HDMC_LIST_URL} from '../lib/tmdb.js';

export default handle(async (params) => {
    const page = Number(params.get('page')) || 1;
    return cachedJson(await tmdb(`${HDMC_LIST_URL}&page=${page}`));
});
