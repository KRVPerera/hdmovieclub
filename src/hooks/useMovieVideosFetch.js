import {useState, useEffect} from "react"
import API from "../API"

// Helpers
import {isPersistedState} from "../helpers";

const cacheKey = id => "movieVideos-v2-" + id

export const useMovieVideosFetch = movieId => {
    const [movieVideos, setMovieVideos] = useState([])
    const [loadingVideos, setLoadingVideos] = useState(true)
    const [errorVideos, setErrorVideos] = useState(false)

    useEffect(() => {
        let cancelled = false

        const fetchMovieVideos = async () => {
            try {
                setLoadingVideos(true)
                setErrorVideos(false)

                const videos = await API.fetchMovieVideos(movieId)
                if (cancelled) return
                const trailers = (Array.isArray(videos && videos.results) ? videos.results : [])
                    .filter(data => data.site === 'YouTube' && data.type === 'Trailer')
                setMovieVideos(trailers)
                try {
                    sessionStorage.setItem(cacheKey(movieId), JSON.stringify(trailers))
                } catch (e) {
                    // caching is optional
                }
            } catch (error) {
                if (!cancelled) setErrorVideos(true)
            } finally {
                if (!cancelled) setLoadingVideos(false)
            }
        }

        try {
            const cached = isPersistedState(cacheKey(movieId))
            if (Array.isArray(cached)) {
                setMovieVideos(cached)
                setErrorVideos(false)
                setLoadingVideos(false)
                return
            }
        } catch (error) {
            sessionStorage.removeItem(cacheKey(movieId))
        }
        setMovieVideos([])
        fetchMovieVideos()
        return () => {
            cancelled = true
        }
    }, [movieId])

    return {movieVideos, loadingVideos, errorVideos}
}
