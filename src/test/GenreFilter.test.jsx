import React from 'react'
import {describe, it, expect, vi, beforeEach} from 'vitest'
import {screen, within, fireEvent, waitFor} from '@testing-library/react'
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
        fetchMovieGenres: vi.fn(),
    },
}))

// "Popular One" is Action + Drama, "Popular Two" has no known genre.
// The fake server applies the genre filter like TMDB discover does: every listed genre.
const fakeFetchMovies = (term, page, genre) => Promise.resolve({
    ...popular,
    results: popular.results.filter(m =>
        !genre || genre.split(',').every(id => m.genre_ids.includes(Number(id)))),
})

const renderHome = (url = '/') => renderRoute(url, '/', <Home/>)
const filterRow = () => screen.getByRole('group', {name: 'Filter by genre'})
const pressed = el => el.closest('[aria-pressed]').getAttribute('aria-pressed')

describe('Genre filter', () => {
    beforeEach(() => {
        API.fetchMovies.mockImplementation(fakeFetchMovies)
        API.fetchMovieGenres.mockResolvedValue(movieGenres)
        API.fetchTrendingTVs.mockImplementation(page => Promise.resolve(trendingPage(page)))
    })

    it('filters by the genre clicked on a movie card and highlights it', async () => {
        renderHome()
        const card = (await screen.findByAltText(/Popular One/)).closest('a').parentElement
        fireEvent.click(await within(card).findByText('Action'))

        expect(await screen.findByText('Popular Action movies')).toBeInTheDocument()
        expect(API.fetchMovies).toHaveBeenLastCalledWith('', 1, '28')
        await waitFor(() => expect(screen.queryByAltText(/Popular Two/)).not.toBeInTheDocument())
        expect(pressed(within(filterRow()).getByText('Action'))).toBe('true')
        expect(pressed(within(filterRow()).getByText('All'))).toBe('false')
    })

    it('adds an unselected genre to the filter instead of replacing the current one', async () => {
        renderHome()
        fireEvent.click(within(await screen.findByRole('group', {name: 'Filter by genre'})).getByText('Drama'))
        expect(await screen.findByText('Popular Drama movies')).toBeInTheDocument()
        expect(API.fetchMovies).toHaveBeenLastCalledWith('', 1, '18')

        fireEvent.click(within(filterRow()).getByText('Action'))
        expect(await screen.findByText('Popular Drama & Action movies')).toBeInTheDocument()
        // Both stay selected; ids are sent in a stable order
        expect(pressed(within(filterRow()).getByText('Drama'))).toBe('true')
        expect(pressed(within(filterRow()).getByText('Action'))).toBe('true')
        expect(API.fetchMovies).toHaveBeenLastCalledWith('', 1, '18,28')
        expect(await screen.findByAltText(/Popular One/)).toBeInTheDocument()
    })

    it('adds a genre clicked on a movie card to the existing filter', async () => {
        renderHome('/?genre=18')
        const card = (await screen.findByAltText(/Popular One/)).closest('a').parentElement
        fireEvent.click(within(card).getByText('Action'))
        expect(await screen.findByText('Popular Drama & Action movies')).toBeInTheDocument()
        expect(pressed(within(filterRow()).getByText('Drama'))).toBe('true')
    })

    it('removes only the clicked genre when it is already selected', async () => {
        renderHome('/?genre=28,18')
        expect(await screen.findByText('Popular Action & Drama movies')).toBeInTheDocument()
        fireEvent.click(within(filterRow()).getByText('Action'))
        expect(await screen.findByText('Popular Drama movies')).toBeInTheDocument()
        expect(pressed(within(filterRow()).getByText('Drama'))).toBe('true')
        expect(pressed(within(filterRow()).getByText('Action'))).toBe('false')
    })

    it('clears every genre with "All"', async () => {
        renderHome('/?genre=28,18')
        expect(await screen.findByText('Popular Action & Drama movies')).toBeInTheDocument()
        fireEvent.click(within(filterRow()).getByText('All'))
        expect(await screen.findByText('Popular movies')).toBeInTheDocument()
        expect(await screen.findByAltText(/Popular Two/)).toBeInTheDocument()
        expect(pressed(within(filterRow()).getByText('All'))).toBe('true')
    })

    it('applies a genre from the URL on load', async () => {
        renderHome('/?genre=18')
        expect(await screen.findByText('Popular Drama movies')).toBeInTheDocument()
        expect(API.fetchMovies).toHaveBeenCalledWith('', 1, '18')
    })

    it('narrows search results by genre without changing the search', async () => {
        renderHome('/?q=popular&genre=18')
        expect(await screen.findByText('Search Result in Drama')).toBeInTheDocument()
        expect(await screen.findByAltText(/Popular One/)).toBeInTheDocument()
        expect(screen.queryByAltText(/Popular Two/)).not.toBeInTheDocument()
        // TMDB search can't filter by genre, so the genre isn't sent with a search
        expect(API.fetchMovies).toHaveBeenCalledWith('popular', 1, '')
        expect(screen.getByPlaceholderText('Search Movies')).toHaveValue('popular')
    })

    it('narrows search results to movies with all selected genres', async () => {
        renderHome('/?q=popular&genre=28,18')
        expect(await screen.findByAltText(/Popular One/)).toBeInTheDocument()
        expect(screen.queryByAltText(/Popular Two/)).not.toBeInTheDocument()
    })

    it('says so when nothing in the search matches the genre', async () => {
        renderHome('/?q=popular&genre=35')
        expect(await screen.findByText(/No .*movies found for "popular"/)).toBeInTheDocument()
    })
})
