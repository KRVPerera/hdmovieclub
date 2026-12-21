import {useState, useEffect} from "react"
import API from "../API"

// Helpers
import {isPersistedState} from "../helpers";
import {getExpiryTime} from "../utils/utils"

const storageKey = "tvGenres.v2"

const initialState = {
    genres : []
}

export const useTVGenreFetch = () => {
    const [state, setState] = useState(initialState)
    const [error, setError] = useState(false)

    const fetchTVGenres = async () => {
        try {
            setError(false)

            const tvGenres = await API.fetchTVGenres()

            setState({
                genres : Array.isArray(tvGenres.genres) ? tvGenres.genres : []
            })

        } catch (error) {
            setError(true)
        }
    }

    useEffect(() => {
        const sessionState = isPersistedState(storageKey)
        // An empty list means a fetch hadn't finished when it was saved
        if (sessionState && Array.isArray(sessionState.genres) && sessionState.genres.length) {
            setState(sessionState)
            return
        }
        fetchTVGenres()
    }, [])

    // write to session storage
    useEffect(() => {
        if (state.genres.length) sessionStorage.setItem(storageKey, JSON.stringify(state))
    }, [state])

    return {state, error}
}
