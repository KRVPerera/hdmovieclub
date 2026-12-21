import React from 'react'
import {describe, it, expect, vi, beforeEach} from 'vitest'
import {screen} from '@testing-library/react'
import API from '../API'
import TV from '../components/TV'
import {renderRoute} from './render'
import {tv, tvCredits} from './fixtures'

vi.mock('../API', () => ({
    default: {
        fetchTV: vi.fn(),
        fetchTVCredits: vi.fn(),
        fetchTVGenres: vi.fn(),
    },
}))

describe('TV page', () => {
    beforeEach(() => {
        API.fetchTV.mockResolvedValue(tv)
        API.fetchTVCredits.mockResolvedValue(tvCredits)
        API.fetchTVGenres.mockResolvedValue({genres: [{id: 18, name: 'Drama'}]})
    })

    it('renders the show and its cast on a fresh load', async () => {
        renderRoute('/tv/202', '/tv/:tvId', <TV/>)
        expect(await screen.findByText('Sam Star')).toBeInTheDocument()
        expect(screen.getAllByText(/Test Show/).length).toBeGreaterThan(0)
        expect(screen.getByText('83%')).toBeInTheDocument()
    })

    it('links each genre pill to the home page with the trending bar filtered', async () => {
        renderRoute('/tv/202', '/tv/:tvId', <TV/>)
        const pill = await screen.findByRole('link', {name: 'Drama'})
        expect(pill).toHaveAttribute('href', '/?tvgenre=18')
    })

    it('shows the US age rating', async () => {
        renderRoute('/tv/202', '/tv/:tvId', <TV/>)
        expect(await screen.findByText('TV-14')).toBeInTheDocument()
    })

    it('shows trailers for the show', async () => {
        renderRoute('/tv/202', '/tv/:tvId', <TV/>)
        const thumb = await screen.findByAltText('Official Trailer')
        expect(screen.getAllByTestId('video-player').some(p => p.dataset.url.includes('abc123'))).toBe(true)
        expect(thumb).toHaveAttribute('src', expect.stringContaining('abc123'))
    })

    it('shows no trailer section when the show has none', async () => {
        API.fetchTV.mockResolvedValue({...tv, trailers: []})
        renderRoute('/tv/202', '/tv/:tvId', <TV/>)
        await screen.findByText('Sam Star')
        expect(screen.queryByAltText('Official Trailer')).not.toBeInTheDocument()
    })

    it('shows an error message when TMDB fails', async () => {
        API.fetchTV.mockRejectedValue(new Error('network'))
        renderRoute('/tv/202', '/tv/:tvId', <TV/>)
        expect(await screen.findByText(/Something went wrong/)).toBeInTheDocument()
    })
})
