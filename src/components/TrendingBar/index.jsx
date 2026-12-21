import React, {useContext, useEffect, useRef} from 'react'

// import PropTypes from 'prop-types'

// styles
import {Wrapper, Content, Title, SlideBar, FilterArea, NoShows, BarArea} from "./TrendingBar.styles"

// hooks
import {useTrendFetch} from "../../hooks/useTrendFetch";
import {useTVGenreFetch} from "../../hooks/useTVGenreFetch";

// config
import {IMAGE_BASE_URL, TV_POSTER_SIZE} from "../../config";

// components
import Slide from "../Slide";
import Spinner from "../Spinner";
import GenreFilter from "../GenreFilter";
import RangeFilters from "../RangeFilters";
import {TV_AGE_RATINGS, YEARS} from "../../utils/filterOptions";
import Fab from '@material-ui/core/Fab';

// Icons
import DoubleArrowSharpIcon from '@material-ui/icons/DoubleArrowSharp';
import {Context} from "../../Store";


const TrendingBar = () => {
    const [gState] = useContext(Context)
    const {
        state, loading, error, setIsLoadingMore, tvCount, genres, toggleGenre, clearGenres,
        age, years, ageApplies,
    } = useTrendFetch();
    const {state: tvGenres} = useTVGenreFetch();

    const navRef = useRef(null);

    const genreNames = tvGenres.genres.reduce((names, g) => ({...names, [g.id]: g.name}), {});
    const genreLabel = genres.map(id => genreNames[id] || 'Selected').join(' & ');
    // Any filter change restarts the bar from the beginning
    const genreKey = [genres.join(','), age.key, years.key].join('|');

    // A new filter starts the bar from the beginning
    useEffect(() => {
        if (navRef.current) navRef.current.scrollLeft = 0;
    }, [genreKey]);

    // Scroll roughly one screen of posters
    const scrollForward = () => {
        const bar = navRef.current;
        if (bar) bar.scrollBy({left: bar.clientWidth * 0.8, behavior: 'smooth'});
    };

    const hasMore = !state.total_pages || state.page < state.total_pages;

    // Load the next page automatically when the bar gets close to its end
    const loadMoreIfNearEnd = () => {
        const bar = navRef.current;
        if (!bar || loading || !hasMore) return;
        const remaining = bar.scrollWidth - bar.scrollLeft - bar.clientWidth;
        if (remaining < bar.clientWidth) setIsLoadingMore(true);
    };

    // While hovering, turn vertical wheel / trackball movement into horizontal scrolling.
    // Only captures the wheel while the bar can still move that way, so the page
    // scrolls normally once the bar reaches either end.
    useEffect(() => {
        const bar = navRef.current;
        if (!bar) return;

        const onWheel = (e) => {
            if (e.ctrlKey) return; // leave pinch-zoom alone
            const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
            if (delta === 0) return;
            const step = e.deltaMode === 1 ? delta * 40 : delta; // Firefox reports lines

            const maxScroll = bar.scrollWidth - bar.clientWidth;
            const atStart = bar.scrollLeft <= 0;
            const atEnd = bar.scrollLeft >= maxScroll - 1;
            if ((step < 0 && atStart) || (step > 0 && atEnd)) return;

            e.preventDefault();
            bar.scrollBy({left: step, behavior: 'instant'});
        };

        bar.addEventListener('wheel', onWheel, {passive: false});
        return () => bar.removeEventListener('wheel', onWheel);
    }, [error]);

    if (error) {
        return <div>Something went wrong...</div>
    }

    return (
        <>
            {state.page === 0 && <Spinner/>}
            {<Wrapper>
                <Content>
                    <Title>
                        {gState.clubOnState
                            ? `HD Movie Club ${genreLabel ? genreLabel + ' ' : ''}Shows : ${tvCount}`
                            : genreLabel ? `Popular ${genreLabel} Shows`
                                : age.active || years.active ? 'Popular Shows' : "Trending Shows"}
                    </Title>
                    <FilterArea>
                        <GenreFilter genres={tvGenres.genres} selected={genres}
                                     onToggle={toggleGenre} onClear={clearGenres}
                                     label="Filter shows by genre"/>
                        <RangeFilters
                            ageSteps={TV_AGE_RATINGS} age={age}
                            yearSteps={YEARS} years={years} yearLabel="First aired" label="Filter shows by age rating and year"
                            ageNote={ageApplies ? undefined : 'Club shows have no age ratings'}
                        />
                    </FilterArea>
                    {!loading && state.page > 0 && state.results.length === 0 && (
                        <NoShows>No {genreLabel ? genreLabel + ' ' : ''}shows found.</NoShows>
                    )}
                    {/* The arrow sits over the poster strip, outside the scrolling element */}
                    <BarArea>
                        <Fab size="small" variant="circular" color='inherit' aria-label="scroll forward"
                             className="TrendBarFab TrendBarFabLeft"
                             onClick={scrollForward}>
                            <DoubleArrowSharpIcon/>
                        </Fab>
                    <SlideBar ref={navRef} onScroll={loadMoreIfNearEnd}>
                        {
                            state.results.map(tv => (
                                <Slide
                                    key={tv.id}
                                    clickable
                                    image={
                                        tv.poster_path ?
                                            IMAGE_BASE_URL + TV_POSTER_SIZE + tv.poster_path : null
                                    }
                                    alt_message={tv.name}
                                    tvId={tv.id}/>
                            ))

                        }
                    </SlideBar>
                    </BarArea>

                </Content>
            </Wrapper>
            }
        </>
    )
}

export default TrendingBar;