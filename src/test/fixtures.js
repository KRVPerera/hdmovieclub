// Small, realistic TMDB-shaped responses for page tests

export const movie = {
    id: 101,
    title: 'Test Movie',
    overview: 'A movie used in tests.',
    tagline: 'Testing is fun',
    status: 'Released',
    release_date: '2023-09-21',
    runtime: 88,
    budget: 1000,
    revenue: 2000,
    vote_average: 7.04,
    imdb_id: 'tt0000001',
    poster_path: '/poster.jpg',
    backdrop_path: '/backdrop.jpg',
    genres: [{id: 28, name: 'Action'}],
    certification: 'PG',
}

export const credits = {
    cast: [
        {id: 1, name: 'Jane Actor', character: 'Hero', profile_path: null},
        {id: 2, name: 'John Actor', character: 'Villain', profile_path: '/john.jpg'},
    ],
    crew: [{id: 3, name: 'Dee Rector', job: 'Director'}],
}

export const tv = {
    id: 202,
    name: 'Test Show',
    overview: 'A show used in tests.',
    tagline: '',
    status: 'Returning Series',
    type: 'Scripted',
    first_air_date: '2020-01-01',
    number_of_seasons: 2,
    number_of_episodes: 16,
    vote_average: 8.26,
    poster_path: '/tvposter.jpg',
    backdrop_path: '/tvbackdrop.jpg',
    genres: [{id: 18, name: 'Drama'}],
    created_by: [{id: 4, name: 'Cree Ator'}],
    certification: 'TV-14',
    trailers: [{key: 'abc123', name: 'Official Trailer', site: 'YouTube', type: 'Trailer'}],
}

export const tvCredits = {
    cast: [{id: 5, name: 'Sam Star', roles: [{character: 'Lead', episode_count: 16}], profile_path: null}],
    crew: [],
}

export const popular = {
    page: 1,
    total_pages: 3,
    total_results: 60,
    results: [
        {id: 11, title: 'Popular One', overview: 'First', release_date: '2026-05-01', vote_average: 7.23,
            genre_ids: [28, 18], poster_path: '/p1.jpg', backdrop_path: '/b1.jpg'},
        {id: 12, title: 'Popular Two', overview: 'Second', release_date: '', vote_average: 6.5,
            genre_ids: [999], poster_path: '/p2.jpg', backdrop_path: '/b2.jpg'},
    ],
}

export const movieGenres = {genres: [{id: 28, name: 'Action'}, {id: 18, name: 'Drama'}]}

export const trendingPage = page => ({
    page,
    total_pages: 5,
    total_results: 100,
    results: [{id: 1000 + page, name: `Trending ${page}`, poster_path: `/t${page}.jpg`}],
})
