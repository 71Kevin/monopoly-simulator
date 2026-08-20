# Comments

## Step-by-step guide to run the application

1. Make sure Node.js 18.12 or later is installed. Download it from https://nodejs.org/ if needed.
2. Clone the repository and open a terminal in the project folder.
3. Run `yarn install` to install the project dependencies (Yarn is the package manager used
   here, matching `yarn.lock`; `npm install` also works if you prefer npm).
4. Run `cp .env.example .env` to create your local environment file (the defaults work as-is).
5. Run `yarn build` to compile the TypeScript sources, then `yarn start` to run the compiled
   server - or run `yarn dev` directly for a hot-reloading development server.
6. The API listens on `http://localhost:8080` by default. Call it with any HTTP client:
   - `GET /health` - liveness check.
   - `POST /api/simulations` - runs one game and returns the winner and the final ranking.
   - `POST /api/simulations/batch?iterations=1000` - runs many games and reports each
     strategy's win rate.

See [README.md](README.md) for the full API reference, and
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for how the project is put together and why.

## About this version

This repository is a rewrite of my original submission to this challenge (see
[docs/CHALLENGE.md](docs/CHALLENGE.md) for the original prompt). The rewrite:

- fixes the original implementation, which did not actually differentiate the four player
  behaviors the challenge describes, awarded turn income on the wrong condition, and never
  freed a bankrupt player's properties;
- moves from plain, untyped JavaScript to TypeScript with a layered (domain / application /
  infrastructure) architecture and the Strategy pattern for player behaviors;
- adds a unit and integration test suite (`yarn test`), linting and formatting configuration,
  and a CI workflow;
- standardizes all code, identifiers, comments and API responses on English.

Running `yarn verify` locally reproduces everything the CI pipeline checks: type checking,
linting, formatting, and the test suite.
