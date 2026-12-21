import React, {useContext, useEffect, useRef} from 'react'

// import PropTypes from 'prop-types'

// styles
import {Wrapper, Content, Title, SlideBar} from "./TrendingBar.styles"

// hooks
import {useTrendFetch} from "../../hooks/useTrendFetch";

// config
import {IMAGE_BASE_URL, TV_POSTER_SIZE} from "../../config";

// components
import Slide from "../Slide";
import Spinner from "../Spinner";
import Fab from '@material-ui/core/Fab';

// Icons
import DoubleArrowSharpIcon from '@material-ui/icons/DoubleArrowSharp';
import {Context} from "../../Store";


const TrendingBar = () => {
    const [gState] = useContext(Context)
    const {state, loading, error, setIsLoadingMore, tvCount} = useTrendFetch();

    const navRef = useRef(null);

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
                    <Title>{gState.clubOnState? `HD Movie Club Shows : ${tvCount}` : "Trending Shows"}</Title>
                    <SlideBar ref={navRef} onScroll={loadMoreIfNearEnd}>
                        <Fab size="small" variant="circular" color='inherit' aria-label="scroll forward"
                             className="TrendBarFab TrendBarFabLeft"
                             onClick={scrollForward}>
                            <DoubleArrowSharpIcon/>
                        </Fab>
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

                </Content>
            </Wrapper>
            }
        </>
    )
}

export default TrendingBar;