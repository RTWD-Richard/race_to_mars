# Mission: Mars - Project Rules

## Project Overview
Building a web-based space simulation game where players plan and execute realistic Earth-to-Mars missions with physics-based orbital mechanics, interactive AI mission advisor, 3D visualization, and progression system.

## Tech Stack
- **Frontend**: Next.js 15 (App Router) + TypeScript + Tailwind CSS
- **3D Rendering**: Three.js (to be implemented)
- **Physics**: Custom TypeScript orbital mechanics engine (to be implemented)
- **Backend**: Netlify Functions
- **Database**: Turso (SQLite) with Drizzle ORM
- **Authentication**: Better Auth with email/password
- **Hosting**: Netlify (local dev uses Netlify CLI)

## Critical Development Setup

### Port Configuration
- **Turso database**: port 8080
- **Next.js dev server**: port 3000
- **Netlify dev proxy**: port 8888 (main access point)

### Starting Development Environment
Always use `./start.sh` script which:
1. Kills any existing processes on ports 8080, 8888, 3000
2. Starts Turso dev server in background (PID tracked)
3. Starts Netlify dev server which proxies Next.js
4. Application accessible at http://localhost:8888

### Turso Configuration
- Local development uses file-based SQLite: `dev.db`
- Turso binary location: `/Users/RichThorne/.turso/turso`
- Must export PATH in scripts: `export PATH="/Users/RichThorne/.turso:$PATH"`
- Drizzle config uses `dialect: 'sqlite'` with `url: 'file:dev.db'` for local dev

### Database Schema
Seven main tables (Better Auth + Game-specific):

**Better Auth Tables:**
1. **user**: id, name, email, emailVerified, image, createdAt, updatedAt
2. **session**: id, expiresAt, token, userId, ipAddress, userAgent, createdAt, updatedAt
3. **account**: id, accountId, providerId, userId, accessToken, refreshToken, password, etc.
4. **verification**: id, identifier, value, expiresAt, createdAt, updatedAt

**Game-Specific Tables:**
5. **user_progress**: researchPoints, missionsCompleted, totalDistanceTraveled (linked to user)
6. **unlocks**: unlockType (enum: vehicle/fuel/equipment/ai_reliability), unlockName (linked to user)
7. **missions**: vehicleId, fuelType, fuelAmount, supplies (JSON), trajectoryData (JSON), status (enum: planning/in_flight/completed/failed)

Schema location: `drizzle/schema.ts`
Database client: `src/lib/db.ts` using `@libsql/client/http` adapter

**Important**: The main user table is named `user` (singular, Better Auth convention), NOT `users`

### Better Auth Schema Generation
If Better Auth tables need to be regenerated:
1. Run `npx @better-auth/cli@latest generate`
2. Review generated schema (will be in `auth-schema.ts`)
3. Merge with existing game schema in `drizzle/schema.ts`
4. Run `npx drizzle-kit generate` to create migrations
5. Run `npx drizzle-kit push` to apply to database
6. Delete temporary `auth-schema.ts` file

### Authentication Pattern
- Using Better Auth with **email/password** (not OTP - simpler for development)
- Auth config: `src/lib/auth.ts`
- Client hooks: `src/lib/auth-client.ts` exports `useSession`, `signIn`, `signOut`, `signUp`
- API route: `src/app/api/auth/[...all]/route.ts`
- Login page: `src/app/login/page.tsx` handles both sign-up and sign-in
- Home page (`src/app/page.tsx`) redirects to `/login` if not authenticated
- Email verification disabled in development: `requireEmailVerification: false`

### Netlify Configuration
In `netlify.toml`:
```toml
[dev]
  framework = "#custom"
  command = "npm run dev"
  targetPort = 3000  # Next.js port
  port = 8888        # Netlify proxy port
  autoLaunch = false
```

### Environment Variables
Required in `.env.local`:
- `TURSO_DATABASE_URL=http://127.0.0.1:8080`
- `TURSO_AUTH_TOKEN=` (empty for local dev)
- `RESEND_API_KEY=` (for production emails)
- `BETTER_AUTH_SECRET=your-secret-key-change-in-production`
- `BETTER_AUTH_URL=http://localhost:8888`
- `NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:8888`
- `NODE_ENV=development`

## Known Issues & Solutions

### SWC Binary Loading Issues
If you encounter "Failed to load SWC binary for darwin/x64" errors:
- Solution: Delete node_modules and package-lock.json, then `npm install` fresh
- Root cause: Corrupted SWC binary downloads during interrupted installs

### Node Modules Reinstallation
When reinstalling packages after npm issues:
```bash
rm -rf node_modules package-lock.json
npm install
```
Wait for full completion (can take 2+ minutes).

### Better Auth Tables Not Creating
If Better Auth tables are missing:
- Run `npx @better-auth/cli@latest generate` to generate schema
- Better Auth doesn't auto-create tables with Drizzle adapter
- Must explicitly merge generated schema and push to database

## Design System
Following dark-modern-professional.md guidelines:
- Background: `#0a0a0a` (primary), `#141414` (secondary), `#1f1f1f` (tertiary)
- Text: `#ffffff` (primary), `#a3a3a3` (secondary), `#737373` (tertiary)
- Borders: `#262626` (primary)
- Primary accent: `#3b82f6` (blue-500)
- Hover: `#2563eb` (blue-600)

## File Structure Patterns
```
/drizzle
  /schema.ts           # Database schema definitions (Better Auth + Game)
  /migrations/         # Generated SQL migrations
/src
  /app
    /api/auth/[...all]/route.ts  # Better Auth handler
    /login/page.tsx              # Auth page
    /page.tsx                    # Protected home/dashboard
  /lib
    /db.ts              # Database client
    /auth.ts            # Better Auth server config
    /auth-client.ts     # Better Auth client hooks
    /email.ts           # Email sending utility (Resend)
```

## Implementation Phases
- ✅ **Phase 1 Complete**: Foundation & Local Setup (auth, database, dev environment)
  - Authentication fully functional (sign-up, sign-in, sessions)
  - Database schema integrated (Better Auth + Game tables)
  - All migrations applied successfully
  - TypeScript build passes
  - No runtime errors
- **Phase 2 Next**: Physics Engine (orbital mechanics, spacecraft, trajectory planning)
- **Phase 3**: Mission Planning Interface (AI advisor, vehicle selection, supplies)
- **Phase 4**: 3D Flight Visualization (Three.js, celestial bodies, spacecraft)
- **Phase 5**: 2D Map View & HUD
- **Phase 6**: Course Corrections & Events
- **Phase 7**: Mission Completion & Progression
- **Phase 8**: Polish & Balancing
- **Phase 9**: Production Deployment
- **Phase 10**: Post-Launch Iteration

## Testing & Verification
Before declaring features complete:
- Test authentication flow (sign up → sign in → dashboard)
- Verify database operations work
- Check that dev server restarts cleanly with `./start.sh`
- Confirm no TypeScript errors in build
- Test API endpoints with curl or similar tools

## Database Conventions
- Better Auth uses snake_case for column names (user_id, created_at, email_verified, etc.)
- Game tables also use snake_case for consistency
- All foreign keys reference `user.id` (singular, not `users.id`)
- Relations are defined in schema for Drizzle ORM query capabilities
