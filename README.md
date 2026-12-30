# reels-hook-analysis

Tools for analyzing the creative patterns that hook viewers in short-form Reels.

Lists your Instagram reels with their opening caption line, likes and comments,
using [Composio](https://docs.composio.dev) to connect to Instagram.

## Setup

Needs Node.js 22.22.3 or newer, and an Instagram business or creator account.

1. Run `npm install`.
2. Copy `.env.example` to `.env` and set `COMPOSIO_API_KEY` to your
   [Composio Platform project key](https://dashboard.composio.dev/~/project/settings/api-keys).
   `.env` is ignored by git; never commit it.
3. Run `npm run reels`. The first time, it prints a link to connect Instagram.

Run the tests with `npm test`; they don't need a key.
