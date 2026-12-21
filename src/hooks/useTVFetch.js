import {useState, useEffect, useMemo} from "react"
import API from "../API"

// Helpers
import {isPersistedState} from "../helpers";

const cacheKey = id => "tv-v3-" + id

// A cached entry is only usable if it holds a fully loaded tv
const isComplete = (value, id) =>
    Boolean(value && value.name && Array.isArray(value.actors) && String(value.id) === String(id))

export const useTVFetch = tvId => {
    const [state, setState] = useState({})
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(false)
    const [searchTerm, setSearchTerm] = useState("")

    useEffect(() => {
        let cancelled = false

        const fetchData = async () => {
            try {
                setLoading(true)
                setError(false)

                const [data, credits] = await Promise.all([
                    API.fetchTV(tvId),
                    API.fetchTVCredits(tvId),
                ])
                if (cancelled) return
                if (!data || !data.name) throw new Error("Not found")

                const crew = Array.isArray(credits && credits.crew) ? credits.crew : []
                setState({
                    ...data,
                    actors: Array.isArray(credits && credits.cast) ? credits.cast : [],
                    directors: crew.filter(member => member.job === 'Director'),
                })
            } catch (e) {
                if (!cancelled) setError(true)
            } finally {
                if (!cancelled) setLoading(false)
            }
        }

        try {
            const cached = isPersistedState(cacheKey(tvId))
            if (isComplete(cached, tvId)) {
                setState(cached)
                setError(false)
                setLoading(false)
                return
            }
        } catch (e) {
            sessionStorage.removeItem(cacheKey(tvId))
        }
        fetchData()
        return () => {
            cancelled = true
        }
    }, [tvId])

    // Save only complete data for the tv being shown
    useEffect(() => {
        if (!isComplete(state, tvId)) return
        try {
            sessionStorage.setItem(cacheKey(tvId), JSON.stringify(state))
        } catch (e) {
            // storage full: caching is optional
        }
    }, [tvId, state])

    // Derived during render, so it is always a list (never stale or an object)
    const actorList = useMemo(() => {
        const actors = Array.isArray(state.actors) ? state.actors : []
        if (!searchTerm) return actors
        const term = searchTerm.toUpperCase()
        return actors.filter(actor => actor.name && actor.name.toUpperCase().includes(term))
    }, [state.actors, searchTerm])

    return {state, loading, error, setSearchTerm, actorList}
}
