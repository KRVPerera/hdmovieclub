import {useCallback, useMemo, useRef} from "react"
import {useSearchParams} from "react-router-dom"

// Parse "28,16" into unique numeric ids, in the order they were picked
export const parseGenres = value =>
    [...new Set((value || '').split(',')
        .filter(id => /^\d+$/.test(id))
        .map(id => id.replace(/^0+/, '') || '0'))]

// `genre` is a comma-separated list of ids; an item must have every one of them
export const hasAllGenres = (item, genre) =>
    !genre || (Array.isArray(item.genre_ids)
        && genre.split(',').every(id => item.genre_ids.includes(Number(id))))

/**
 * A genre filter stored in one URL parameter (e.g. ?genre=28,16 or ?tvgenre=18).
 * Changing it leaves every other parameter alone, so the movie and TV filters and
 * the search can be combined. Each change is a history entry, so Back undoes it.
 *
 * Returns the selected ids (in the order picked), a canonical sorted `key` for
 * fetching and caching, and `toggle` / `clear` actions.
 */
export const useGenreParam = name => {
    const [searchParams, setSearchParams] = useSearchParams()
    const raw = searchParams.get(name) || ''
    const ids = useMemo(() => parseGenres(raw), [raw])
    const key = useMemo(() => [...ids].sort((a, b) => a - b).join(','), [ids])

    const idsRef = useRef(ids)
    idsRef.current = ids
    const setRef = useRef(setSearchParams)
    setRef.current = setSearchParams

    const write = useCallback(next => {
        setRef.current(prev => {
            const params = new URLSearchParams(prev)
            if (next.length) params.set(name, next.join(','))
            else params.delete(name)
            return params
        })
    }, [name])

    // Add a genre, or remove it if it's already selected
    const toggle = useCallback(genreId => {
        const id = String(genreId)
        const current = idsRef.current
        write(current.includes(id) ? current.filter(g => g !== id) : [...current, id])
    }, [write])

    const clear = useCallback(() => {
        if (idsRef.current.length) write([])
    }, [write])

    return {ids, key, toggle, clear}
}
