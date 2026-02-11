# Family Dashboard

## Overview
A mobile family management app built with React Native (Expo) and Express.js backend. The app helps families stay organized with personalized dashboards, weekly schedules, and goal tracking for financial and health milestones. Supports multiple families with complete data isolation using unique family codes.

## Current State
- **MVP Complete**: Family selection, personalized dashboards, weekly schedule view, goal tracking with milestones
- **Multi-Family Support**: Each family has a unique code (e.g., "SMITH2024") for complete data isolation
- **Family Management**: Full CRUD operations for family members (add, edit, delete)
- **Goal Tracking**: Create/edit/delete goals, add milestones, toggle milestone completion, date tracking
- **Schedule Integration**: Dashboard displays real-time schedule events filtered by current day
- **Frontend**: React Native with Expo SDK 54, React Navigation 7, custom design system following design_guidelines.md
- **Backend**: Express.js with PostgreSQL (Drizzle ORM) for persistent, multi-family data storage
- **Data Sync**: React Query for data fetching with automatic cache invalidation

## Project Architecture

### Frontend Structure (client/)
```
client/
├── App.tsx                    # Root app with providers (FamilyContext, QueryClient)
├── components/
│   ├── AddFamilyMemberModal.tsx # Add/edit family member modal
│   ├── AddGoalModal.tsx       # Add/edit goal modal
│   ├── EmptyState.tsx         # Empty state with illustration
│   ├── ErrorBoundary.tsx      # Error handling wrapper
│   ├── FamilyMemberCard.tsx   # Family member selection card
│   ├── GoalCard.tsx           # Goal display with progress (includes date info)
│   ├── ProgressRing.tsx       # Circular progress indicator
│   ├── ScheduleEvent.tsx      # Schedule event display
│   ├── SectionHeader.tsx      # Section headers with actions
│   ├── SettingsModal.tsx      # App settings modal
│   └── ThemedText/View.tsx    # Themed components
├── constants/
│   ├── familyData.ts          # Family member defaults and avatars
│   └── theme.ts               # Colors, spacing, typography
├── context/
│   ├── FamilyCodeContext.tsx  # Family code state (AsyncStorage persistence)
│   └── FamilyContext.tsx      # Family member state (fetches from API)
├── navigation/
│   ├── RootStackNavigator.tsx # Root navigation (Family Select, Main, GoalDetail)
│   ├── MainTabNavigator.tsx   # Bottom tabs (Dashboard, Schedule, Goals, Profile)
│   └── *StackNavigator.tsx    # Stack navigators for each tab
└── screens/
    ├── FamilyCodeScreen.tsx       # Family code entry (join/create family)
    ├── FamilySelectionScreen.tsx  # Initial member selection
    ├── DashboardScreen.tsx        # Today's date, schedule events, goal progress
    ├── ScheduleScreen.tsx         # Weekly schedule by day with CRUD
    ├── GoalsScreen.tsx            # All goals with filters and long-press delete
    ├── GoalDetailScreen.tsx       # Goal details, milestones, add milestone input
    └── ProfileScreen.tsx          # Member profile, family code display, settings
```

### Backend Structure (server/)
```
server/
├── index.ts       # Express server with CORS, body parsing
├── routes.ts      # API route registration (family, goals, schedule, settings)
├── db.ts          # PostgreSQL connection with Drizzle ORM
└── storage.ts     # Database storage implementation with family code isolation
```

### Database Schema (shared/schema.ts)
```
Tables:
├── families       # Family groups with unique codes
├── familyMembers  # Family members scoped by familyCode
├── goals          # Goals with member assignment and family scope
├── milestones     # Goal milestones with completion tracking
├── scheduleEvents # Schedule events with family scope
└── memberSettings # Per-member settings with family scope
```

### API Endpoints
- **Family Members**: GET/POST /api/family-members, PUT/DELETE /api/family-members/:id
- **Goals**: GET /api/goals/:memberId, POST /api/goals, PUT/DELETE /api/goals/:goalId
- **Goal Detail**: GET /api/goals/detail/:goalId
- **Milestones**: POST /api/goals/:goalId/milestones, PATCH/DELETE milestones/:milestoneId
- **Schedule**: GET /api/schedule/:memberId, POST /api/schedule, PUT/DELETE /api/schedule/:eventId
- **Settings**: GET/PATCH /api/settings/:memberId
- **External API v1** (Bearer token auth via API_KEY):
  - GET /api/v1/events?familyCode=CODE (upcoming 7 days)
  - POST /api/v1/events (create event)
  - PUT /api/v1/events/:eventId (update event)
  - DELETE /api/v1/events/:eventId (delete event)

### Key Design Decisions
1. **Family Member Colors**: Each member has a signature color used throughout the app
   - Mom: #D97757 (terracotta)
   - Dad: #5B8A72 (sage green)
   - Son (Alex): #6B9BD1 (sky blue)
   - Daughter (Emma): #C77EB5 (orchid)

2. **Navigation Flow**: Family code entry → Family selection → Main tabs (Dashboard, Schedule, Goals, Profile)

3. **State Management**: 
   - FamilyContext fetches members from API with React Query
   - Local state for UI interactions (completed tasks, form inputs)
   - Cache invalidation ensures real-time updates after mutations

4. **Date Tracking**:
   - Goals include createdAt and targetDate fields
   - Milestones include completedDate when toggled complete
   - Dashboard displays current date formatted with day of week

## Recent Changes
- January 2026: **Multi-Family Support** - Added family code system for complete data isolation between families
- January 2026: Migrated from in-memory storage to PostgreSQL database with Drizzle ORM
- January 2026: Added FamilyCodeScreen for entering/creating family codes
- January 2026: Family code displayed on Profile screen with "Change Family" button
- January 2026: All API requests include x-family-code header for data scoping
- January 2026: Added family member CRUD operations (add/edit/delete via modal)
- January 2026: Dashboard now displays real-time schedule events for today
- January 2026: Added milestone creation directly from goal detail screen
- January 2026: Implemented date tracking throughout (goal dates, milestone completion dates)
- January 2026: FamilyContext now fetches from API instead of static data
- January 2026: Schedule tab shows full date header (e.g., "Sunday, January 18")
- January 2026: Profile picture upload support for family members (via expo-image-picker)
- January 2026: Milestone creation during goal setup with numbered display
- January 2026: Unit badge displayed on goal detail milestones section
- January 2026: Milestone completion now automatically updates goal progress (calculated as completedMilestones/totalMilestones * target)
- January 2026: **Recurring Events** - Added recurrence options (none, daily, weekly, weekdays) for schedule events
- January 2026: **Goal Management** - Delete goals and edit/delete milestones from goal detail screen
- January 2026: **Weekly Overview** - Dashboard now shows weekly activity chart with goal progress and event statistics
- January 2026: Schedule events respond to single tap (fixed gesture handling)
- January 2026: **Bug Fixes** - Fixed recurring events not persisting to database (server now saves recurrence field)
- January 2026: **Bug Fixes** - Fixed UI not updating after milestone toggle (using refetchQueries for immediate updates)
- January 2026: **Bug Fixes** - Added DELETE endpoint for milestones with automatic goal progress recalculation
- January 2026: **Recurring Events Display** - Added shouldEventShowOnDay() function to display recurring events on appropriate days (daily=all days, weekdays=Mon-Fri, weekly=same day)
- January 2026: **Family Member Roles** - Updated roles to specific types (Mom, Dad, Son, Daughter, Grandparent, Other) with auto-assigned colors and avatars
- January 2026: **Role-Based Avatars** - Family members use standard role-based avatar icons (no custom photo upload)
- February 2026: **Extended Goal Categories** - Added 8 goal types: Financial, Health, Education, Career, Family, Personal, Fitness, Hobby
- February 2026: **Family Code History** - Login screen saves and displays last 5 used family codes in dropdown for easy re-login
- February 2026: **Per-Family API Keys** - External API v1 now uses database-backed per-family API keys instead of shared key
- February 2026: **Data Loading Fix** - Fixed stale data on login by reducing staleTime and invalidating queries on family code change
- February 2026: **Automatic Notifications** - Implemented with expo-notifications:
  - Daily check-in prompt at 5 AM local time
  - Event reminders 5 minutes before start time
  - Milestone achievement celebrations when completed
  - Permission request on app launch
  - Parents receive notifications for kids' events (Son/Daughter roles)

## User Preferences
- Family-friendly, warm design aesthetic
- Age-appropriate content for children (13 and 11 years old)
- Focus on financial security and health/wellness goals
- Light/dark theme support with persistent preference

## Running the App
- Frontend: `npm run expo:dev` (port 8081)
- Backend: `npm run server:dev` (port 5000)
- Test on physical device: Scan QR code in Expo Go app
