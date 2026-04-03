# Spec Provenance

**Date**: 2026-01-31  
**Conversation ID**: Initial planning session  
**User Goal**: Build a web-based space simulation game where players plan and execute realistic Earth-to-Mars missions with physics-based orbital mechanics, interactive AI mission advisor, 3D visualization, and progression system. Monetize with ads.

---

# Spec Header

## Name
**Mission: Mars** (Space Mission Planning & Flight Simulator)

## Smallest Acceptable Scope
A web game where players:
1. **Plan missions** via an interactive text-based AI advisor that suggests vehicles, fuel types/amounts, supplies, and trajectories (with occasional misleading advice/"red herrings")
2. **Launch and fly** their spacecraft in 3D from Earth to Mars using educational-grade orbital mechanics
3. **Monitor flight** via dual views: 3D follow-cam and 2D map showing planned vs actual trajectory
4. **Control time** (1x, 10x, 100x, 1000x speed) to skip multi-month transit periods
5. **Handle mid-flight events** (equipment failures, fuel leaks, meteoroid damage) requiring resource management decisions
6. **Make course corrections** using remaining fuel budget
7. **Progress through missions** earning Research Points to unlock better vehicles, fuel types, and more reliable AI advice
8. **View ads** for monetization (banner on planning screen, interstitial between missions)

Success = player completes first mission to Mars after learning which AI advice to trust/ignore through trial and error.

## Non-Goals (Not in v1)
- Real LLM integration (too costly/unpredictable; use scripted dialog trees)
- Post-landing survival/building gameplay
- Multiplayer or leaderboards
- Mobile apps (web-first, responsive okay)
- VR support
- Missions beyond Mars
- Realistic planet surface rendering (focus on orbital mechanics)
- Voice acting or audio chat with AI

---

# Paths to Supplementary Guidelines

**Tech Stack**:
- https://raw.githubusercontent.com/memextech/templates/refs/heads/main/stack/fullstack_app.md

**Design System**:
- https://raw.githubusercontent.com/memextech/templates/refs/heads/main/design/dark-modern-professional.md

---

# Decision Snapshot

## Tech Stack
- **Frontend**: Next.js 15 (App Router) + TypeScript + Tailwind CSS
- **3D Rendering**: Three.js for spacecraft, planets, orbits, trajectory visualization
- **Physics**: Custom TypeScript orbital mechanics engine (Newtonian gravity, patched conics, deltaV calculations)
- **Backend**: Netlify Functions for API endpoints
- **Database**: Turso (SQLite) with Drizzle ORM for user accounts, progression, mission history
- **Authentication**: Better Auth with Email OTP via Resend
- **Monetization**: Google AdSense (banner + interstitial ads)
- **Hosting**: Netlify

## Key Technical Decisions

**Why 3D (Three.js)?**
- User explicitly requested 3D visualization over 2D
- Three.js is mature, well-documented, and works in all browsers
- Handles camera controls, lighting, and trajectory rendering efficiently
- Can scale planets logarithmically for visibility without breaking physics

**Why scripted AI advisor (not real LLM)?**
- Predictable red herrings and teaching moments
- No API costs or rate limits
- Deterministic gameplay for fair progression
- Can craft educational dialog that corrects itself after mission failure

**Why custom physics engine?**
- Educational-grade accuracy requires specific equations (vis-viva, Hohmann transfers, sphere of influence transitions)
- Existing libraries (e.g., matter.js) don't handle orbital mechanics or patched conics
- Full control over time acceleration and mid-flight corrections
- Can expose deltaV budgets, transfer windows, trajectory parameters to UI

**Why time acceleration?**
- Earth-Mars transfers take 6-9 months; real-time is unplayable
- Players need to skip "boring" cruise phases but slow down for burns/events
- Common in space sims (Kerbal Space Program uses similar system)

**Why Turso + Netlify?**
- Turso is globally distributed SQLite (fast reads, no cold starts)
- Netlify Functions + Next.js = zero devops, instant deploy
- Better Auth + Email OTP = no password complexity, good UX
- Scales from prototype to thousands of players without infrastructure changes

**Ad Integration Strategy**:
- Banner ad on mission planning screen (non-intrusive, always visible)
- Interstitial ad between mission complete and next mission (natural break point)
- Skip ads during flight simulation (preserves immersion)

---

# Architecture at a Glance

## High-Level Components

```
┌─────────────────────────────────────────────────────────────┐
│                      Next.js 15 App                         │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  Authentication (Better Auth + Email OTP)             │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌────────────────────┐  ┌────────────────────────────────┐ │
│  │  Mission Planning  │  │   Flight Simulation            │ │
│  │  Page              │  │   Page                         │ │
│  │                    │  │                                │ │
│  │  ┌──────────────┐  │  │  ┌──────────────────────────┐ │ │
│  │  │ AI Advisor   │  │  │  │ Three.js 3D View         │ │ │
│  │  │ Chat UI      │  │  │  │ (Planets, Ship, Trail)   │ │ │
│  │  └──────────────┘  │  │  └──────────────────────────┘ │ │
│  │                    │  │                                │ │
│  │  ┌──────────────┐  │  │  ┌──────────────────────────┐ │ │
│  │  │ Vehicle/Fuel │  │  │  │ 2D Map View              │ │ │
│  │  │ Selection    │  │  │  │ (Top-down orbit plot)    │ │ │
│  │  └──────────────┘  │  │  └──────────────────────────┘ │ │
│  │                    │  │                                │ │
│  │  ┌──────────────┐  │  │  ┌──────────────────────────┐ │ │
│  │  │ Mission      │  │  │  │ Control Panel            │ │ │
│  │  │ Stats Panel  │  │  │  │ (Time, Fuel, Events)     │ │ │
│  │  └──────────────┘  │  │  └──────────────────────────┘ │ │
│  │                    │  │                                │ │
│  │  [Banner Ad]       │  │  [Mid-flight Event Modals]    │ │
│  └────────────────────┘  └────────────────────────────────┘ │
│                                                              │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  Profile/Progress Page (Unlocks, Mission History)    │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
        ┌──────────────────────────────────────┐
        │   Netlify Functions (API Routes)     │
        │                                       │
        │  • Auth endpoints                    │
        │  • Mission state save/load           │
        │  • Progression updates               │
        │  • Unlock checks                     │
        └──────────────────────────────────────┘
                            │
                            ▼
        ┌──────────────────────────────────────┐
        │   Turso Database (SQLite)            │
        │                                       │
        │  Tables:                             │
        │  • users                             │
        │  • missions (history)                │
        │  • user_progress (research_points)   │
        │  • unlocks                           │
        └──────────────────────────────────────┘
```

## Physics Engine Architecture

```
OrbitMechanicsEngine (TypeScript class)
├── CelestialBody (Sun, Earth, Mars with real orbital params)
├── Spacecraft (mass, fuel, position, velocity vectors)
├── PhysicsSimulator
│   ├── gravitationalAcceleration(body, position)
│   ├── updateVelocity(spacecraft, deltaV, direction)
│   ├── propagateOrbit(spacecraft, deltaTime)
│   └── detectSphereOfInfluenceTransition(spacecraft)
├── TrajectoryPlanner
│   ├── calculateHohmannTransfer(origin, destination, launchDate)
│   ├── calculateDeltaVBudget(trajectory)
│   └── findOptimalLaunchWindow(dateRange)
└── EventGenerator
    ├── rollRandomEvent(missionTime, shipCondition)
    └── getEventChoices(eventType, currentResources)
```

**Key Physics Formulas**:
- Gravitational parameter: μ = GM
- Orbital velocity: v = √(μ/r)
- Vis-viva equation: v² = μ(2/r - 1/a)
- DeltaV: Δv = v_exhaust * ln(m_initial / m_final)
- Hohmann transfer: Δv_total = Δv_departure + Δv_arrival

## Data Model

**users**
- id (UUID, primary key)
- email (unique)
- created_at (timestamp)
- last_login (timestamp)

**user_progress**
- user_id (foreign key)
- research_points (integer, default 0)
- missions_completed (integer, default 0)
- total_distance_traveled (float, km)
- created_at (timestamp)

**unlocks**
- id (UUID)
- user_id (foreign key)
- unlock_type (enum: 'vehicle', 'fuel', 'equipment', 'ai_reliability')
- unlock_name (string, e.g., 'ion_drive', 'cryogenic_fuel')
- unlocked_at (timestamp)

**missions**
- id (UUID)
- user_id (foreign key)
- status (enum: 'planning', 'in_flight', 'completed', 'failed')
- vehicle_id (string)
- fuel_type (string)
- fuel_amount (float, kg)
- supplies (JSON: {water: kg, food: kg, equipment: []})
- trajectory_data (JSON: launch window, planned deltaV, etc.)
- mission_start (timestamp)
- mission_end (timestamp, nullable)
- outcome (string, nullable: 'success', 'fuel_depleted', 'crew_lost', etc.)
- events_encountered (JSON array)
- research_points_earned (integer, nullable)

---

# Implementation Plan

## Phase 1: Foundation & Local Setup (Days 1-2)

### 1.1 Project Initialization
```bash
npx create-next-app@latest mission-mars --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
cd mission-mars
npm install @libsql/client drizzle-orm @netlify/functions uuid @types/uuid dotenv three @types/three
npm install -D drizzle-kit
npm install -g netlify-cli
brew install tursodatabase/tap/turso
```

### 1.2 Database Schema Setup
Create `drizzle/schema.ts` with tables for users, user_progress, unlocks, missions (follow fullstack_app.md patterns).

Initialize Turso local dev:
```bash
turso dev --db-file dev.db --port 8080
```

Push schema:
```bash
npx drizzle-kit push
```

### 1.3 Authentication Setup
Follow fullstack_app.md:
- Configure Better Auth with Email OTP
- Set up Resend for email delivery
- Create login/logout pages
- Test OTP flow locally (codes in console)

**Deliverable**: User can sign up, receive OTP, log in, and see authenticated dashboard at `localhost:8888`.

---

## Phase 2: Physics Engine (Days 3-5)

### 2.1 Core Physics Classes
Create `src/lib/physics/`:
- `CelestialBody.ts`: Sun, Earth, Mars with real orbital elements (semi-major axis, eccentricity, etc.)
- `Spacecraft.ts`: Position, velocity, mass (dry + fuel + supplies), thrust capabilities
- `Vector3D.ts`: Helper class for 3D vector math (add, subtract, magnitude, normalize, dot/cross products)

### 2.2 Orbital Mechanics Simulator
Create `PhysicsEngine.ts`:
- `gravitationalForce(body, spacecraft)`: F = GMm/r²
- `propagateOrbit(spacecraft, deltaTime)`: Verlet integration for position/velocity
- `sphereOfInfluence(planet, spacecraft)`: Detect when ship enters planet's SOI
- `patchedConicApproximation()`: Switch gravitational dominance between Sun/Earth/Mars

### 2.3 Trajectory Planner
Create `TrajectoryPlanner.ts`:
- `calculateHohmannTransfer(departureDate)`: Find optimal launch window, compute required deltaV for departure and arrival burns
- `estimateTravelTime()`: Based on transfer orbit
- `getDeltaVBudget(vehicle, fuelMass, fuelType)`: Apply Tsiolkovsky rocket equation

### 2.4 Unit Tests
Test critical functions:
- Verify Earth orbit velocity (~7.8 km/s at 400 km altitude)
- Hohmann transfer deltaV to Mars (~3.6 km/s departure + ~2.5 km/s arrival)
- Time integration accuracy (position error < 1% over 200 days)

**Deliverable**: Physics engine calculates accurate trajectories. Console output shows launch window, deltaV requirements, and estimated travel time for Earth-Mars transfer.

---

## Phase 3: Mission Planning Interface (Days 6-9)

### 3.1 Vehicle Database
Create `src/data/vehicles.ts` with 5 starter vehicles (only 2 unlocked initially):
- **Cargo Hauler**: High mass capacity, low fuel efficiency
- **Scout Ship**: Low capacity, excellent fuel efficiency (unlocked by default)
- **Hybrid Cruiser**: Balanced stats (unlocked by default)
- **Ion Drive Explorer**: Very efficient, slow acceleration (locked, requires 50 RP)
- **Nuclear Torch**: Fast transit, high cost (locked, requires 200 RP)

Each vehicle has: dry_mass (kg), cargo_capacity (kg), fuel_capacity (kg), thrust (N), isp (specific impulse).

### 3.2 Fuel Types & Supplies
Create `src/data/fuels.ts`:
- **Chemical** (default): Moderate isp (~350s), cheap
- **Cryogenic**: Better isp (~450s), boil-off risk (locked)
- **Ion**: Excellent isp (~3000s), low thrust (locked)

Create `src/data/supplies.ts`:
- Water: 2kg/day per crew member required
- Food: 1.5kg/day per crew member required
- Repair kits, radiation shielding, backup systems (optional but helpful for events)

### 3.3 AI Mission Advisor
Create `src/lib/advisor/AIAdvisor.ts`:
- Dialog tree system keyed by mission phase: 'initial', 'vehicle_selected', 'fuel_selected', 'supplies', 'ready_to_launch'
- Scripted responses with personality (enthusiastic but occasionally overconfident)
- Red herrings examples:
  - "You can probably get away with 20% less fuel if you're efficient" (false, will leave player stranded)
  - "Radiation shielding is overkill for this route" (increases chance of crew health event)
  - "Launch on day 45, it's close enough to the optimal window" (costs extra deltaV)

Methods:
- `getGreeting()`: Welcome message
- `suggestVehicle(userData)`: Based on unlocks, suggest vehicle (occasionally recommends suboptimal choice)
- `suggestFuel(vehicle)`: Fuel recommendation
- `suggestSupplies(vehicle, fuelMass)`: Calculate supply needs (sometimes underestimates)
- `validateMission(missionPlan)`: Final check, gives confidence rating (sometimes falsely high)

### 3.4 Planning UI Components
Create pages/components:
- `/planning` page (protected route, requires auth)
- `<ChatWindow>`: Scrollable AI advisor messages with user input field
- `<VehicleSelector>`: Grid of vehicle cards with stats, locked/unlocked indicators
- `<FuelPanel>`: Fuel type dropdown + slider for amount, shows remaining capacity
- `<SuppliesPanel>`: Sliders for water, food, equipment; shows mass totals
- `<MissionStatsPanel>`: Real-time display of total mass, estimated deltaV, launch window countdown
- `<LaunchButton>`: Validates mission, saves to DB, transitions to flight simulation

### 3.5 Google AdSense Integration
- Add AdSense script to `app/layout.tsx`
- Create `<BannerAd>` component for planning page footer
- Ensure ads don't cover critical UI elements

**Deliverable**: Players can chat with AI advisor, select vehicle/fuel/supplies, see mission stats update in real-time, and click "Launch Mission" to save plan to database.

---

## Phase 4: 3D Flight Visualization (Days 10-14)

### 4.1 Three.js Scene Setup
Create `/flight/[missionId]` page with:
- Three.js canvas (full viewport)
- Scene, camera (PerspectiveCamera), renderer (WebGLRenderer)
- Lighting: AmbientLight + PointLight at Sun position

### 4.2 Celestial Bodies Rendering
Create `src/lib/three/`:
- `createSun()`: Large sphere with emissive material (yellow/orange)
- `createEarth()`: Sphere with texture map (use NASA Blue Marble texture)
- `createMars()`: Sphere with Mars texture (reddish)
- Scale: Use logarithmic scaling for visibility (real scale would make planets invisible)
- Orbit paths: Render orbital paths as dotted lines (LineBasicMaterial with dashed pattern)

### 4.3 Spacecraft Rendering
- `createSpacecraft()`: 3D model (start with simple cone + cylinder, can upgrade to imported GLB later)
- Trail renderer: Store last N positions, render as line (shows where ship has been)
- Orientation: Align spacecraft with velocity vector (prograde orientation)

### 4.4 Camera Controls
- Follow mode: Camera orbits around spacecraft at fixed distance
- Free mode: OrbitControls for user to pan/zoom/rotate
- Toggle button to switch between modes
- Smooth camera transitions (lerp position/rotation over time)

### 4.5 Trajectory Prediction
- Render planned trajectory as semi-transparent line from current position
- Update in real-time as physics engine propagates orbit
- Color-code: Green = on target, Yellow = deviation acceptable, Red = off-course

**Deliverable**: 3D scene renders Sun, Earth, Mars in orbits. Spacecraft launches from Earth, follows physics-calculated trajectory, camera follows ship. Visual trajectory line shows planned path.

---

## Phase 5: 2D Map View & HUD (Days 15-16)

### 5.1 Top-Down Map Component
Create `<MapView2D>`:
- Canvas-based 2D rendering (using native Canvas API, not Three.js)
- Center on Sun, draw orbital paths as circles/ellipses
- Plot current positions of Earth, Mars, spacecraft as colored dots
- Draw planned trajectory as line, actual trajectory as trail of dots
- Zoom controls (mousewheel or buttons)

### 5.2 HUD Components
Create flight control panel:
- `<TimeControls>`: Buttons for 1x, 10x, 100x, 1000x speed; pause button
- `<FlightStats>`: Display current velocity, distance from Earth/Mars, remaining deltaV, fuel %, supplies remaining
- `<MissionTimer>`: Elapsed mission time, estimated time to Mars
- Toggle button to switch between 3D view and 2D map

**Deliverable**: Player can switch between 3D follow-cam and 2D top-down map. Time controls let them accelerate/decelerate simulation. HUD shows all critical flight stats.

---

## Phase 6: Course Corrections & Events (Days 17-19)

### 6.1 Manual Burn Interface
Create `<BurnControls>`:
- Show maneuver node UI (inspired by Kerbal Space Program)
- Player sets burn direction (prograde, retrograde, normal, radial) and magnitude
- Display deltaV cost and remaining fuel after burn
- "Execute Burn" button triggers physics engine to update spacecraft velocity
- Re-calculate trajectory after burn, update 3D/2D displays

### 6.2 Event System
Create `src/lib/events/EventGenerator.ts`:
- Events trigger based on mission time and random rolls:
  - **Meteoroid Impact** (1% chance per day): Damages fuel tank or systems, player chooses: emergency repair (uses equipment), reroute (extra fuel), continue (risk escalation)
  - **System Malfunction** (2% chance per day): Navigation error, life support issue, thruster problem. Choices: repair with supplies, reduce crew efficiency, ignore
  - **Solar Flare** (0.5% chance per day): Radiation exposure without shielding increases crew health risk
  - **Fuel Leak** (1% chance if AI advisor gave bad fuel advice): Lose 5-10% fuel, must adjust trajectory

Create modal UI for event presentation:
- Event description (text + relevant icon)
- 2-3 choice buttons with consequences shown
- Update mission state based on choice

### 6.3 Event Outcomes
- Track spacecraft condition (0-100%, affects future event chances)
- Track crew health (0-100%, affects mission success)
- If fuel reaches 0 before Mars orbit: mission fails (stranded in space)
- If crew health reaches 0: mission fails (crew lost)

**Deliverable**: During flight, player can execute course corrections by planning burns. Random events interrupt flight with modals requiring decisions. Mission can succeed or fail based on choices.

---

## Phase 7: Mission Completion & Progression (Days 20-21)

### 7.1 Arrival Detection
Physics engine detects when spacecraft enters Mars sphere of influence and velocity < capture threshold:
- Pause simulation
- Display success/failure modal
- Calculate score: base points + bonuses for fuel remaining, crew health, minimal course corrections

### 7.2 Progression System
Create `/api/complete-mission` endpoint:
- Award Research Points based on mission outcome
- Update user_progress table
- Check for new unlocks (unlock thresholds defined in `src/data/unlocks.ts`)
- Return updated unlock status

Create unlock notification UI:
- Modal or toast showing newly unlocked vehicles/fuel types/equipment
- Confetti animation for excitement

### 7.3 Interstitial Ad
Before transitioning back to planning screen:
- Show full-screen interstitial ad (Google AdSense)
- "Continue" button appears after 5 seconds
- Redirect to planning page for next mission

### 7.4 Profile Page
Create `/profile` page:
- Display total missions, success rate, total Research Points
- Grid of unlocked vs locked items with tooltips
- Mission history table (date, outcome, RP earned)

**Deliverable**: Successful Mars arrival awards RP, checks for unlocks, shows interstitial ad, returns player to planning with new capabilities. Profile page shows progression.

---

## Phase 8: Polish & Balancing (Days 22-24)

### 8.1 Game Balancing
Test and adjust:
- Fuel requirements: Ensure Hohmann transfers are achievable but tight
- Event frequency: Not too punishing for new players, ramps up with harder missions
- RP earning rate: Players should unlock 1-2 items every 3-5 missions
- AI red herring severity: Should cause failures but not be obviously wrong

### 8.2 Tutorial/Onboarding
Create first-time user flow:
- Welcome modal explaining game concept
- Highlight AI advisor chat with tip: "Some advice is better than others"
- Tooltip overlays on planning UI
- First mission: Easy scenario with forgiving launch window and low event chance

### 8.3 UI/UX Polish
Apply dark-modern-professional.md design system:
- Consistent color palette (dark backgrounds, blue accents)
- Loading states for API calls
- Error handling with user-friendly messages
- Responsive layout for tablet (desktop-first, but should work on landscape tablets)

### 8.4 Performance Optimization
- Throttle physics calculations (run at 10Hz, interpolate for rendering at 60fps)
- Limit trail renderer history (keep last 1000 positions)
- Use texture atlases for planet textures
- Lazy load Three.js (code-split on flight page)

**Deliverable**: Smooth gameplay with balanced difficulty, clear onboarding for new players, polished UI, good performance even during 1000x time acceleration.

---

## Phase 9: Production Deployment (Days 25-26)

### 9.1 Environment Setup
Follow fullstack_app.md Phase 3:
- Create production Turso database: `turso db create mission-mars-prod`
- Generate production auth token
- Get Resend production API key
- Set up Google AdSense account, get publisher ID

### 9.2 Netlify Deployment
```bash
netlify init
netlify env:set TURSO_DATABASE_URL "libsql://..."
netlify env:set TURSO_AUTH_TOKEN "..."
netlify env:set RESEND_API_KEY "..."
netlify env:set ADSENSE_PUBLISHER_ID "ca-pub-..."
netlify deploy --prod
```

### 9.3 Production Testing
- Test full authentication flow (real OTP emails)
- Complete a mission end-to-end
- Verify ads load correctly
- Check database persistence across sessions

### 9.4 Analytics & Monitoring
- Add basic analytics (page views, mission completions, failure reasons)
- Set up error tracking (Sentry or similar)
- Monitor ad revenue in AdSense dashboard

**Deliverable**: Game is live at `mission-mars.netlify.app`, users can sign up and play, ads are serving, progression persists across sessions.

---

## Phase 10: Post-Launch Iteration (Ongoing)

### 10.1 Metrics to Track
- Mission completion rate (target: 30-40% for first mission)
- Average missions per user (target: 5+)
- Ad click-through rate
- Most common failure causes (tune event frequency accordingly)

### 10.2 Quick Wins for v1.1
- Add more vehicles/fuel types (content is easier than systems)
- Mission variants: return trip to Earth, Venus flyby, asteroid encounters
- Social features: share mission outcomes (Twitter/Discord integration)
- Improve AI advisor personality with more dialog branches
- 3D spaceship models (upgrade from primitive shapes to detailed GLB files)

---

# Verification & Demo Script

## Local Verification Checklist

**Authentication** (Day 2):
```bash
npm run netlify:dev
# Open http://localhost:8888
# 1. Click "Sign Up"
# 2. Enter email, submit
# 3. Check console for OTP code
# 4. Enter code, verify redirect to /planning
# 5. Refresh page, verify still logged in
# 6. Click "Logout", verify redirect to login
```

**Physics Engine** (Day 5):
```typescript
// Run in Node console or test file
import { TrajectoryPlanner } from './src/lib/physics/TrajectoryPlanner';
const planner = new TrajectoryPlanner();
const transfer = planner.calculateHohmannTransfer(new Date('2026-03-15'));
console.log('Departure deltaV:', transfer.departureDeltaV); // Should be ~3.6 km/s
console.log('Travel time:', transfer.travelTime); // Should be 200-260 days
```

**Mission Planning UI** (Day 9):
```bash
npm run netlify:dev
# 1. Login
# 2. Navigate to /planning
# 3. Chat with AI advisor: "What vehicle should I use?"
# 4. Select "Scout Ship"
# 5. Verify AI responds with fuel suggestion
# 6. Select Chemical fuel, adjust slider to 80% capacity
# 7. Add supplies: water 500kg, food 400kg
# 8. Verify Mission Stats Panel shows total mass and estimated deltaV
# 9. Click "Launch Mission"
# 10. Verify redirect to /flight/[missionId] and mission saved in DB
```

**3D Flight Simulation** (Day 14):
```bash
# On /flight/[missionId] page
# 1. Verify Sun, Earth, Mars render in 3D
# 2. Spacecraft launches from Earth orbit
# 3. Camera follows spacecraft smoothly
# 4. Trajectory line shows path to Mars (green/yellow/red color coding)
# 5. Click "Free Camera" toggle, verify OrbitControls work (drag/zoom)
# 6. Click "1x" speed button, verify time advances slowly
# 7. Click "100x" button, verify simulation speeds up without lag
# 8. Watch spacecraft travel toward Mars over ~3 minutes at 1000x speed
```

**2D Map & HUD** (Day 16):
```bash
# On flight page
# 1. Click "Map View" toggle
# 2. Verify top-down 2D view shows Sun (center), Earth orbit, Mars orbit
# 3. Spacecraft appears as moving dot with trail
# 4. Zoom in/out with buttons or mousewheel
# 5. Toggle back to 3D view
# 6. Verify HUD shows: velocity (km/s), fuel % (decreasing slowly), distance to Mars (km)
# 7. Mission timer shows elapsed time and ETA to Mars
```

**Course Corrections & Events** (Day 19):
```bash
# During flight
# 1. Pause simulation (click Pause button)
# 2. Click "Plan Maneuver"
# 3. Set burn direction to "Prograde", magnitude 100 m/s
# 4. Verify deltaV cost displayed, remaining fuel updated
# 5. Click "Execute Burn"
# 6. Verify spacecraft trajectory line updates (may curve differently)
# 7. Resume simulation at 100x speed
# 8. Wait for random event (may need to trigger manually for testing)
# 9. Event modal appears: "Meteoroid Impact Detected!"
# 10. Choose "Emergency Repair", verify equipment decreases, ship condition stays high
# 11. Continue mission
```

**Mission Completion** (Day 21):
```bash
# When spacecraft reaches Mars SOI
# 1. Simulation auto-pauses
# 2. Success modal appears: "Mars Orbit Achieved!"
# 3. Shows score: 150 RP earned
# 4. Click "Continue"
# 5. Interstitial ad displays (wait 5 seconds)
# 6. Click "Continue to Next Mission"
# 7. Verify redirect to /planning
# 8. Check /profile page: missions_completed = 1, research_points = 150
# 9. If unlocked new item, verify notification displayed
# 10. Go back to /planning, verify new vehicle/fuel now unlocked (no lock icon)
```

**Production Deployment** (Day 26):
```bash
# After netlify deploy --prod
# 1. Visit production URL (e.g., mission-mars.netlify.app)
# 2. Sign up with real email
# 3. Check email inbox for OTP (should arrive in <1 min via Resend)
# 4. Complete entire mission flow end-to-end
# 5. Verify ads display on planning page (banner) and after mission (interstitial)
# 6. Check Turso dashboard: verify mission and user_progress records created
# 7. Log out, log back in: verify progress persists
```

---

## Demo Script for Stakeholders

**Setup**: Open browser to production URL.

**Act 1: Onboarding (2 minutes)**
1. "This is Mission: Mars, a physics-based space simulation game."
2. Sign up with email, show OTP flow: "Authentication is passwordless via email code."
3. First-time user sees welcome modal: "The goal is to plan and execute a mission from Earth to Mars."
4. Show planning page: "Here's the AI mission advisor. It gives suggestions... but sometimes makes mistakes."

**Act 2: Mission Planning (3 minutes)**
5. Chat with AI: "What vehicle should I choose?" → AI suggests Scout Ship
6. Select Scout Ship, show vehicle stats: "Each vehicle has different mass, fuel capacity, and thrust."
7. AI suggests Chemical fuel at 90% capacity
8. Adjust fuel slider to 80%: "I'm going against the AI's advice to save weight."
9. Add supplies (water, food, repair kit): "These affect total mass and deltaV budget."
10. Mission Stats Panel updates in real-time: "Total mass: 8,500 kg. Estimated deltaV: 3.8 km/s. Launch window in 12 days."
11. AI says: "You're ready to launch! High confidence for success." (but supplies are borderline)
12. Click "Launch Mission"
13. Point out banner ad at bottom: "Monetization via Google AdSense."

**Act 3: Flight Simulation (4 minutes)**
14. 3D scene loads: "Here's the solar system. We're starting from Earth orbit."
15. Spacecraft launches, camera follows: "The trajectory line shows our planned path to Mars."
16. Speed up time to 100x: "Missions take 6-9 months, so players can speed through cruise phases."
17. Toggle to 2D Map View: "This top-down view shows our position relative to planetary orbits."
18. Toggle back to 3D
19. Event triggers (if not, manually trigger one): "Random events require mid-flight decisions."
20. Event modal: "System Malfunction! Navigation error detected. We can repair with supplies, accept reduced efficiency, or ignore."
21. Choose "Repair": "This uses our repair kit but keeps the ship in good condition."
22. Resume at 1000x speed: "Skipping ahead to Mars arrival."

**Act 4: Arrival & Progression (2 minutes)**
23. Spacecraft enters Mars SOI: "We made it! Success modal shows our score."
24. "We earned 150 Research Points based on fuel efficiency and crew health."
25. Interstitial ad displays: "Monetization break between missions."
26. Click through to planning page
27. Show unlock notification: "With 150 RP, we've unlocked the Ion Drive vehicle!"
28. Visit profile page: "Players can track their mission history and unlocks here."

**Conclusion (1 minute)**
29. "The core gameplay loop: plan with the AI advisor, make strategic trade-offs, fly the mission, handle emergencies, unlock better tech. Educational-grade orbital mechanics make it realistic, but the AI's red herrings and random events keep it engaging."
30. "Built with Next.js, Three.js for 3D, and hosted on Netlify for instant global deployment. Turso database tracks progression across sessions."

---

# Deploy

## Prerequisites
- Turso CLI installed (`brew install tursodatabase/tap/turso`)
- Netlify CLI installed (`npm install -g netlify-cli`)
- Resend account (free tier supports 100 emails/day)
- Google AdSense account (requires domain ownership, may take days for approval)

## Local Development
```bash
# Install dependencies
npm install

# Start Turso local database
turso dev --db-file dev.db --port 8080

# Push schema to local DB
npx drizzle-kit push

# Start Next.js dev server via Netlify (handles functions)
npm run netlify:dev

# Access at http://localhost:8888
# OTP codes appear in console (no real emails in dev mode)
```

## Production Deployment
```bash
# Create production Turso database
turso db create mission-mars-prod
turso db show mission-mars-prod  # Copy libsql:// URL
turso db tokens create mission-mars-prod  # Copy token

# Initialize Netlify project
netlify init
# Follow prompts: create new site, name it "mission-mars"

# Set environment variables
netlify env:set TURSO_DATABASE_URL "libsql://mission-mars-prod-[org].turso.io"
netlify env:set TURSO_AUTH_TOKEN "eyJhb..."
netlify env:set RESEND_API_KEY "re_..."
netlify env:set ADSENSE_PUBLISHER_ID "ca-pub-..."
netlify env:set NEXT_PUBLIC_BASE_URL "https://mission-mars.netlify.app"

# Deploy
netlify deploy --prod

# Push schema to production DB
TURSO_DATABASE_URL="libsql://..." TURSO_AUTH_TOKEN="..." npx drizzle-kit push
```

## Post-Deployment
1. Visit deployed URL, test signup flow (check real email for OTP)
2. Complete one full mission to verify physics, events, progression
3. Verify ads display correctly (may need AdSense approval first)
4. Set up custom domain (optional): `netlify domains:add mission-mars.com`
5. Monitor Netlify Analytics and Turso dashboard for usage

## Rollback Plan
If deployment fails:
```bash
netlify rollback  # Revert to previous deploy
```

If database schema breaks:
- Turso doesn't support migrations out of box
- If breaking change: create new DB, migrate users manually or accept data loss (acceptable for v1 since no paid users)
- For future: implement Drizzle migrations

## Scaling Considerations
- Netlify Functions: Generous free tier (125k requests/month), auto-scales
- Turso: Free tier supports 500 databases, 1B row reads/month
- AdSense: No limits, revenue scales with traffic
- If traffic explodes (>100k users): upgrade Turso to paid plan ($29/mo), Netlify stays free

---

**End of Plan**