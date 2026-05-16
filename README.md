# Stonk Journal Pro - Phase 2

## What's Included
- Node.js + Express backend
- SQLite database (`server/db/journal.db`)
- JWT authentication (register/login)
- Trade APIs (single + bulk import)
- Broker connection records (MetaTrader, Match-Trader, Funding Pips)
- Frontend wired to backend APIs

## Setup
1. Copy `.env.example` to `.env`
2. Update `JWT_SECRET`
3. Run:
```bash
npm install
npm start
```
4. Open `index.html` in browser.

## API Endpoints
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/trades`
- `POST /api/trades`
- `POST /api/trades/bulk`
- `POST /api/brokers/connect`
- `GET /api/brokers/connections`
- `POST /api/brokers/sync/mock`

## Next Implementation Step
Wire real broker APIs in `server/services/brokerSync.js` and call those from a new `/api/brokers/sync/live` endpoint.
