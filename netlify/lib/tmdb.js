const API_KEY = process.env.REACT_APP_API_KEY;

export const API_URL = 'https://api.themoviedb.org/3/';
export const API_URL_V4 = 'https://api.themoviedb.org/4/';
export const HDMC_LIST_URL = `${API_URL_V4}list/7104814?language=en-US`;

/** Fetch a TMDB URL (api_key appended) and return parsed JSON. */
export const tmdb = async (url) => {
    const sep = url.includes('?') ? '&' : '?';
    const res = await fetch(`${url}${sep}api_key=${API_KEY}`, {headers: {Accept: 'application/json'}});
    if (!res.ok) {
        const err = new Error(`TMDB responded ${res.status}`);
        err.status = res.status;
        throw err;
    }
    return res.json();
};

/**
 * JSON response cached on Netlify's CDN, so repeat requests never hit
 * the function or TMDB. Cache key includes the query string.
 */
export const cachedJson = (data, cdnSeconds = 3600) =>
    Response.json(data, {
        headers: {
            'Cache-Control': 'public, max-age=300',
            'Netlify-CDN-Cache-Control': `public, durable, s-maxage=${cdnSeconds}, stale-while-revalidate=86400`,
            'Netlify-Vary': 'query',
        },
    });

export const errorJson = (error) =>
    Response.json({error: String(error.message || error)}, {status: error.status || 502});

/** Wrap a handler so upstream failures become JSON errors instead of crashes. */
export const handle = (fn) => async (req, context) => {
    try {
        return await fn(new URL(req.url).searchParams, req, context);
    } catch (e) {
        return errorJson(e);
    }
};
