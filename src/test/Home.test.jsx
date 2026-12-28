import React from 'react'
import {describe, it, expect, vi, beforeEach} from 'vitest'
import {fireEvent, screen, within} from '@testing-library/react'
import {Route, Routes, useNavigate} from 'react-router-dom'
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

const renderHome = (url = '/') => renderRoute(url, '/', <Home/>)

const MovieDetailStub = () => {
    const navigate = useNavigate()
    return <button onClick={() => navigate(-1)}>Back to results</button>
}

describe('Home page', () => {
    beforeEach(() => {
        API.fetchMovies.mockResolvedValue(popular)
        API.fetchMovieGenres.mockResolvedValue(movieGenres)
        API.fetchTrendingTVs.mockImplementation(page => Promise.resolve(trendingPage(page)))
    })

    it('lists popular movies with filled-in pills and whole-number ratings', async () => {
        renderHome()
        const title = await screen.findByAltText(/Popular One/)
        const card = within(title.closest('a').parentElement)
        expect(card.getByText('2026')).toBeInTheDocument()
        expect(card.getByText('72%')).toBeInTheDocument()
        expect(await card.findByText('Action')).toBeInTheDocument()
        expect(card.getByText('Drama')).toBeInTheDocument()
    })

    it('shows TBA for a missing year and hides unknown genres', async () => {
        renderHome()
        const title = await screen.findByAltText(/Popular Two/)
        const card = title.closest('a').parentElement
        expect(within(card).getByText('TBA')).toBeInTheDocument()
        // genre 999 has no name: no empty pill
        const pills = card.querySelectorAll('.MuiChip-label')
        pills.forEach(pill => expect(pill.textContent.trim()).not.toBe(''))
    })

    // Regression: only 10 trending shows were shown at first
    it('loads two pages of trending shows up front', async () => {
        renderHome()
        expect(await screen.findByAltText(/Trending 2/)).toBeInTheDocument()
        expect(screen.getByAltText(/Trending 1/)).toBeInTheDocument()
        expect(API.fetchTrendingTVs).toHaveBeenCalledWith(1)
        expect(API.fetchTrendingTVs).toHaveBeenCalledWith(2)
    })

    // Regression: an empty list saved to storage left the spinner up forever
    it('ignores an empty cached trending list', async () => {
        sessionStorage.setItem('trendingMoviesState.v4', JSON.stringify({
            value: {page: 0, results: [], total_pages: 0}, expiry: Date.now() + 60000,
        }))
        renderHome()
        expect(await screen.findByAltText(/Trending 1/)).toBeInTheDocument()
    })

    it.each([
        '/',
        '/?genre=28',
        '/?rating=PG..R&years=1990..2010',
        '/?genre=28&rating=PG..R&years=1990..2010',
    ])('restores loaded pages after opening a movie and going back to %s', async url => {
        API.fetchMovies.mockImplementation((_term, page) => Promise.resolve({
            page, total_pages: 2, total_results: 2,
            results: [{...popular.results[0], id: page, title: `Page ${page} movie`}],
        }))
        renderRoute(url, '*', (
            <Routes>
                <Route path="/" element={<Home/>}/>
                <Route path="/movie/:movieId" element={<MovieDetailStub/>}/>
            </Routes>
        ))

        await screen.findByAltText(/Page 1 movie/)
        fireEvent.click(screen.getByRole('button', {name: 'Load More'}))
        const secondPoster = await screen.findByAltText(/Page 2 movie/)
        fireEvent.click(secondPoster.closest('a'))
        fireEvent.click(await screen.findByRole('button', {name: 'Back to results'}))

        await screen.findByAltText(/Page 1 movie/)
        expect(screen.getByAltText(/Page 2 movie/)).toBeInTheDocument()
        expect(API.fetchMovies.mock.calls.map(([, page]) => page)).toEqual([1, 2])
    })

    // Regression: Back from a movie lost the search
    it('runs the search from the URL and fills the search box', async () => {
        renderHome('/?q=batman')
        expect(await screen.findByText('Search Result')).toBeInTheDocument()
        expect(API.fetchMovies).toHaveBeenCalledWith('batman', 1, '')
        expect(screen.getByPlaceholderText('Search Movies')).toHaveValue('batman')
    })
})
