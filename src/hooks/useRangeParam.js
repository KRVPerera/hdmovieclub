import {useCallback, useMemo, useRef} from "react"
import {useSearchParams} from "react-router-dom"

/**
 * A min–max range over an ordered list of `steps`, stored in one URL parameter as
 * "low..high" (e.g. ?rating=PG..R or ?years=1990..2010). The full range means
 * "no filter" and is left out of the URL. Other parameters are never touched.
 *
 * Returns the slider position as step indexes, the selected values (or null when
 * not filtering), a canonical `key` for fetching and caching, and `set` / `clear`.
 */
export const useRangeParam = (name, steps) => {
    const [searchParams, setSearchParams] = useSearchParams()
    const raw = searchParams.get(name) || ''
    const last = steps.length - 1

    const indexes = useMemo(() => {
        const [low, high] = raw.split('..')
        const lo = steps.indexOf(low)
        const hi = steps.indexOf(high)
        return lo >= 0 && hi >= lo ? [lo, hi] : [0, last]
    }, [raw, steps, last])

    const active = indexes[0] > 0 || indexes[1] < last
    const values = active ? [steps[indexes[0]], steps[indexes[1]]] : null
    const key = values ? values.join('..') : ''

    const setRef = useRef(setSearchParams)
    setRef.current = setSearchParams

    // Each change is a history entry, so Back undoes it
    const set = useCallback(([lo, hi]) => {
        setRef.current(prev => {
            const params = new URLSearchParams(prev)
            if (lo <= 0 && hi >= last) params.delete(name)
            else params.set(name, `${steps[lo]}..${steps[hi]}`)
            return params
        })
    }, [name, steps, last])

    const clear = useCallback(() => set([0, last]), [set, last])

    return {indexes, values, active, key, set, clear}
}
