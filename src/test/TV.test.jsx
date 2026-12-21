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

    it('shows an error message when TMDB fails', async () => {
        API.fetchTV.mockRejectedValue(new Error('network'))
        renderRoute('/tv/202', '/tv/:tvId', <TV/>)
        expect(await screen.findByText(/Something went wrong/)).toBeInTheDocument()
    })
})
