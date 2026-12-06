# Huddle — Your space to make a mess.

Huddle is a warm, playful collaborative whiteboard built for couples, friends, family, study groups, and small startup or creative teams. Rooms are intentionally intimate and capped at **6 participants** (including the host).

---

## Project Architecture

Huddle is organized as an npm workspaces monorepo designed so the shared types, Zod validation schemas, and REST/Socket.IO contracts can also power future React Native mobile applications:

```text
huddle/
├── shared/                 # @huddle/shared — TypeScript models, Zod schemas, room themes & palettes
├── client/                 # @huddle/client — React + Vite + Tailwind CSS + Konva + Zustand + Socket.IO client
│   └── src/
│       ├── components/     # Modular UI & Konva canvas components (desktop + mobile bottom-sheet/dock)
│       ├── lib/            # REST API client & Socket.IO real-time sync client
│       ├── pages/          # Landing, Create Room, Join Room, Room Whiteboard
│       └── store/          # Zustand stores for board state and local personal preferences
└── server/                 # @huddle/server — Node.js + Express + Socket.IO + Prisma + PostgreSQL
    ├── prisma/             # Prisma PostgreSQL schema (User, Room, Participant, BoardObject, BoardOperation)
    └── src/
        ├── config/         # Environment configuration
        ├── db/             # Prisma client & optional embedded local PostgreSQL server (PGlite TCP)
        ├── middleware/     # Room session auth & rate limiters
        ├── routes/         # REST API for rooms, snapshots, checkpoints, and safe image uploads
        ├── services/       # Ordered per-room operation queue, conflict merge, and persistence
        ├── socket/         # Socket.IO room presence, cursors, and ordered board operations
        └── utils/          # Cryptographic invite hashing & HMAC-signed room session tokens
```

---

## Installation

1. **Prerequisites**: Node.js 20+ and npm 10+.
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Build the shared package & generate Prisma client**:
   ```bash
   npm --workspace=shared run build
   npm run db:generate
   ```

---

## Environment Variables

Copy `.env.example` to `.env` in the repository root (and symlink or copy `.env` to `server/.env` if running Prisma CLI directly inside `server/`):

```bash
cp .env.example .env
ln -sf ../.env server/.env
```

| Variable | Description | Default |
| --- | --- | --- |
| `PORT` | Backend Express + Socket.IO port | `4000` |
| `NODE_ENV` | `development` or `production` | `development` |
| `CLIENT_URL` | Allowed CORS origin & invite link base URL | `http://localhost:5173` |
| `DATABASE_URL` | PostgreSQL connection string for Prisma | `postgresql://postgres:postgres@127.0.0.1:5432/huddle?schema=public` |
| `INVITE_SECRET` | Secret used for HMAC-SHA256 invite hashing & session tokens | *(change in prod)* |
| `MAX_IMAGE_UPLOAD_MB` | Maximum image upload size in MB | `5` |
| `VITE_API_URL` | Optional API base URL (leave blank to use Vite proxy in dev) | `""` |
| `VITE_SOCKET_URL` | Optional Socket.IO URL (leave blank to use Vite proxy in dev) | `""` |

---

## Database Setup (PostgreSQL + Prisma)

Huddle uses **PostgreSQL** via **Prisma ORM** (`server/prisma/schema.prisma`) with models for `User`, `Room`, `Participant`, `BoardObject`, and `BoardOperation`.

### Option A: Zero-Config Local PostgreSQL (included)
If you do not have PostgreSQL or Docker installed locally, Huddle includes a persistent embedded PostgreSQL wire server (`@electric-sql/pglite` + `@electric-sql/pglite-socket`) that stores data in `server/prisma/local-pg-data`:

1. Start the local PostgreSQL server in a terminal:
   ```bash
   npm run dev:db
   ```
2. In another terminal, push the Prisma schema:
   ```bash
   npm run db:push
   ```

### Option B: External PostgreSQL
1. Point `DATABASE_URL` in `.env` to your PostgreSQL database.
2. Push the schema:
   ```bash
   npm run db:push
   ```

---

## Running Frontend and Backend

Run local DB, backend server, and Vite frontend concurrently:

```bash
npm run dev
```

Or run each workspace individually in separate terminals:
- **Database** (if using local embedded PG): `npm run dev:db`
- **Backend** (`http://localhost:4000`): `npm run dev:server`
- **Frontend** (`http://localhost:5173`): `npm run dev:client`

### Typecheck & Production Build
```bash
npm run typecheck
npm run build
```

---

## Testing Multiplayer Functionality

1. Start the servers (`npm run dev`, and ensure `npm run db:push` has been run at least once).
2. Open `http://localhost:5173` in Browser Window A and click **Create a room**.
3. Enter your display name, a room name, choose a theme (*Scrapbook*, *Minimal*, *Neon*, or *Doodle*), and create the room.
4. Click the participant badge in the top-right corner (`1/6`) to copy the **invite link** or **invite code**.
5. Open Browser Window B (or an Incognito window / phone on the same network) and open the invite link or go to `/join` and enter the code.
6. Verify:
   - Live cursors with display names move across both windows.
   - Freehand drawings, sticky notes, text, shapes, and uploaded images sync immediately without refreshing.
   - Changing the **Shared Room Theme** updates every participant's canvas, while **Personal Preferences** (Light/Dark UI, compact toolbar, text scaling, reduced motion) stay strictly local.
   - Refreshing the browser restores the full persisted board from PostgreSQL.
   - Attempting to join as a **7th distinct participant** is rejected on the server with a friendly capacity message.
