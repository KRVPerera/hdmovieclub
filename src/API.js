import {
    SEARCH_BASE_URL,
    API_URL,
    API_KEY,
    REQUEST_TOKEN_URL,
    LOGIN_URL,
    SESSION_ID_URL,
    GET_TRENDING_MOVIE_URL,
    GET_TRENDING_TV_URL,
    SEARCH_LIST_URL,
    SEARCH_LIST_TV_URL,
    GET_MOVIE,
    GET_MOVIE_VIDEOS,
    FIND_SEARCH_LIST_URL
} from './config';

// Age rating / year ranges as query parameters for the discover functions
// ranges: {age: ['PG', 'R'] | null, years: ['1990', '2010'] | null}
const rangeParams = ranges => {
    if (!ranges) return ''
    const params = []
    if (ranges.age) params.push(`cert_gte=${encodeURIComponent(ranges.age[0])}`, `cert_lte=${encodeURIComponent(ranges.age[1])}`)
    if (ranges.years) params.push(`year_gte=${ranges.years[0]}`, `year_lte=${ranges.years[1]}`)
    return params.map(p => `&${p}`).join('')
}

const defaultConfig = {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json'
    }
};

const apiSettings = {
    fetchMovies: async (searchTerm, page, genre, ranges) => {
        const genreParam = genre ? `&genre=${encodeURIComponent(genre)}` : ""
        const endpoint = `${SEARCH_BASE_URL}&term=${encodeURIComponent(searchTerm)}&page=${page}${genreParam}${rangeParams(ranges)}`
        const response = await fetch(endpoint)
        const data = await response.json();
        return data;
    },
    fetchHdMovieClubMovies: async (searchTerm, page) => {
        if (searchTerm === "") {
            const endpoint = `${SEARCH_LIST_URL}&page=${page}`;
            return await (await fetch(endpoint)).json();
        } else {
            const endpoint = `${FIND_SEARCH_LIST_URL}&page=${page}&term=${encodeURIComponent(searchTerm)}`;
            return await (await fetch(endpoint)).json();
        }
    },
    fetchHdMovieClubAllMovies: async () => {
        const endpoint = `${FIND_SEARCH_LIST_URL}`;
        return await (await fetch(endpoint)).json();
    },
    fetchHdMovieClubShows: async (page) => {
        const endpoint = `${SEARCH_LIST_TV_URL}&page=${page}`;
        return await (await fetch(endpoint)).json();
    },
    fetchTrendingMovies: async (page) => {
        const endpoint = `${GET_TRENDING_MOVIE_URL}&page=${page}`;
        return await (await fetch(endpoint)).json();
    },
    // Popular TV shows with every listed genre, e.g. "18,80" (Netlify function)
    fetchTVByGenre: async (genre, page, ranges) => {
        const endpoint = `/.netlify/functions/discover-tv?genre=${encodeURIComponent(genre)}&page=${page}${rangeParams(ranges)}`;
        return await (await fetch(endpoint)).json();
    },
    fetchTrendingTVs: async (page) => {
        const endpoint = `${GET_TRENDING_TV_URL}&page=${page}`;
        return await (await fetch(endpoint)).json();
    },
    fetchMovie: async movieId => {
        const endpoint = `${GET_MOVIE}&movieId=${movieId}`;
        return await (await fetch(endpoint)).json();
    },
    fetchMovieVideos: async movieId => {
        const endpoint = `${GET_MOVIE_VIDEOS}&movieId=${movieId}`;
        return await (await fetch(endpoint)).json();
    },
    fetchPerson: async person_id => {
        const endpoint = `${API_URL}person/${person_id}?api_key=${API_KEY}`;
        return await (await fetch(endpoint)).json();
    },
    fetchMovieGenres: async () => {
        const endpoint = `${API_URL}genre/movie/list?api_key=${API_KEY}`;
        return await (await fetch(endpoint)).json();
    },
    fetchCredits: async movieId => {
        const creditsEndpoint = `${API_URL}movie/${movieId}/credits?api_key=${API_KEY}`;
        return await (await fetch(creditsEndpoint)).json();
    },
    // Show details plus US age rating and trailers (Netlify function)
    fetchTV: async tvId => {
        const endpoint = `/.netlify/functions/get-tv?tvId=${encodeURIComponent(tvId)}`;
        return await (await fetch(endpoint)).json();
    },
    fetchTVGenres: async () => {
        const endpoint = `${API_URL}genre/tv/list?api_key=${API_KEY}`;
        return await (await fetch(endpoint)).json();
    },
    fetchTVCredits: async tvId => {
        const creditsEndpoint = `${API_URL}tv/${tvId}/aggregate_credits?api_key=${API_KEY}`;
        return await (await fetch(creditsEndpoint)).json();
    },
    // Bonus material below for login
    getRequestToken: async () => {
        const reqToken = await (await fetch(REQUEST_TOKEN_URL)).json();
        return reqToken.request_token;
    },
    authenticate: async (requestToken, username, password) => {
        const bodyData = {
            username,
            password,
            request_token: requestToken
        };
        // First authenticate the requestToken
        const data = await (
            await fetch(LOGIN_URL, {
                ...defaultConfig,
                body: JSON.stringify(bodyData)
            })
        ).json();
        // Then get the sessionId with the requestToken
        if (data.success) {
            const sessionId = await (
                await fetch(SESSION_ID_URL, {
                    ...defaultConfig,
                    body: JSON.stringify({request_token: requestToken})
                })
            ).json();
            return sessionId;
        }
    },
    rateMovie: async (sessionId, movieId, value) => {
        const endpoint = `${API_URL}movie/${movieId}/rating?api_key=${API_KEY}&session_id=${sessionId}`;

        const rating = await (
            await fetch(endpoint, {
                ...defaultConfig,
                body: JSON.stringify({value})
            })
        ).json();

        return rating;
    }
};

export default apiSettings;
