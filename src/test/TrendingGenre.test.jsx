import React from 'react'
import {describe, it, expect, vi, beforeEach} from 'vitest'
import {screen, within, fireEvent} from '@testing-library/react'
import API from '../API'
import Home from '../components/Home'
import {renderRoute} from './render'
import {popular, movieGenres, trendingPage} from './fixtures'

vi.mock('../API', () => ({
    default: {
        fetchMovies: vi.fn(),
        fetchHdMovieClubMovies: vi.fn(),
        fetchHdMovieClubAllMovies: vi.fn(),
        fetchHdMovieClubShows: vi.fn(),
        fetchTrendingTVs: vi.fn(),
        fetchTVByGenre: vi.fn(),
        fetchMovieGenres: vi.fn(),
        fetchTVGenres: vi.fn(),
    },
}))

const tvGenres = {genres: [{id: 18, name: 'Drama'}, {id: 80, name: 'Crime'}, {id: 10765, name: 'Sci-Fi & Fantasy'}]}

// A fake discover endpoint: one show per page, named after the genres asked for
const fakeTVByGenre = (genre, page) => Promise.resolve({
    page, total_pages: 3, total_results: 60,
    results: [{id: 5000 + page, name: `Genre ${genre} show ${page}`, poster_path: '/g.jpg', genre_ids: genre.split(',').map(Number)}],
})

const renderHome = (url = '/') => renderRoute(url, '/', <Home/>)
const tvRow = () => screen.getByRole('group', {name: 'Filter shows by genre'})
const movieRow = () => screen.getByRole('group', {name: 'Filter by genre'})
const pressed = el => el.closest('[aria-pressed]').getAttribute('aria-pressed')

describe('Trending bar genre filter', () => {
    beforeEach(() => {
        API.fetchMovies.mockResolvedValue(popular)
        API.fetchMovieGenres.mockResolvedValue(movieGenres)
        API.fetchTVGenres.mockResolvedValue(tvGenres)
        API.fetchTrendingTVs.mockImplementation(page => Promise.resolve(trendingPage(page)))
        API.fetchTVByGenre.mockImplementation(fakeTVByGenre)
    })

    it('shows trending when no TV genre is selected', async () => {
        renderHome()
        expect(await screen.findByAltText(/Trending 1/)).toBeInTheDocument()
        expect(screen.getByText('Trending Shows')).toBeInTheDocument()
        expect(pressed(within(await screen.findByRole('group', {name: 'Filter shows by genre'})).getByText('All'))).toBe('true')
        expect(API.fetchTVByGenre).not.toHaveBeenCalled()
    })

    it('filters the bar by a TV genre and adds more genres', async () => {
        renderHome()
        fireEvent.click(within(await screen.findByRole('group', {name: 'Filter shows by genre'})).getByText('Drama'))
        expect(await screen.findByText('Popular Drama Shows')).toBeInTheDocument()
        expect(await screen.findByAltText(/Genre 18 show 1/)).toBeInTheDocument()
        expect(API.fetchTVByGenre).toHaveBeenCalledWith('18', 1)
        expect(API.fetchTVByGenre).toHaveBeenCalledWith('18', 2)
        expect(screen.queryByAltText(/Trending 1/)).not.toBeInTheDocument()

        fireEvent.click(within(tvRow()).getByText('Crime'))
        expect(await screen.findByText('Popular Drama & Crime Shows')).toBeInTheDocument()
        expect(API.fetchTVByGenre).toHaveBeenLastCalledWith('18,80', expect.any(Number))
        expect(pressed(within(tvRow()).getByText('Drama'))).toBe('true')
        expect(pressed(within(tvRow()).getByText('Crime'))).toBe('true')
    })

    it('removes one TV genre, and "All" goes back to trending', async () => {
        renderHome('/?tvgenre=18,80')
        expect(await screen.findByText('Popular Drama & Crime Shows')).toBeInTheDocument()
        fireEvent.click(within(tvRow()).getByText('Crime'))
        expect(await screen.findByText('Popular Drama Shows')).toBeInTheDocument()
        fireEvent.click(within(tvRow()).getByText('All'))
        expect(await screen.findByText('Trending Shows')).toBeInTheDocument()
        expect(await screen.findByAltText(/Trending 1/)).toBeInTheDocument()
    })

    it('keeps the movie filter and the TV filter independent', async () => {
        renderHome('/?genre=28&tvgenre=18')
        expect(await screen.findByText('Popular Action movies')).toBeInTheDocument()
        expect(await screen.findByText('Popular Drama Shows')).toBeInTheDocument()

        // Changing the TV filter leaves the movie filter alone...
        fireEvent.click(within(tvRow()).getByText('Crime'))
        expect(await screen.findByText('Popular Drama & Crime Shows')).toBeInTheDocument()
        expect(screen.getByText('Popular Action movies')).toBeInTheDocument()

        // ...and changing the movie filter leaves the TV filter alone
        fireEvent.click(within(movieRow()).getByText('All'))
        expect(await screen.findByText('Popular movies')).toBeInTheDocument()
        expect(screen.getByText('Popular Drama & Crime Shows')).toBeInTheDocument()
    })
})
