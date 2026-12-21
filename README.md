[![Netlify Status](https://api.netlify.com/api/v1/badges/74ef5671-3421-4e0d-bd9d-24f0db02eb8b/deploy-status)](https://app.netlify.com/sites/hdmovieclub/deploys)

# This site is hosted in
https://hdmovieclub.netlify.app/

## Available Scripts

In the project directory, you can run:

### `npm run dev`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

The page will reload if you make edits.\
You will also see any lint errors in the console.

### `npm run build`

Builds to `dist/`. Requires Node 20+ and the `REACT_APP_API_KEY` env var (TMDB key).
For the serverless functions locally, use `netlify dev`.

#### TODOs
- [x] move `onClubState` to a context
- [ ] make og:tags work
  - [ ] check netlify edge handlers (still early access), Vercel already have
- [x] create serverless function to search `HD Movie Club` movies
