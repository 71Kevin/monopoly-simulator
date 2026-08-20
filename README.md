# Monopoly Simulator

A small HTTP service that simulates a simplified Monopoly-like game between four players,
each following a different, fixed buying strategy, and reports who wins.

This started as a take-home coding challenge. This repository is a from-scratch rewrite of
that original submission - in TypeScript, with a layered architecture, a corrected rule
implementation, and automated tests - done as a portfolio piece. See
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the design write-up and
[docs/CHALLENGE.md](docs/CHALLENGE.md) for the original prompt.

## The game, in short

- The board has 5 properties, each with a purchase cost and a rent.
- Every player starts with a balance of 300 and takes turns in a random order.
- On their turn, a player rolls a six-sided die and moves that many properties.
- Landing on an unowned property offers the _option_ to buy it - whether a player takes it
  depends on their strategy. Landing on someone else's property costs that property's rent.
- A player earns 100 balance at the end of every turn they take.
- A player whose balance goes negative loses immediately and forfeits their properties back
  to the bank, where anyone else can buy them.
- The game ends the moment only one player has a positive balance left; that player wins.

Four strategies compete against each other:

| Player      | Buys a property when...                                      |
| ----------- | ------------------------------------------------------------ |
| `impulsive` | ...they can afford it. Always.                               |
| `demanding` | ...its rent is above 50, and they can afford it.             |
| `cautious`  | ...at least 80 balance would remain in reserve after buying. |
| `random`    | ...they can afford it, with a 50% chance.                    |

## Quick start

Requires Node.js 18.12 or later.

```bash
yarn install
cp .env.example .env
yarn build
yarn start
```

The server starts on `http://localhost:8080` (configurable via `.env`, see
[.env.example](.env.example)). For local development with automatic reloads, use `yarn dev`
instead of `build`/`start`.

## API

### `GET /health`

Liveness check.

```json
{ "status": "ok" }
```

### `POST /api/simulations`

Runs a single game and returns the winner and the final ranking of every player, from
highest to lowest balance - matching the original challenge's requested response shape.

```json
{
  "winner": "cautious",
  "players": ["cautious", "random", "demanding", "impulsive"]
}
```

A single game is decided by die rolls and, for the `random` strategy, coin flips - it is
too noisy a sample to say anything about which strategy is actually better. That is what
the next endpoint is for.

### `POST /api/simulations/batch?iterations=1000`

Runs the game repeatedly (`iterations`, default `100`, max `5000`) and reports each
strategy's win rate - directly answering the challenge's actual goal, "determine the best
strategy for the game".

```json
{
  "iterations": 1000,
  "stats": [
    { "id": "cautious", "wins": 412, "winRate": 0.412 },
    { "id": "demanding", "wins": 301, "winRate": 0.301 },
    { "id": "random", "wins": 198, "winRate": 0.198 },
    { "id": "impulsive", "wins": 89, "winRate": 0.089 }
  ]
}
```

### Errors

Every error response has the shape `{ "error": { "message": "...", "details"?: ["..."] } }`.
Validation failures (e.g. a non-numeric or out-of-range `iterations`) return `400`; unknown
routes return `404`; unexpected failures return a generic `500` with no internal details
leaked.

## Scripts

| Command                        | Description                                                 |
| ------------------------------ | ----------------------------------------------------------- |
| `yarn dev`                     | Run the server with hot reload (`tsx watch`).               |
| `yarn build`                   | Compile TypeScript to `dist/`.                              |
| `yarn start`                   | Run the compiled server (`dist/index.js`).                  |
| `yarn test`                    | Run the test suite once.                                    |
| `yarn test:watch`              | Run tests in watch mode.                                    |
| `yarn test:coverage`           | Run tests and print a coverage report.                      |
| `yarn typecheck`               | Type-check the project without emitting output.             |
| `yarn lint` / `lint:fix`       | Lint (and optionally auto-fix) the codebase.                |
| `yarn format` / `format:check` | Format (or check formatting of) the codebase.               |
| `yarn verify`                  | Run typecheck, lint, format check and tests - what CI runs. |

## Project structure

```
src/
  domain/          Game rules: entities, purchase strategies, the game engine, randomness.
  application/      Use cases that orchestrate the domain (single run, batch statistics).
  infrastructure/   Delivery mechanism: the Express app, HTTP controllers/routes/middlewares,
                    logging.
  composition/      Wires concrete domain/application objects together (the composition root).
  config/           Environment variable loading and validation.
tests/
  unit/             Fast, isolated tests for strategies, the engine, and use cases.
  integration/      HTTP-level tests exercising the whole Express app with supertest.
```

The dependency direction always points inward: `domain` knows nothing about HTTP or any
other layer, `application` knows about `domain` but not about HTTP, and `infrastructure`
depends on both. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the reasoning behind
this and the other notable design decisions (why Express 5, why the board numbers are what
they are, how randomness is made testable, etc.).

## Testing approach

- **Unit tests** drive each purchase strategy directly with edge-case balances/rents, and
  drive the `GameEngine` with deterministic doubles for dice and shuffling (`FixedDice`,
  `FakeRandomNumberGenerator`) so that purchase, rent, income, bankruptcy, forfeiture and
  the win condition are each asserted against hand-computed balances - not just "it
  didn't crash".
- **Integration tests** exercise the real Express app in-memory (via `supertest`, no open
  port) to cover routing, request validation, and error handling end to end.

## License

[MIT](LICENSE)
