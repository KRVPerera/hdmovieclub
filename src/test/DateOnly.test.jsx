import React from 'react'
import {afterAll, beforeAll, beforeEach, describe, expect, it, vi} from 'vitest'
import {screen} from '@testing-library/react'
import API from '../API'
import Movie from '../components/Movie'
import TV from '../components/TV'
import {parseDateOnly} from '../utils/utils'
import {renderRoute} from './render'
import {movie, tv, credits, tvCredits} from './fixtures'

vi.mock('../API', () => ({
    default: {
        fetchMovie: vi.fn(),
        fetchCredits: vi.fn(),
        fetchMovieVideos: vi.fn(),
        fetchTV: vi.fn(),
        fetchTVCredits: vi.fn(),
    },
}))

// The bug only shows west of UTC: a date-only string is parsed as UTC midnight,
// which is the previous evening in New York.
const originalTz = process.env.TZ
beforeAll(() => { process.env.TZ = 'America/New_York' })
afterAll(() => {
    if (originalTz === undefined) delete process.env.TZ
    else process.env.TZ = originalTz
})

describe('dates on detail pages', () => {
    beforeEach(() => {
        API.fetchMovie.mockResolvedValue(movie)
        API.fetchCredits.mockResolvedValue(credits)
        API.fetchMovieVideos.mockResolvedValue({results: []})
        API.fetchTV.mockResolvedValue(tv)
        API.fetchTVCredits.mockResolvedValue(tvCredits)
    })

    it('parseDateOnly keeps the calendar day in a western time zone', () => {
        const date = parseDateOnly('2023-09-21')
        expect([date.getFullYear(), date.getMonth(), date.getDate()]).toEqual([2023, 8, 21])
    })

    it('shows the movie release date and year TMDB sent, not the previous day', async () => {
        renderRoute('/movie/101', '/movie/:movieId', <Movie/>)
        expect(await screen.findByText('Sep 21, 2023')).toBeInTheDocument()
        expect(screen.getAllByText(/Test Movie \(2023\)/).length).toBeGreaterThan(0)
    })

    it('keeps a New Year movie release in the correct year', async () => {
        API.fetchMovie.mockResolvedValue({...movie, release_date: '2027-01-01'})
        renderRoute('/movie/101', '/movie/:movieId', <Movie/>)
        expect(await screen.findByText('Jan 1, 2027')).toBeInTheDocument()
        expect(screen.getAllByText(/Test Movie \(2027\)/).length).toBeGreaterThan(0)
    })

    it('shows the TV first-air date and year TMDB sent, not the previous day', async () => {
        renderRoute('/tv/202', '/tv/:tvId', <TV/>)
        expect(await screen.findByText('Jan 1, 2020')).toBeInTheDocument()
        expect(screen.getAllByText(/Test Show \(2020\)/).length).toBeGreaterThan(0)
    })
})
