import React from 'react'
import {describe, it, expect, vi, beforeEach} from 'vitest'
import {screen} from '@testing-library/react'
import API from '../API'
import Movie from '../components/Movie'
import {renderRoute} from './render'
import {movie, credits} from './fixtures'

vi.mock('../API', () => ({
    default: {
        fetchMovie: vi.fn(),
        fetchCredits: vi.fn(),
        fetchMovieVideos: vi.fn(),
    },
}))

const renderMovie = () => renderRoute('/movie/101', '/movie/:movieId', <Movie/>)

describe('Movie page', () => {
    beforeEach(() => {
        API.fetchMovie.mockResolvedValue(movie)
        API.fetchCredits.mockResolvedValue(credits)
        API.fetchMovieVideos.mockResolvedValue({results: []})
    })

    // Regression: the actor list used to be {} for one render after loading,
    // and React 18 crashed the whole page with "map is not a function".
    it('renders the movie and its cast on a fresh load', async () => {
        renderMovie()
        expect(await screen.findByText('Jane Actor')).toBeInTheDocument()
        expect(screen.getByText('John Actor')).toBeInTheDocument()
        expect(screen.getAllByText(/Test Movie/).length).toBeGreaterThan(0)
        expect(screen.getByText('Dee Rector')).toBeInTheDocument()
    })

    it('shows the US age rating', async () => {
        renderMovie()
        expect(await screen.findByText('AGE RATING')).toBeInTheDocument()
        expect(screen.getByText('PG')).toBeInTheDocument()
    })

    it('says "Not rated" when there is no age rating', async () => {
        API.fetchMovie.mockResolvedValue({...movie, certification: ''})
        renderMovie()
        expect(await screen.findByText('Not rated')).toBeInTheDocument()
    })

    it('shows the rating as a whole number', async () => {
        renderMovie()
        expect(await screen.findByText('70%')).toBeInTheDocument()
    })

    // Regression: an empty object saved to sessionStorage was trusted on the next visit
    it('ignores an incomplete cached entry and fetches again', async () => {
        sessionStorage.setItem('movie-v3-101', JSON.stringify({}))
        renderMovie()
        expect(await screen.findByText('Jane Actor')).toBeInTheDocument()
        expect(API.fetchMovie).toHaveBeenCalledWith('101')
    })

    it('uses a complete cached entry without fetching', async () => {
        sessionStorage.setItem('movie-v3-101', JSON.stringify({...movie, actors: credits.cast, directors: []}))
        renderMovie()
        expect(await screen.findByText('Jane Actor')).toBeInTheDocument()
        expect(API.fetchMovie).not.toHaveBeenCalled()
    })

    it('shows an error message instead of a blank page when TMDB fails', async () => {
        API.fetchMovie.mockRejectedValue(new Error('network'))
        renderMovie()
        expect(await screen.findByText(/Something went wrong/)).toBeInTheDocument()
    })

    it('does not render a stray backslash', async () => {
        const {container} = renderMovie()
        await screen.findByText('Jane Actor')
        expect(container.textContent).not.toContain('\\')
    })
})
