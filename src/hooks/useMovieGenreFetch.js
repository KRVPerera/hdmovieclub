import {useState, useEffect} from "react"
import API from "../API"

// Helpers
import {isPersistedStateInLocal} from "../helpers";

const storageKey = "movieGenres.v2"

const initialState = {
    genres : []
}

export const useMovieGenreFetch = () => {
    const [state, setState] = useState(initialState)
    const [error, setError] = useState(false)

    const fetchMovieGenres = async () => {
        try {
            setError(false)
            const movieGenres = await API.fetchMovieGenres()
            setState({
                genres : Array.isArray(movieGenres.genres) ? movieGenres.genres : []
            })

        } catch (error) {
            setError(true)
        }
    }

    useEffect(() => {
        const itemStr = isPersistedStateInLocal(storageKey)
        // An empty list means a fetch hadn't finished when it was saved
        if (itemStr && Array.isArray(itemStr.genres) && itemStr.genres.length) {
            setState(itemStr)
            return
        }
        fetchMovieGenres()
    }, [])

    // write to session storage
    useEffect(() => {
        if (state.genres.length) localStorage.setItem(storageKey, JSON.stringify(state))
    }, [state])

    return {state, error}
}
