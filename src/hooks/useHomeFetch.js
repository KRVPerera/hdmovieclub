import {useCallback, useContext, useEffect, useRef, useState} from "react"
import {useSearchParams} from "react-router-dom"
import API from "../API";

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

// Where a result list is cached. Popular movies and each search term are cached
// per tab (sessionStorage); the club list in localStorage. Club search is filtered
// locally from the full club list, so it isn't cached.
const cacheFor = (club, term) => {
    if (club) return term ? null : {store: localStorage, key: storageKeyHDMovieClub}
    return {store: sessionStorage, key: term ? `${storageKey}:${term}` : storageKey}
}

const readCache = (club, term) => {
    const cache = cacheFor(club, term)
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

const writeCache = (club, term, value) => {
    const cache = cacheFor(club, term)
    if (!cache) return
    try {
        cache.store.setItem(cache.key, JSON.stringify({value, expiry: getExpiryTime(club, 30)}))
    } catch (e) {
        // Storage full or unavailable: caching is only an optimisation
    }
}


export const useHomeFetch = () => {
    const [gState] = useContext(Context)
    // The search term lives in the URL (/?q=...), so Back from a movie page,
    // a refresh, or a shared link all return to the same results.
    const [searchParams, setSearchParams] = useSearchParams();
    const searchTerm = searchParams.get('q') || '';
    const termRef = useRef(searchTerm);
    termRef.current = searchTerm;
    const setParamsRef = useRef(setSearchParams);
    setParamsRef.current = setSearchParams;

    const setSearchTerm = useCallback((term) => {
        const next = term.trim();
        if (next === termRef.current) return;
        // Starting a search adds a history entry (Back returns to the home list);
        // refining an existing search replaces it, so typing doesn't flood history.
        setParamsRef.current(next ? {q: next} : {}, {replace: Boolean(termRef.current)});
    }, []);
    const [state, setState] = useState(initialState)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(false)
    const [isLoadingMore, setIsLoadingMore] = useState(false)
    const [allHDClubMovie, setAllHDClubMovie] = useState()
    const requestId = useRef(0)

    const club = gState.clubOnState
    // Only club search needs the full club list
    const clubSearchList = club && searchTerm ? allHDClubMovie : null

    // Results are tagged with the search and mode they belong to, so they are
    // never cached under the wrong key while the search is changing.
    const fetchMovies = async (page, term, clubOnState, allClubMovies) => {
        const id = ++requestId.current
        try {
            setError(false)
            setLoading(true)
            let movies;
            if (clubOnState && term) {
                // Club search filters the full club list; wait until it has loaded
                if (!allClubMovies) return
                movies = {
                    ...allClubMovies,
                    results: allClubMovies.results.filter(movie =>
                        movie.title && movie.title.toUpperCase().includes(term.toUpperCase())),
                }
            } else {
                movies = clubOnState
                    ? await API.fetchHdMovieClubMovies(term, page)
                    : await API.fetchMovies(term, page)
            }
            if (id !== requestId.current) return // a newer search has started
            setState(prevState => ({
                ...movies,
                query: term,
                club: clubOnState,
                results: page > 1 ? [...prevState.results, ...movies.results] : [...movies.results],
            }))
        } catch (error) {
            if (id === requestId.current) setError(true)
        } finally {
            if (id === requestId.current) setLoading(false)
        }
    }

    // Full club list, used for club search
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

    // Initial render and every search: use the cache if there is one, otherwise fetch
    useEffect(() => {
        const cached = readCache(club, searchTerm)
        if (cached) {
            requestId.current++ // ignore any fetch still in flight
            setLoading(false)
            setState(cached)
            return
        }
        setState(initialState)
        fetchMovies(1, searchTerm, club, clubSearchList)
    }, [searchTerm, club, clubSearchList])

    // Load more
    useEffect(() => {
        if (!isLoadingMore) return
        setIsLoadingMore(false)
        fetchMovies(state.page + 1, searchTerm, club, clubSearchList)
    }, [isLoadingMore, searchTerm, state.page, club, clubSearchList])

    // Save results, including pages added with Load More, so Back restores them
    useEffect(() => {
        if (!state.results.length || state.query !== searchTerm || state.club !== club) return
        writeCache(club, searchTerm, state)
    }, [state, searchTerm, club])

    // Club list size; also correct when the state comes from the cache
    const movieCount = state.total_results

    return {state, loading, error, searchTerm, setSearchTerm, setIsLoadingMore, movieCount}
}
