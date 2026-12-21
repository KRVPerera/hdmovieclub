import {useCallback, useContext, useEffect, useMemo, useRef, useState} from "react"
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

// `genre` is a comma-separated list of ids; a movie must have every one of them
const hasGenre = (movie, genre) =>
    !genre || (Array.isArray(movie.genre_ids)
        && genre.split(',').every(id => movie.genre_ids.includes(Number(id))))

// Parse ?genre=28,16 into unique numeric ids, in the order they were picked
const parseGenres = value => [...new Set((value || '').split(',').filter(id => /^\d+$/.test(id)))]

const matchesTerm = (movie, term) =>
    !term || Boolean(movie.title && movie.title.toUpperCase().includes(term.toUpperCase()))

export const useHomeFetch = () => {
    const [gState] = useContext(Context)
    // The search term (?q=) and genres (?genre=28,16) live in the URL, so Back from a
    // movie page, a refresh, or a shared link all return to the same results.
    const [searchParams, setSearchParams] = useSearchParams();
    const searchTerm = searchParams.get('q') || '';
    const genreParam = searchParams.get('genre') || '';
    const genres = useMemo(() => parseGenres(genreParam), [genreParam]);
    // Canonical form for fetching and caching: the same set in any order is one query
    const genre = [...genres].sort((a, b) => a - b).join(',');

    const current = useRef({searchTerm, genres});
    current.current = {searchTerm, genres};
    const setParamsRef = useRef(setSearchParams);
    setParamsRef.current = setSearchParams;

    const buildParams = (term, genreIds) => {
        const params = {}
        if (term) params.q = term
        if (genreIds.length) params.genre = genreIds.join(',')
        return params
    }

    const setSearchTerm = useCallback((term) => {
        const next = term.trim();
        const {searchTerm: currentTerm, genres: currentGenres} = current.current;
        if (next === currentTerm) return;
        // Starting a search adds a history entry (Back returns to the previous list);
        // refining an existing search replaces it, so typing doesn't flood history.
        setParamsRef.current(buildParams(next, currentGenres), {replace: Boolean(currentTerm)});
    }, []);

    // Add a genre to the filter, or remove it if it's already selected.
    // Each change is a history entry, so Back undoes it.
    const toggleGenre = useCallback((genreId) => {
        const {searchTerm: currentTerm, genres: currentGenres} = current.current;
        const id = String(genreId);
        const next = currentGenres.includes(id)
            ? currentGenres.filter(g => g !== id)
            : [...currentGenres, id];
        setParamsRef.current(buildParams(currentTerm, next));
    }, []);

    // Remove every genre filter ("All")
    const clearGenres = useCallback(() => {
        const {searchTerm: currentTerm, genres: currentGenres} = current.current;
        if (!currentGenres.length) return;
        setParamsRef.current(buildParams(currentTerm, []));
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
    const fetchMovies = async (page, term, genreId, clubOnState, allClubMovies) => {
        const id = ++requestId.current
        try {
            setError(false)
            setLoading(true)
            let movies;
            if (clubOnState && (term || genreId)) {
                // Wait until the full club list has loaded
                if (!allClubMovies) return
                movies = {
                    ...allClubMovies,
                    results: allClubMovies.results.filter(movie =>
                        matchesTerm(movie, term) && hasGenre(movie, genreId)),
                }
            } else if (clubOnState) {
                movies = await API.fetchHdMovieClubMovies(term, page)
            } else {
                // Without a search, TMDB filters by genre itself (discover);
                // TMDB search can't, so search results are narrowed here.
                movies = await API.fetchMovies(term, page, term ? '' : genreId)
                if (term && genreId) {
                    movies = {...movies, results: movies.results.filter(movie => hasGenre(movie, genreId))}
                }
            }
            if (id !== requestId.current) return // newer filters have been chosen
            setState(prevState => ({
                ...movies,
                query: term,
                genre: genreId,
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
    }
}
