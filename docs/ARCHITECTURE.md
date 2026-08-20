# Architecture

This document explains how the project is put together and, more importantly, why - the
alternatives considered and the trade-offs accepted along the way.

## Layering

```
domain          <-  no dependencies on anything else in this project
  ^
application     <-  depends on domain only
  ^
infrastructure  <-  depends on domain and application
```

- **`domain`** is the game itself: entities (`Player`, `Property`), the four purchase
  strategies, the `GameEngine` that runs a simulation turn by turn, and the small ports
  (`Dice`, `RandomNumberGenerator`) that abstract away randomness. It has no idea an HTTP
  server exists.
- **`application`** contains the use cases (`SimulateGameUseCase`,
  `AggregateStrategyStatsUseCase`) that a delivery mechanism calls into. They orchestrate
  the domain but add no game rules of their own.
- **`infrastructure`** is Express: routes, controllers, middlewares, request validation,
  logging. `composition/createContainer.ts` is the one place that wires concrete domain
  objects (the real dice, the real RNG, the default board) together - the "composition
  root". Nothing else in the codebase constructs a `GameEngine` directly.

The point of this split isn't ceremony: it means the entire rule set (every test in
`tests/unit/domain`) is verified without an HTTP server, a port, or Express in the loop at
all, and the game logic could be reused behind a CLI or a message queue without changes.

## Why the Strategy pattern for player behavior

The original implementation had one `playRound` function that bought a property whenever
it was unowned and affordable - for every player, regardless of type. It compiled, ran, and
returned a plausible-looking response, but it never actually implemented the four distinct
behaviors the challenge asks for.

Each behavior - impulsive, demanding, cautious, random - is now a `PurchaseStrategy`
implementation with one method, `shouldPurchase()`. The `GameEngine` asks a strategy for a
yes/no answer and never inspects _which_ strategy it's talking to. Adding a fifth
personality later is a matter of writing one new class, not touching the engine or the
other four (Open/Closed Principle) - and each strategy is trivially unit-testable in
isolation, as `tests/unit/domain/strategies/*.test.ts` shows.

## Making randomness testable

Dice rolls, turn-order shuffling, and the random strategy's coin flip are all sourced from
one `RandomNumberGenerator` port, injected wherever it's needed, rather than calling
`Math.random()` inline. Production code wires up `MathRandomNumberGenerator`; tests wire up
a `FakeRandomNumberGenerator` that replays a fixed sequence. That is what makes it possible
to write a test like "a bankrupt player's property becomes purchasable again" and assert
exact final balances, instead of asserting vague shape properties and hoping the logic is
right (see `tests/unit/domain/GameEngine.test.ts`).

## The board numbers, and an honest limitation

The five properties' costs and rents aren't specified by the challenge (only the 20-property
example board from an earlier, different version of this prompt was, and it doesn't map
cleanly onto "five properties"). They were tuned with two goals in mind:

1. **The four strategies must actually behave differently.** `demanding` (rent > 50) needs
   at least one property it refuses; `cautious` (80 reserve after buying) needs at least one
   property expensive enough to matter.
2. **Bankruptcy has to be a real possibility.** A player earns a flat 100 balance every
   turn, unconditionally. If every property's rent were below 100, no single turn could
   ever be a net loss for anyone, and the game could never end on its own - which is exactly
   what an earlier draft of this board did wrong.

Even with rents comfortably above 100, this simplified economy has a structural quirk worth
being upfront about: once a game narrows down to two players who have split the board's
ownership close to evenly, it's possible for _both_ to have a positive expected balance per
turn (each profits from their own properties and from whichever cheaper properties the
other owns), and the game runs forever. Measured empirically against the current board,
roughly half of all simulations resolve naturally - almost always in well under a thousand
turns - and the rest hit this stable equilibrium. `GameConfig.maxTurns` (2,000 by default)
exists specifically to resolve that second case by declaring the current leader the winner;
it is a documented, load-bearing part of the design, not just defensive coding. See the
comment on `DEFAULT_PROPERTIES` in `src/domain/gameDefaults.ts` for the numbers themselves.

This is also why `POST /api/simulations/batch` exists: a single game's winner is decided as
much by die rolls (and, for `random`, coin flips) as by strategy, turn-limit games included.
Running the game hundreds or thousands of times and comparing win rates is what actually
answers the challenge's stated goal - "determine the best strategy for the game" - and it's
fast enough to do on demand because `maxTurns` keeps every individual game bounded.

## HTTP layer decisions

- **Express 5** over 4: it forwards a rejected promise from an async route handler to the
  error middleware automatically, so controllers don't need a `catchAsync`/`wrapAsync`
  wrapper around every handler.
- **Zod** for both environment variable validation (`src/config/env.ts`) and request query
  validation (`simulationBatchQuerySchema`), replacing the original `celebrate` dependency,
  which was imported but never actually used to validate anything.
- **A single central error handler** distinguishes anticipated errors (`AppError` subclasses,
  Zod validation errors) - reported to the client with their real message - from anything
  else, which is treated as a bug: logged with its full stack trace, but returned to the
  client as a generic `500` so internal details never leak in a response body.
- **`helmet`** for baseline security headers, and a hard cap (`iterations` ≤ 5,000) on the
  batch endpoint so a client can't tie up the server in an arbitrarily long synchronous loop.

## Known trade-offs

- **TypeScript is pinned to 5.3.3** (not the latest major) and ESLint to the last 8.x
  release with `@typescript-eslint` 6.x, rather than the newer flat-config `typescript-eslint`
  8.x line. This project targets Node.js 18.12+, and the newer tooling versions raised their
  minimum Node requirement above that (18.18+, in some cases 20+/22+). The versions here are
  the newest ones confirmed to run on the stated Node baseline; bumping the `engines.node`
  floor later would make it safe to move the tooling forward too.
- **CommonJS, not ESM.** Kept for simplicity with `ts-jest` and to avoid ESM/CJS interop
  friction in such a small codebase; there's nothing here that needs ESM specifically.
- **No persistence.** Every simulation is stateless and in-memory by design - there was
  nothing in the challenge that called for storing past results, and adding a database
  would have been complexity for its own sake.
