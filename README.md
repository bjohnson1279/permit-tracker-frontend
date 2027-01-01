# Permit Tracker

A React app for viewing, adding, editing and deleting environmental permits through a GraphQL API. It is built with [Vite](https://vite.dev/) and tested with [Vitest](https://vitest.dev/).

Before using it, set `API_ENDPOINT` in `src/index.jsx` to your GraphQL API's address.

## Commands

Vite needs a recent Node.js version; CI uses Node 24.

- `npm start` runs the app at [http://localhost:3000](http://localhost:3000) and reloads it when you make changes.
- `npm test` runs the tests and watches for changes.
- `npm run lint` checks the code for common mistakes. CI fails on any warning.
- `npm run build` creates the production version in the `build` folder.
- `npm run preview` serves that production version locally.

The app uses client-side routing, so the web server must return `index.html` for unknown paths.
