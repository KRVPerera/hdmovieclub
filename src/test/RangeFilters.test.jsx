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
        fetchTVByGenre: vi.fn(),
        fetchMovieGenres: vi.fn(),
        fetchTVGenres: vi.fn(),
    },
}))

const renderHome = (url = '/') => renderRoute(url, '/', <Home/>)
const movieRanges = () => screen.getByRole('group', {name: 'Filter movies by age rating and year'})
const showRanges = () => screen.getByRole('group', {name: 'Filter shows by age rating and year'})
const openRanges = group => fireEvent.click(within(group).getByRole('button', {name: /Age & year/}))

describe('Age rating and year sliders', () => {
    beforeEach(() => {
        API.fetchMovies.mockResolvedValue(popular)
        API.fetchMovieGenres.mockResolvedValue(movieGenres)
        API.fetchTVGenres.mockResolvedValue({genres: [{id: 18, name: 'Drama'}]})
        API.fetchTrendingTVs.mockImplementation(page => Promise.resolve(trendingPage(page)))
        API.fetchTVByGenre.mockImplementation((genre, page) => Promise.resolve({
            page, total_pages: 1, total_results: 1,
            results: [{id: 7000 + page, name: `Ranged show ${page}`, poster_path: '/r.jpg', genre_ids: [18]}],
        }))
    })

    it('shows "Any" and leaves the API unfiltered by default', async () => {
        renderHome()
        await screen.findByAltText(/Popular One/)
        openRanges(movieRanges())
        expect(within(movieRanges()).getAllByText('Any')).toHaveLength(2)
        expect(API.fetchMovies).toHaveBeenCalledWith('', 1, '')
        expect(API.fetchTVByGenre).not.toHaveBeenCalled()
    })

    it('keeps the sliders folded until opened, and folds them again', async () => {
        renderHome()
        await screen.findByAltText(/Popular One/)
        expect(screen.queryAllByRole('slider')).toHaveLength(0)
        openRanges(movieRanges())
        expect(within(movieRanges()).getAllByRole('slider')).toHaveLength(4)
        expect(within(showRanges()).queryAllByRole('slider')).toHaveLength(0)
        openRanges(movieRanges())
        expect(screen.queryAllByRole('slider')).toHaveLength(0)
    })

    it('shows active ranges as removable pills while folded', async () => {
        renderHome('/?rating=PG..R&years=1990..2010')
        await screen.findByAltText(/Popular One/)
        fireEvent.click(within(movieRanges()).getByRole('button', {name: 'Remove Age rating filter: PG – R'}))
        await waitFor(() => expect(API.fetchMovies)
            .toHaveBeenLastCalledWith('', 1, '', {age: null, years: ['1990', '2010']}))
        expect(within(movieRanges()).queryByRole('button', {name: /Remove Age rating/})).not.toBeInTheDocument()
        expect(within(movieRanges()).getByRole('button', {name: 'Remove Release year filter: 1990 – 2010'})).toBeInTheDocument()
    })

    it('reads movie ranges from the URL and sends them to the API', async () => {
        renderHome('/?rating=PG..R&years=1990..2010')
        await screen.findByAltText(/Popular One/)
        expect(API.fetchMovies).toHaveBeenCalledWith('', 1, '', {age: ['PG', 'R'], years: ['1990', '2010']})
        openRanges(movieRanges())
        const ranges = within(movieRanges())
        expect(ranges.getByText('PG – R')).toBeInTheDocument()
        expect(ranges.getByText('1990 – 2010')).toBeInTheDocument()
    })

    it('Reset clears that range from the URL and refetches', async () => {
        renderHome('/?rating=PG..R')
        await screen.findByAltText(/Popular One/)
        openRanges(movieRanges())
        fireEvent.click(within(movieRanges()).getByRole('button', {name: 'Reset'}))
        await waitFor(() => expect(API.fetchMovies).toHaveBeenLastCalledWith('', 1, ''))
        expect(within(movieRanges()).getAllByText('Any')).toHaveLength(2)
    })

    it('narrows search results by year and disables the age slider', async () => {
        renderHome('/?q=pop&years=2020..2027')
        expect(await screen.findByAltText(/Popular One/)).toBeInTheDocument()
        // Popular Two has no release date, so it falls outside any year range
        expect(screen.queryByAltText(/Popular Two/)).not.toBeInTheDocument()
        expect(API.fetchMovies).toHaveBeenCalledWith('pop', 1, '')
        openRanges(movieRanges())
        expect(within(movieRanges()).getByText('Search results have no age ratings')).toBeInTheDocument()
    })

    it('filters the trending bar with TV ranges', async () => {
        renderHome('/?tvrating=TV-PG..TV-MA&tvyears=2000..2020')
        expect(await screen.findByAltText(/Ranged show 1/)).toBeInTheDocument()
        expect(API.fetchTVByGenre).toHaveBeenCalledWith('', 1, {age: ['TV-PG', 'TV-MA'], years: ['2000', '2020']})
        expect(API.fetchTrendingTVs).not.toHaveBeenCalled()
        expect(screen.getByText('Popular Shows')).toBeInTheDocument()
        openRanges(showRanges())
        expect(within(showRanges()).getByText('TV-PG – TV-MA')).toBeInTheDocument()
    })
})
