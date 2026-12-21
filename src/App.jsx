import React, {lazy, Suspense} from 'react'

// Routing
import {BrowserRouter as Router, Routes, Route} from 'react-router-dom'
import {HelmetProvider} from 'react-helmet-async'

// Components
import Header from './components/Header'
import Footer from "./components/Footer"
import Spinner from "./components/Spinner"
import ScrollManager from "./components/utils/ScrollManager"

import Store from './Store'

// styles
import {GlobalStyle} from "./GlobalStyle"
import "bootstrap/dist/css/bootstrap.min.css"

// Route-level code splitting: each page is loaded only when visited
const Home = lazy(() => import('./components/Home'))
const Movie = lazy(() => import("./components/Movie"))
const TV = lazy(() => import("./components/TV"))
const Signup = lazy(() => import("./components/Signup/Signup"))
const NotFound = lazy(() => import("./components/NotFound"))

const App = () => {
    return (
        <HelmetProvider>
            <Store>
                <Router>
                    <ScrollManager/>
                    <Header/>
                    <Suspense fallback={<Spinner/>}>
                        <Routes>
                            <Route path="/" element={<Home/>}/>
                            <Route path="/movie/:movieId" element={<Movie/>}/>
                            <Route path="/tv/:tvId" element={<TV/>}/>
                            <Route path="/Signup" element={<Signup/>}/>
                            <Route path="/*" element={<NotFound/>}/>
                        </Routes>
                    </Suspense>
                    <Footer className="text-center"/>
                    <GlobalStyle/>
                </Router>
            </Store>
        </HelmetProvider>
    );
}

export default App;
