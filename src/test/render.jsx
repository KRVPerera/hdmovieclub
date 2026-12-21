import React from 'react'
import {render} from '@testing-library/react'
import {MemoryRouter, Routes, Route} from 'react-router-dom'
import {HelmetProvider} from 'react-helmet-async'
import Store from '../Store'

/** Render one page at a URL, with the same providers the app uses. */
export const renderRoute = (url, routePath, element) =>
    render(
        <HelmetProvider>
            <Store>
                <MemoryRouter initialEntries={[url]}>
                    <Routes>
                        <Route path={routePath} element={element}/>
                    </Routes>
                </MemoryRouter>
            </Store>
        </HelmetProvider>
    )
