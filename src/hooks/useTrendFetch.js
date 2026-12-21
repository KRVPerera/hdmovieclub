import {useContext, useEffect, useRef, useState} from "react"
import API from "../API";

import {Context} from "../Store";
import {getExpiryTime} from "../utils/utils"
import {useGenreParam, hasAllGenres} from "./useGenreParam";
import {useRangeParam} from "./useRangeParam";
import {TV_AGE_RATINGS, YEARS, inYearRange} from "../utils/filterOptions";

const initialState = {
    page: 0,
    results: [],
    total_pages: 0,
    total_results: 0
}

// Bump the version when the cached shape changes, so old caches are ignored
const storageKey = "trendingMoviesState.v4"
const storageHDMovieClubKey = "hdMovieClubTrendFetch.v4"

// Trending (or genre-filtered) shows are cached per tab; the club list in localStorage
const cacheFor = (club, genre) => {
    const base = club ? storageHDMovieClubKey : storageKey
    return {store: club ? localStorage : sessionStorage, key: genre ? `${base}:g=${genre}` : base}
}

const readCache = (club, genre) => {
    const {store, key} = cacheFor(club, genre)
    try {
        const item = JSON.parse(store.getItem(key))
        if (!item || Date.now() > item.expiry) {
            store.removeItem(key)
            return null
        }
        // An empty list means a fetch hadn't finished when it was saved
        return item.value && item.value.results && item.value.results.length ? item.value : null
    } catch (e) {
        return null
    }
}

const writeCache = (club, genre, value) => {
    const {store, key} = cacheFor(club, genre)
    try {
        store.setItem(key, JSON.stringify({value, expiry: getExpiryTime(club, 30)}))
    } catch (e) {
        // storage full: caching is optional
    }
}

// Fetch every page of the club TV list (it's a short, curated list)
const fetchAllClubShows = async () => {
    const first = await API.fetchHdMovieClubShows(1)
    const total = Number(first.total_pages) || 1
    const rest = await Promise.all(
        Array.from({length: Math.max(0, total - 1)}, (_, i) => API.fetchHdMovieClubShows(i + 2).catch(() => null))
    )
    return {
        ...first,
        page: total,
        results: [first, ...rest].filter(r => r && Array.isArray(r.results)).flatMap(r => r.results),
    }
}

export const useTrendFetch = () => {
    const [gState] = useContext(Context)
    const club = gState.clubOnState
    // TV genres (?tvgenre=18,80) live in the URL, like the movie filter
    const {ids: genres, key: genreKey, toggle: toggleGenre, clear: clearGenres} = useGenreParam('tvgenre')
    // Age rating (?tvrating=TV-Y..TV-14) and first-air year (?tvyears=2000..2020) ranges
    const age = useRangeParam('tvrating', TV_AGE_RATINGS)
    const years = useRangeParam('tvyears', YEARS)
    // Everything that selects the list, in one value for fetching and caching
    const genre = [genreKey, age.key, years.key].some(Boolean)
        ? [genreKey, age.key, years.key].join('|') : ''

    const [state, setState] = useState(initialState)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(false)
    const [isLoadingMore, setIsLoadingMore] = useState(false)
    const requestId = useRef(0)

    // Trending can't be filtered by genre; with genres selected, show the most
    // popular shows that have all of them instead.
    // `filterKey` is "genres|ageLow..ageHigh|yearLow..yearHigh" (parts may be empty)
    const fetchPage = (page, clubOnState, filterKey) => {
        if (clubOnState) return API.fetchHdMovieClubShows(page)
        if (!filterKey) return API.fetchTrendingTVs(page)
        const [genreIds = '', ageKey = '', yearsKey = ''] = filterKey.split('|')
        const ranges = {age: ageKey ? ageKey.split('..') : null, years: yearsKey ? yearsKey.split('..') : null}
        return ranges.age || ranges.years
            ? API.fetchTVByGenre(genreIds, page, ranges)
            : API.fetchTVByGenre(genreIds, page)
    }

    // Page 1 loads two TMDB pages (40 shows) so the bar fills wide screens;
    // later calls append one page at a time.
    const fetchTrendingTvs = async (page, clubOnState, genreKey) => {
        const id = ++requestId.current
        try {
            setError(false)
            setLoading(true)

            let loaded
            if (clubOnState && genreKey) {
                // Filter the whole club list, so matches on later pages aren't missed
                // Club entries have no age rating, so only genre and year apply here
                const [genreIds = '', , yearsKey = ''] = genreKey.split('|')
                const yearRange = yearsKey ? yearsKey.split('..') : null
                const all = await fetchAllClubShows()
                loaded = [{
                    ...all,
                    results: all.results.filter(tv =>
                        hasAllGenres(tv, genreIds) && inYearRange(tv.first_air_date, yearRange)),
                }]
            } else {
                const pages = page === 1 ? [1, 2] : [page]
                const responses = await Promise.all(
                    pages.map(p => fetchPage(p, clubOnState, genreKey).catch(() => null))
                )
                // Ignore failed pages and pages past the end (short lists have only one)
                loaded = responses.filter(r =>
                    r && Array.isArray(r.results) && (!r.total_pages || r.page <= r.total_pages))
                if (loaded.length === 0) throw new Error('No trending data')
            }
            if (id !== requestId.current) return // the filter changed meanwhile

            const last = loaded[loaded.length - 1]
            const newResults = loaded.flatMap(r => r.results)

            setState(prevState => {
                const results = page > 1 ? [...prevState.results, ...newResults] : newResults
                // TMDB can repeat a show across pages; keep the first copy
                const seen = new Set()
                return {
                    ...last,
                    club: clubOnState,
                    genre: genreKey,
                    results: results.filter(tv => !seen.has(tv.id) && seen.add(tv.id)),
                }
            })
        } catch (error) {
            if (id === requestId.current) setError(true)
        } finally {
            if (id === requestId.current) setLoading(false)
        }
    }

    // Initial render, club switch and every TV genre change
    useEffect(() => {
        const cached = readCache(club, genre)
        if (cached) {
            requestId.current++ // ignore any fetch still in flight
            setLoading(false)
            setState(cached)
            return
        }
        setState(initialState)
        fetchTrendingTvs(1, club, genre)
    }, [club, genre])

    // Load more
    useEffect(() => {
        if (!isLoadingMore) return
        setIsLoadingMore(false)
        if (state.total_pages && state.page >= state.total_pages) return // nothing left
        fetchTrendingTvs(state.page + 1, club, genre)
    }, [isLoadingMore, state.page, state.total_pages, club, genre])

    // Save results for this mode and filter, never the empty starting state
    useEffect(() => {
        if (!state.results.length || state.club !== club || (state.genre || '') !== genre) return
        writeCache(club, genre, state)
    }, [state, club, genre])

    return {
        state, loading, error, setIsLoadingMore,
        // Club list size (or matches when filtered); also correct from the cache
        tvCount: club && genre ? state.results.length : state.total_results,
        genres, toggleGenre, clearGenres,
        age, years,
        // The club list has no age ratings to filter by
        ageApplies: !club,
    }
}
