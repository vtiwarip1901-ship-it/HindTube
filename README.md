# HindTube Independent
A self-hosted video platform starter, independent of Base44.

## Included
- Next.js frontend
- Express API
- PostgreSQL schema
- Auth-ready database model
- Channels, videos, comments, subscriptions, likes, playlists and history schema
- Docker Compose
- Basic responsive HindTube home UI

## Run
cp .env.example .env
docker compose up --build

Frontend: http://localhost:3000
API: http://localhost:4000/api/health
