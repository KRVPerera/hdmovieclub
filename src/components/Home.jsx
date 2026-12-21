// Config
import {POSTER_SIZE, IMAGE_BASE_URL} from "../config"

// Components
import React, {useContext, useEffect, useRef} from 'react';
import Spinner from "./Spinner"
import Chip from "@material-ui/core/Chip";
import Avatar from '@material-ui/core/Avatar';

// my components
import HeroImage from "./HeroImage"
import Grid from "./Grid"
import Thumb from "./Thumb"
import SearchBar from "./SearchBar"
import Button from "./Button"
import TrendingBar from "./TrendingBar";
import GenreFilter from "./GenreFilter";
import RangeFilters from "./RangeFilters";
import {MOVIE_AGE_RATINGS, YEARS} from "../utils/filterOptions";

// Hook
import {useHomeFetch} from '../hooks/useHomeFetch'
import {useMovieGenreFetch} from "../hooks/useMovieGenreFetch";

// Context
import {Context} from '../Store'

const Home = () => {
    const [gState] = useContext(Context)
    const {state: genres} = useMovieGenreFetch()
    const {
        state, loading, error, searchTerm, setSearchTerm,
        genres: selectedGenres, toggleGenre, clearGenres, setIsLoadingMore, movieCount,
        age, years, ageApplies,
    } = useHomeFetch();
    const filterRef = useRef(null)
    const genreKey = selectedGenres.join(',')
    const previousGenreKey = useRef(genreKey)

    const genreMap = genres.genres.reduce(function (result, currentObject) {
        result[currentObject.id] = currentObject.name;
        return result;
    }, {});
    // e.g. "Action & Comedy"
    const genreName = selectedGenres.map(id => genreMap[id] || 'Selected').join(' & ')

    // When the filter changes from a pill far down the list, bring the filter row
    // and the new results into view instead of leaving the user mid-page
    useEffect(() => {
        if (previousGenreKey.current === genreKey) return
        previousGenreKey.current = genreKey
        const row = filterRef.current
        if (row && row.getBoundingClientRect().top < 0) row.scrollIntoView({block: 'start'})
    }, [genreKey])

    const header = searchTerm
        ? (genreName ? `Search Result in ${genreName}` : 'Search Result')
        : gState.clubOnState
            ? `HD Movie Club ${genreName ? genreName + ' ' : ''}Movies : ${movieCount}`
            : (genreName ? `Popular ${genreName} movies` : 'Popular movies')

    if (error) {
        return <div>Something went wrong...</div>
    }
    return (
        <>
            {!searchTerm && state.results[0] &&
            <HeroImage
                movie={state.results[0]}
            />
            }
            {!searchTerm && <TrendingBar />}
            <SearchBar setSearchTerm={setSearchTerm} placeholderText="Search Movies" initialValue={searchTerm}/>
            <GenreFilter ref={filterRef} genres={genres.genres} selected={selectedGenres}
                         onToggle={toggleGenre} onClear={clearGenres}/>
            <RangeFilters
                ageSteps={MOVIE_AGE_RATINGS} age={age}
                yearSteps={YEARS} years={years} yearLabel="Release year" label="Filter movies by age rating and year"
                ageNote={ageApplies ? undefined
                    : searchTerm ? 'Search results have no age ratings' : 'Club movies have no age ratings'}
            />
            <Grid header={header}>
                {state.results.map((movie) => (
                    <Thumb
                        key={movie.id}
                        clickable
                        image={
                            movie.poster_path ?
                                IMAGE_BASE_URL + POSTER_SIZE + movie.poster_path : null
                        }
                        alt_message={movie.title}
                        movieId={movie.id}
                    >
                        <Chip
                            key="movie_date"
                            label={movie.release_date ? movie.release_date.slice(0, 4) : 'TBA'}
                            className="chip"
                            size="small"
                            color="primary"
                            avatar={<Avatar>Y</Avatar>}
                        />
                        <Chip
                            key="ratings"
                            label={`${Math.round((movie.vote_average || 0) * 10)}%`}
                            className="chip"
                            size="small"
                            color="primary"
                            avatar={<Avatar>R</Avatar>}
                        />
                        {movie.genre_ids && movie.genre_ids.filter((value, index, a) =>
                            a.indexOf(value) === index && genreMap[value]
                        ).sort().map((genreId) => {
                            const isSelected = selectedGenres.includes(String(genreId))
                            return (
                                <Chip
                                    key={genreId}
                                    label={genreMap[genreId]}
                                    color="primary"
                                    className={`chip${isSelected ? ' chip-selected' : ''}`}
                                    size="small"
                                    clickable
                                    aria-pressed={isSelected}
                                    title={isSelected
                                        ? `Remove ${genreMap[genreId]} from the filter`
                                        : `Add ${genreMap[genreId]} to the filter`}
                                    onClick={() => toggleGenre(genreId)}
                                />
                            )
                        })}

                    </Thumb>
                ))}
            </Grid>
            {!loading && state.page > 0 && state.results.length === 0 && (
                genreName || searchTerm || age.active || years.active) && (
                <p className="no-results">
                    No {genreName ? genreName + ' ' : ''}movies found{searchTerm ? ` for "${searchTerm}"` : ''}.
                </p>
            )}
            {loading && <Spinner/>}
            {state.page < state.total_pages && !loading && (
                <Button text="Load More" callback={() => setIsLoadingMore(true)}/>
            )}
        </>
    )
}


export default Home