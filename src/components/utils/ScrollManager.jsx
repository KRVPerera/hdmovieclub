import {useEffect, useLayoutEffect, useRef} from 'react'
import {useLocation, useNavigationType} from 'react-router-dom'

const STORAGE_KEY = 'scrollPositions'
const MAX_ENTRIES = 50
const RESTORE_TIMEOUT_MS = 4000

const readPositions = () => {
    try {
        return JSON.parse(sessionStorage.getItem(STORAGE_KEY)) || {}
    } catch (e) {
        return {}
    }
}

const savePosition = (key, y) => {
    try {
        const positions = readPositions()
        delete positions[key]
        positions[key] = y
        // Keep only the most recent entries
        const keys = Object.keys(positions)
        keys.slice(0, Math.max(0, keys.length - MAX_ENTRIES)).forEach(k => delete positions[k])
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(positions))
    } catch (e) {
        // storage unavailable: restoring is best effort
    }
}

/**
 * Remembers the scroll position of each history entry. Back/Forward returns to it,
 * waiting for the page to grow as its data and images load; new pages start at the top.
 */
const ScrollManager = () => {
    const {key, pathname} = useLocation()
    const navigationType = useNavigationType()
    const keyRef = useRef(key)
    const pathRef = useRef(pathname)

    useEffect(() => {
        if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual'
    }, [])

    // Save the position as the user scrolls, under whichever entry is current
    useEffect(() => {
        let frame = 0
        const onScroll = () => {
            cancelAnimationFrame(frame)
            frame = requestAnimationFrame(() => savePosition(keyRef.current, window.scrollY))
        }
        window.addEventListener('scroll', onScroll, {passive: true})
        return () => {
            cancelAnimationFrame(frame)
            window.removeEventListener('scroll', onScroll)
        }
    }, [])

    useLayoutEffect(() => {
        keyRef.current = key
        const pageChanged = pathRef.current !== pathname
        pathRef.current = pathname

        if (navigationType !== 'POP') {
            // New page: start at the top. Same page with a new search or filter
            // (query string only): stay put, the page handles its own scrolling.
            if (pageChanged) window.scrollTo(0, 0)
            return
        }

        const target = readPositions()[key]
        if (!target) return

        let finished = false
        const userEvents = ['wheel', 'touchstart', 'keydown', 'mousedown']
        const observer = new ResizeObserver(() => tryRestore())
        let timer = 0

        const finish = () => {
            if (finished) return
            finished = true
            observer.disconnect()
            clearTimeout(timer)
            userEvents.forEach(e => window.removeEventListener(e, finish))
        }

        function tryRestore() {
            if (finished) return
            window.scrollTo(0, target)
            if (Math.abs(window.scrollY - target) < 2) finish()
        }

        // Keep trying while content loads; stop if the user takes over
        observer.observe(document.body)
        userEvents.forEach(e => window.addEventListener(e, finish, {passive: true}))
        timer = setTimeout(finish, RESTORE_TIMEOUT_MS)
        tryRestore()

        return finish
    }, [key, pathname, navigationType])

    return null
}

export default ScrollManager
