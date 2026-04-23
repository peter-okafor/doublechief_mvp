# DoubleChief v1 — Meeting Intelligence MVP

> Like Fireflies.ai / Otter.ai — record any meeting, get transcripts + AI-generated action items.

## Features
- **Join Now** — paste any Google Meet/Zoom/Teams URL → AI bot joins immediately and transcribes
- **Schedule Meetings** — plan future meetings and have bot auto-join
- **Real-time Transcript** — see transcription appear live via WebSocket
- **AI Action Items** — generate action items from transcript with one tap (Gemini)
- **Google Calendar Sync** — connect calendar, tap any event to start bot
- **Mobile App** — React Native/Expo dark theme app

## Stack
- **Backend**: Spring Boot 3.2 / Java 17 / PostgreSQL / Flyway / JWT / WebSocket
- **Mobile**: React Native + Expo / Redux Toolkit / TypeScript
- **AI**: Google Gemini (action item extraction)
- **Transcription**: Vexa bot service (joins meeting, sends transcript via webhook)

## Quick Start

### Backend
```bash
cd v1/backend
cp .env.example .env        # Fill in your keys
docker-compose up -d        # From v1/ directory
# OR run locally:
mvn spring-boot:run
```
API available at: http://localhost:8081
Swagger UI: http://localhost:8081/swagger-ui.html

### Mobile
```bash
cd v1/mobile
npm install
npx expo start
```

## Key API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/v1/auth/register | Register |
| POST | /api/v1/auth/login | Login |
| POST | /api/v1/meetings/join-now | Join live meeting + start bot |
| POST | /api/v1/meetings | Schedule future meeting |
| POST | /api/v1/meetings/{id}/bot/start | Start transcription bot |
| POST | /api/v1/meetings/{id}/bot/stop | Stop bot |
| GET | /api/v1/meetings/{id}/transcript | Get transcript |
| WS | /ws/transcript/{meetingId} | Real-time transcript |
| POST | /api/v1/meetings/{id}/action-items/generate | AI action items |
| GET | /api/v1/calendar/events | Google Calendar events |

## Environment Variables
See `v1/backend/.env.example` for all required variables.

## Vexa Bot
The Vexa transcription service runs separately. Start it from the `/vexa` directory.
The backend will call Vexa's API to deploy bots to meetings and receive transcripts via webhook at:
`POST /api/v1/meetings/{id}/transcript/webhook`
