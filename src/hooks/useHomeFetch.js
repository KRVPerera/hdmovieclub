import {useCallback, useContext, useEffect, useRef, useState} from "react"
import {useSearchParams} from "react-router-dom"
import API from "../API";
import {useGenreParam, hasAllGenres as hasGenre} from "./useGenreParam";
import {useRangeParam} from "./useRangeParam";
import {MOVIE_AGE_RATINGS, YEARS, inYearRange} from "../utils/filterOptions";

// helpers
import {Context} from "../Store";
import {getExpiryTime} from "../utils/utils"

const initialState = {
    page: 0,
    results: [],
    total_pages: 0,
    total_results: 0
}

// Bump the version when the cached shape changes, so old caches are ignored
const storageKey = "homeState.v2"
const storageKeyHDMovieClub = "hdMovieClubInfo.v2"
const storageKeyHDMovieClubAllMovies = "hdMovieClubInfoAllMovies.v2"

// Where a result list is cached. Popular movies, each search and each genre are
// cached per tab (sessionStorage); the unfiltered club list in localStorage. Filtered
// club lists come from the full club list locally, so they aren't cached.
const cacheFor = (club, term, genre) => {
    if (club) return term || genre ? null : {store: localStorage, key: storageKeyHDMovieClub}
    return {
        store: sessionStorage,
        key: term || genre ? `${storageKey}:q=${term}:g=${genre}` : storageKey,
    }
}

const readCache = (club, term, genre) => {
    const cache = cacheFor(club, term, genre)
    if (!cache) return null
    try {
        const item = JSON.parse(cache.store.getItem(cache.key))
        if (!item || Date.now() > item.expiry) {
            cache.store.removeItem(cache.key)
            return null
        }
        // Never trust an empty list: it means a fetch hadn't finished when it was saved
        return item.value && item.value.results && item.value.results.length ? item.value : null
    } catch (e) {
        return null
    }
}

const writeCache = (club, term, genre, value) => {
    const cache = cacheFor(club, term, genre)
    if (!cache) return
    try {
        cache.store.setItem(cache.key, JSON.stringify({value, expiry: getExpiryTime(club, 30)}))
    } catch (e) {
        // Storage full or unavailable: caching is only an optimisation
    }
}

const matchesTerm = (movie, term) =>
    !term || Boolean(movie.title && movie.title.toUpperCase().includes(term.toUpperCase()))

export const useHomeFetch = () => {
    const [gState] = useContext(Context)
    // The search term (?q=) and movie genres (?genre=28,16) live in the URL, so Back
    // from a movie page, a refresh, or a shared link all return to the same results.
    const [searchParams, setSearchParams] = useSearchParams();
    const searchTerm = searchParams.get('q') || '';
    const {ids: genres, key: genreKey, toggle: toggleGenre, clear: clearGenres} = useGenreParam('genre');
    // Age rating (?rating=PG..R) and release year (?years=1990..2010) ranges
    const age = useRangeParam('rating', MOVIE_AGE_RATINGS);
    const years = useRangeParam('years', YEARS);
    // Everything that selects the list, in one value for fetching and caching
    const genre = [genreKey, age.key, years.key].some(Boolean)
        ? [genreKey, age.key, years.key].join('|') : '';

    const termRef = useRef(searchTerm);
    termRef.current = searchTerm;
    const setParamsRef = useRef(setSearchParams);
    setParamsRef.current = setSearchParams;

    const setSearchTerm = useCallback((term) => {
        const next = term.trim();
        const currentTerm = termRef.current;
        if (next === currentTerm) return;
        // Only the search changes; other filters in the URL are kept.
        // Starting a search adds a history entry (Back returns to the previous list);
        // refining an existing search replaces it, so typing doesn't flood history.
        setParamsRef.current(prev => {
            const params = new URLSearchParams(prev);
            if (next) params.set('q', next);
            else params.delete('q');
            return params;
        }, {replace: Boolean(currentTerm)});
    }, []);

    const [state, setState] = useState(initialState)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(false)
    const [isLoadingMore, setIsLoadingMore] = useState(false)
    const [allHDClubMovie, setAllHDClubMovie] = useState()
    const requestId = useRef(0)

    const club = gState.clubOnState
    // Searching or filtering the club list works on the full club list
    const clubFilterList = club && (searchTerm || genre) ? allHDClubMovie : null

    // Results are tagged with the search, genre and mode they belong to, so they
    // are never cached under the wrong key while the filters are changing.
    // `filterKey` is "genres|ageLow..ageHigh|yearLow..yearHigh" (parts may be empty)
    const fetchMovies = async (page, term, filterKey, clubOnState, allClubMovies) => {
        const [genreId = '', ageKey = '', yearsKey = ''] = (filterKey || '').split('|')
        const yearRange = yearsKey ? yearsKey.split('..') : null
        const ranges = {age: ageKey ? ageKey.split('..') : null, years: yearRange}
        const hasRanges = Boolean(ranges.age || ranges.years)
        const id = ++requestId.current
        try {
            setError(false)
            setLoading(true)
            let movies;
            if (clubOnState && (term || filterKey)) {
                // Wait until the full club list has loaded. Club entries have no age
                // rating, so only genre and year apply here.
                if (!allClubMovies) return
                movies = {
                    ...allClubMovies,
                    results: allClubMovies.results.filter(movie =>
                        matchesTerm(movie, term) && hasGenre(movie, genreId)
                        && inYearRange(movie.release_date, yearRange)),
                }
            } else if (clubOnState) {
                movies = await API.fetchHdMovieClubMovies(term, page)
            } else if (term) {
                // TMDB search can't filter, so search results are narrowed here
                // (genre and year; search results carry no age rating)
                movies = await API.fetchMovies(term, page, '')
                if (genreId || yearRange) {
                    movies = {
                        ...movies,
                        results: movies.results.filter(movie =>
                            hasGenre(movie, genreId) && inYearRange(movie.release_date, yearRange)),
                    }
                }
            } else {
                // Without a search, TMDB filters everything itself (discover)
                movies = hasRanges
                    ? await API.fetchMovies('', page, genreId, ranges)
                    : await API.fetchMovies('', page, genreId)
            }
            if (id !== requestId.current) return // newer filters have been chosen
            setState(prevState => ({
                ...movies,
                query: term,
                genre: filterKey, // tag the results with the full cache key, including ranges
                club: clubOnState,
                results: page > 1 ? [...prevState.results, ...movies.results] : [...movies.results],
            }))
        } catch (error) {
            if (id === requestId.current) setError(true)
        } finally {
            if (id === requestId.current) setLoading(false)
        }
    }

    // Full club list, used for club search and genre filtering
    useEffect(() => {
        if (!club) return
        try {
            const item = JSON.parse(localStorage.getItem(storageKeyHDMovieClubAllMovies))
            if (item && Date.now() <= item.expiry && item.value && item.value.results) {
                setAllHDClubMovie(item.value)
                return
            }
        } catch (e) {
            // fall through and fetch
        }
        API.fetchHdMovieClubAllMovies().then(movies => {
            if (!movies || !Array.isArray(movies.results)) return
            setAllHDClubMovie(movies)
            try {
                localStorage.setItem(storageKeyHDMovieClubAllMovies,
                    JSON.stringify({value: movies, expiry: getExpiryTime(club, 30)}))
            } catch (e) {
                // caching is optional
            }
        }).catch(() => setError(true))
    }, [club])

    // Initial render and every filter change: use the cache if there is one, otherwise fetch
    useEffect(() => {
        const cached = readCache(club, searchTerm, genre)
        if (cached) {
            requestId.current++ // ignore any fetch still in flight
            setLoading(false)
            setState(cached)
            return
        }
        setState(initialState)
        fetchMovies(1, searchTerm, genre, club, clubFilterList)
    }, [searchTerm, genre, club, clubFilterList])

    // Load more
    useEffect(() => {
        if (!isLoadingMore) return
        setIsLoadingMore(false)
        fetchMovies(state.page + 1, searchTerm, genre, club, clubFilterList)
    }, [isLoadingMore, searchTerm, genre, state.page, club, clubFilterList])

    // Save results, including pages added with Load More, so Back restores them
    useEffect(() => {
        if (!state.results.length || state.query !== searchTerm
            || (state.genre || '') !== genre || state.club !== club) return
        writeCache(club, searchTerm, genre, state)
    }, [state, searchTerm, genre, club])

    // Club list size (or the number of matches when searching/filtering it);
    // also correct when the state comes from the cache
    const movieCount = club && (searchTerm || genre) ? state.results.length : state.total_results

    return {
        state, loading, error, searchTerm, setSearchTerm,
        genres, toggleGenre, clearGenres, setIsLoadingMore, movieCount,
        age, years,
        // Search results and club lists have no age ratings to filter by
        ageApplies: !searchTerm && !club,
    }
}
