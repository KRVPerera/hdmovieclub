import {useContext, useEffect, useState} from "react"
import API from "../API";

// helpers
import {isPersistedState, isPersistedStateInLocal} from "../helpers"
import {Context} from "../Store";
import {getExpiryTime} from "../utils/utils"

const initialState = {
    page: 0,
    results: [],
    total_pages: 0,
    total_results: 0
}

// Bump the version when the cached shape changes, so old caches are ignored
const storageKey = "trendingMoviesState.v3"
const storageHDMovieClubKey = "hdMovieClubTrendFetch.v3"

export const useTrendFetch = () => {
    const [gState] = useContext(Context)
    const [state, setState] = useState(initialState)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(false)
    const [isLoadingMore, setIsLoadingMore] = useState(false)

    const fetchPage = (page, clubOnState) =>
        clubOnState ? API.fetchHdMovieClubShows(page) : API.fetchTrendingTVs(page)

    // Page 1 loads two TMDB pages (40 shows) so the bar fills wide screens;
    // later calls append one page at a time.
    const fetchTrendingTvs = async (page, clubOnState) => {
        try {
            setError(false)
            setLoading(true)

            const pages = page === 1 ? [1, 2] : [page]
            const responses = await Promise.all(
                pages.map(p => fetchPage(p, clubOnState).catch(() => null))
            )
            // Ignore failed pages and pages past the end (short lists have only one)
            const loaded = responses.filter(r =>
                r && Array.isArray(r.results) && (!r.total_pages || r.page <= r.total_pages))
            if (loaded.length === 0) throw new Error('No trending data')

            const last = loaded[loaded.length - 1]
            const newResults = loaded.flatMap(r => r.results)

            setState(prevState => {
                const results = page > 1 ? [...prevState.results, ...newResults] : newResults
                // TMDB trending can repeat a show across pages; keep the first copy
                const seen = new Set()
                return {
                    ...last,
                    club: clubOnState,
                    results: results.filter(tv => !seen.has(tv.id) && seen.add(tv.id)),
                }
            })
        } catch (error) {
            setError(true)
        }
        setLoading(false)
    }

    // initial render
    useEffect(() => {
        try {
            let itemStr;
            if (!gState.clubOnState) {
                itemStr = isPersistedState(storageKey)
            } else {
                itemStr = isPersistedStateInLocal(storageHDMovieClubKey)
            }
            if (itemStr) {
                const now = new Date()
                if (now.getTime() > itemStr.expiry) {
                    if (!gState.clubOnState) {
                        sessionStorage.removeItem(storageKey)
                    } else {
                        localStorage.removeItem(storageHDMovieClubKey)
                    }
                } else if (itemStr.value && itemStr.value.results && itemStr.value.results.length) {
                    // An empty list means a fetch hadn't finished when it was saved
                    setState(itemStr.value)
                    return
                }
            }
        } catch (error) {
            sessionStorage.removeItem(storageKey);
            localStorage.removeItem(storageHDMovieClubKey);
        }

        setState(initialState)
        fetchTrendingTvs(1, gState.clubOnState)
    }, [gState.clubOnState])

    // load more
    useEffect(() => {
        if (!isLoadingMore) return;

        setIsLoadingMore(false);
        if (state.total_pages && state.page >= state.total_pages) return; // nothing left
        fetchTrendingTvs(state.page + 1, gState.clubOnState)

    }, [isLoadingMore, state.page, state.total_pages, gState.clubOnState])

    // write to sessionStorage
    useEffect(() => {
        // Skip the empty starting state and state left over from the other mode
        if (!state.results.length || state.club !== gState.clubOnState) return
        try {
            const item = {
                value: state,
                expiry: getExpiryTime(gState.clubOnState, 30),
            }
            if (!gState.clubOnState) {
                sessionStorage.setItem(storageKey, JSON.stringify(item))
            } else {
                localStorage.setItem(storageHDMovieClubKey, JSON.stringify(item))
            }
        } catch (error) {
            sessionStorage.removeItem(storageKey);
            localStorage.removeItem(storageHDMovieClubKey);
        }
    }, [state, gState.clubOnState])

    // Club list size, also correct when state comes from the browser cache
    return {state, loading, error, setIsLoadingMore, tvCount: state.total_results}
}