# HD Movie Club

React single-page app over the TMDB API, hosted on Netlify (project `hdmovieclub`, live at <https://movies.krvperera.com>). Pushing to `main` deploys to production.

## Commands

- `netlify dev`: full local site with functions at <http://localhost:8888>. It pulls `REACT_APP_API_KEY` from the Netlify project, so no `.env` is needed. The folder must be linked (`netlify link --id 74ef5671-3421-4e0d-bd9d-24f0db02eb8b`).
- `npm run dev`: Vite alone on port 3000. Functions don't run, so the Home movie grid fails; the trending bar still works if `.env.local` sets `REACT_APP_API_KEY`.
- `npm run build`: production build to `dist/`.
- `npm test` (Vitest + Testing Library, `src/test/`), `npm run lint` (ESLint), `npm run check` (both). Netlify runs `npm run check` before every build, so a lint error or failing test blocks the deploy. Lint warnings don't block.
- Page tests mock `src/API.js` with fixtures from `src/test/fixtures.js`. When fixing a bug, add a test that fails without the fix.

## Stack

- Vite 6, React 18, react-router 6, styled-components 5, MUI **v4** (`@material-ui/*`, not `@mui/*`), react-bootstrap.
- Node 26, pinned in both `netlify.toml` (`NODE_VERSION`) and `.nvmrc`. Keep them and the Netlify UI setting in step.
- `.npmrc` sets `legacy-peer-deps=true` because MUI v4 doesn't declare React 18 support. Removing it breaks `npm install`.
- Components with JSX use `.jsx`; `*.styles.js` files hold styled-components.

## Gotchas

- The env var is `REACT_APP_API_KEY` (a CRA leftover). `vite.config.js` sets `envPrefix` to accept it; in client code read it as `import.meta.env.REACT_APP_API_KEY`, never `process.env`.
- The TMDB key is still exposed to the browser: `src/config.js` builds direct TMDB URLs (trending, TV list, person, credits, genres, login). Only the calls in `netlify/functions/` keep it server-side. Prefer adding new TMDB calls as functions.
- Functions use the v2 format (`export default async (req) => Response`). Shared helpers (`tmdb`, `cachedJson`, `handle`) live in `netlify/lib/tmdb.js`, outside `netlify/functions/` so Netlify doesn't deploy them as a function.
- Function responses are cached on Netlify's CDN for 1 hour (24 hours for single-movie data). A data change can take that long to show on the live site.
- Assets that styled-components reference (e.g. background images) must be imported so Vite bundles them; a relative `url()` string inside a template literal breaks in production.
- "Club mode" (the header switch) is global state in `src/Store.jsx`, persisted in the `hdMovieClubClubOnState` cookie. It swaps TMDB trending for the curated TMDB lists 7104814 (movies) and 7110171 (TV).
- Hooks must never save or trust an empty/initial state in browser storage: React 18 runs effects twice in dev, and an empty cache entry gets read back as real data (this caused empty genre pills and a stuck spinner). Validate cached values and bump the key version (`.v2`, `.v3`) when the shape changes.
- Derive values from loaded data during render (`useMemo`) rather than copying them into state in a later effect; React 18 batches updates, so the render in between sees stale state (this crashed the movie page).
- Node 25+ ships its own `localStorage` global; `src/test/setup.js` replaces it with an in-memory one for tests.
- Home filters live in the URL: `?q=` (search) and `?genre=28,16` (TMDB genre ids; a movie must have all of them). Clicking a pill adds or removes that genre. Without a search, the `search-movie` function uses TMDB discover (`with_genres`, comma = all); TMDB search can't filter by genre, so search results are narrowed client-side. `ScrollManager` only resets scroll when the path changes, not the query string.
- The fetch hooks in `src/hooks/` also cache results in the browser: `sessionStorage` normally, `localStorage` in club mode (see `getExpiryTime` in `src/utils/utils.js`: 30 minutes in club mode, otherwise 1 day). Clear site storage when testing data changes, or old results will show.
- `netlify.toml` `[dev]` must keep `targetPort = 3000` to match `vite.config.js`, or `netlify dev` hangs waiting on port 5173.
