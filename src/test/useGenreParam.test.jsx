import React from 'react'
import {expect, it} from 'vitest'
import {act, renderHook} from '@testing-library/react'
import {MemoryRouter} from 'react-router-dom'
import {hasAllGenres, parseGenres, useGenreParam} from '../hooks/useGenreParam'

it('removes the whole genre when its URL contains both padded and plain ids', () => {
    const {result} = renderHook(() => useGenreParam('genre'), {
        wrapper: ({children}) => (
            <MemoryRouter initialEntries={['/?genre=028,28,018,18']}>
                {children}
            </MemoryRouter>
        ),
    })

    act(() => result.current.toggle(28))
    expect(result.current.ids).toEqual(['18'])
    expect(hasAllGenres({genre_ids: [18]}, result.current.key)).toBe(true)
})

it('keeps the first occurrence and ignores invalid genre ids', () => {
    expect(parseGenres('028,28,invalid,,018,000,0,18')).toEqual(['28', '18', '0'])
})
