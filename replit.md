# Family Dashboard

## Overview
A mobile family management app built with React Native (Expo) and Express.js backend. The app helps a family of four (Mom, Dad, 13-year-old son, and 11-year-old daughter) stay organized with personalized dashboards, weekly schedules, and goal tracking for financial and health milestones.

## Current State
- **MVP Complete**: Family selection, personalized dashboards, weekly schedule view, goal tracking with milestones
- **Frontend**: React Native with Expo SDK 54, React Navigation 7, custom design system following design_guidelines.md
- **Backend**: Express.js with in-memory storage for tasks, goals, and schedules
- **Data**: Currently using sample data with local state management

## Project Architecture

### Frontend Structure (client/)
```
client/
├── App.tsx                    # Root app with providers (FamilyContext, QueryClient)
├── components/
│   ├── EmptyState.tsx         # Empty state with illustration
│   ├── ErrorBoundary.tsx      # Error handling wrapper
│   ├── FamilyMemberCard.tsx   # Family member selection card
│   ├── GoalCard.tsx           # Goal display with progress
│   ├── ProgressRing.tsx       # Circular progress indicator
│   ├── ScheduleEvent.tsx      # Schedule event display
│   ├── SectionHeader.tsx      # Section headers with actions
│   ├── TaskCard.tsx           # Task with checkbox
│   └── ThemedText/View.tsx    # Themed components
├── constants/
│   ├── familyData.ts          # Family member definitions
│   └── theme.ts               # Colors, spacing, typography
├── context/
│   └── FamilyContext.tsx      # Current family member state
├── navigation/
│   ├── RootStackNavigator.tsx # Root navigation (Family Select, Main, GoalDetail)
│   ├── MainTabNavigator.tsx   # Bottom tabs (Dashboard, Schedule, Goals, Profile)
│   └── *StackNavigator.tsx    # Stack navigators for each tab
└── screens/
    ├── FamilySelectionScreen.tsx  # Initial member selection
    ├── DashboardScreen.tsx        # Today's tasks and goal progress
    ├── ScheduleScreen.tsx         # Weekly schedule by day
    ├── GoalsScreen.tsx            # All goals with filters
    ├── GoalDetailScreen.tsx       # Goal milestones (modal)
    └── ProfileScreen.tsx          # Member info and settings
```

### Backend Structure (server/)
```
server/
├── index.ts       # Express server with CORS, body parsing
├── routes.ts      # API route registration
└── storage.ts     # In-memory storage implementation
```

### Key Design Decisions
1. **Family Member Colors**: Each member has a signature color used throughout the app
   - Mom: #D97757 (terracotta)
   - Dad: #5B8A72 (sage green)
   - Son: #6B9BD1 (sky blue)
   - Daughter: #C77EB5 (orchid)

2. **Navigation Flow**: Family selection → Main tabs (Dashboard, Schedule, Goals, Profile)

3. **State Management**: React Context for current family member, local state for tasks/goals

## Recent Changes
- January 2026: Initial MVP implementation with all core screens and components

## User Preferences
- Family-friendly, warm design aesthetic
- Age-appropriate content for children (13 and 11 years old)
- Focus on financial security and health/wellness goals

## Running the App
- Frontend: `npm run expo:dev` (port 8081)
- Backend: `npm run server:dev` (port 5000)
- Test on physical device: Scan QR code in Expo Go app
