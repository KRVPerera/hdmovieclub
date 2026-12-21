import '@testing-library/jest-dom/vitest'
import {afterEach, vi} from 'vitest'
import {cleanup} from '@testing-library/react'

// react-player loads its players with dynamic imports Node can't resolve in tests;
// a stub is enough, since tests don't play video
vi.mock('react-player', () => ({
    default: ({url}) => <div data-testid="video-player" data-url={url}/>,
}))

// Node 25+ has its own localStorage global, which is undefined unless Node is started
// with --localstorage-file and hides jsdom's. Give tests a working in-memory one.
if (!globalThis.localStorage) {
    const store = new Map()
    const memoryStorage = {
        getItem: key => (store.has(String(key)) ? store.get(String(key)) : null),
        setItem: (key, value) => store.set(String(key), String(value)),
        removeItem: key => store.delete(String(key)),
        clear: () => store.clear(),
        key: i => Array.from(store.keys())[i] ?? null,
        get length() {
            return store.size
        },
    }
    Object.defineProperty(globalThis, 'localStorage', {value: memoryStorage, configurable: true})
}

// Browser APIs that jsdom doesn't provide
window.scrollTo = vi.fn()
Element.prototype.scrollBy = vi.fn()
globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
}

afterEach(() => {
    cleanup()
    sessionStorage.clear()
    localStorage.clear()
    vi.clearAllMocks()
})
