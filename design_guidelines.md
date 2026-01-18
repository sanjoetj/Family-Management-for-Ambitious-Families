# Family Dashboard Mobile App - Design Guidelines

## Brand Identity

**Purpose**: Empower families to stay organized, build healthy habits, and plan for financial security—with personalized experiences for each member (parents and children).

**Aesthetic Direction**: **Organic/Approachable Structure**
- Warm, trustworthy palette (avoiding cold corporate blues)
- Soft rounded corners for friendliness, paired with clear visual hierarchy for credibility
- Color-coded family member profiles (warm, distinct colors that feel personal, not clinical)
- Spacious layouts that breathe (essential for readability with complex scheduling/goal data)
- Subtle depth through soft shadows and layered cards

**Memorable Element**: Color-coded family avatars that appear throughout the app, making it instantly clear whose tasks/goals you're viewing. Each family member has a signature color that becomes their visual identity.

## Navigation Architecture

**Root Navigation**: Tab Navigation (4 tabs)
- **Dashboard** (Home icon) - Personalized overview of current member's day
- **Schedule** (Calendar icon) - Weekly view with daily activities
- **Goals** (Target icon) - Financial & health milestones with progress
- **Profile** (Person icon) - Settings and family member switcher

**Screen List**:
1. Family Selection (initial screen, stack-only)
2. Dashboard (Home tab)
3. Schedule (Schedule tab)
4. Goal Detail (modal from Goals tab)
5. Goals (Goals tab)
6. Profile Settings (Profile tab)

## Screen-by-Screen Specifications

### 1. Family Selection Screen
**Purpose**: Choose which family member's dashboard to view.
- **Layout**:
  - Header: Transparent, title "Who's here?", no buttons
  - Main content: Scrollable grid (2 columns) of family member cards
  - Top inset: `insets.top + Spacing.xl`
  - Bottom inset: `insets.bottom + Spacing.xl`
- **Components**: 4 large touchable cards with avatar, name, and role (Mom, Dad, Son 13, Daughter 11). Cards use each member's signature color as accent.
- **Empty State**: N/A

### 2. Dashboard Screen (Home Tab)
**Purpose**: At-a-glance view of today's tasks, upcoming events, and goal progress for selected member.
- **Layout**:
  - Header: Transparent, displays selected member's name + avatar (left), family switcher button (right)
  - Main content: Scrollable vertical sections: "Today's Focus" (2-3 priority tasks), "Upcoming" (next 3 events), "Goal Progress" (mini progress bars)
  - Top inset: `headerHeight + Spacing.xl`
  - Bottom inset: `tabBarHeight + Spacing.xl`
- **Components**: Task cards with checkboxes, event cards with time labels, mini progress bars (color-coded to member)
- **Empty State**: Illustration (empty-tasks.png) - "All caught up! No tasks scheduled today."

### 3. Schedule Screen (Schedule Tab)
**Purpose**: View and manage weekly activities for selected family member.
- **Layout**:
  - Header: Default navigation, title "Schedule", family switcher (right)
  - Main content: Week view calendar with time slots, scrollable vertically and horizontally
  - Top inset: `Spacing.xl`
  - Bottom inset: `tabBarHeight + Spacing.xl`
- **Components**: Day tabs (Mon-Sun), time-blocked event cards
- **Empty State**: Illustration (empty-schedule.png) - "No activities this week"

### 4. Goals Screen (Goals Tab)
**Purpose**: Track 6-month financial and health goals for selected member.
- **Layout**:
  - Header: Default navigation, title "Goals", family switcher (right)
  - Main content: Scrollable list of goal cards (Financial section, Health section)
  - Top inset: `Spacing.xl`
  - Bottom inset: `tabBarHeight + Spacing.xl`
- **Components**: Expandable goal cards with progress bars, milestone checklists, touchable to open Goal Detail modal
- **Empty State**: Illustration (empty-goals.png) - "Set your first goal to get started"

### 5. Goal Detail Screen (Modal)
**Purpose**: View full details and milestones for a specific goal.
- **Layout**:
  - Header: Modal header with "Cancel" (left), goal title, "Save" (right)
  - Main content: Scrollable form with progress visualization, milestone checklist, notes section
  - Top inset: `Spacing.xl`
  - Bottom inset: `insets.bottom + Spacing.xl`
- **Components**: Large circular progress indicator, checklist items, text input for notes

### 6. Profile Settings Screen (Profile Tab)
**Purpose**: Manage settings and switch between family members.
- **Layout**:
  - Header: Default navigation, title "Profile"
  - Main content: Scrollable sections - current member info (avatar, name), "Switch Family Member" (grid of 4 avatars), "Settings" (theme, notifications)
  - Top inset: `Spacing.xl`
  - Bottom inset: `tabBarHeight + Spacing.xl`
- **Components**: Avatar display, touchable member switcher cards, toggle switches, list items
- **Empty State**: N/A

## Color Palette

**Family Member Signature Colors**:
- Mom: #D97757 (warm terracotta)
- Dad: #5B8A72 (sage green)
- Son (13): #6B9BD1 (sky blue)
- Daughter (11): #C77EB5 (soft orchid)

**Base Palette**:
- Primary: #7A6F9B (muted purple - used for shared family elements)
- Background: #FFFBF5 (warm off-white)
- Surface: #FFFFFF
- Text Primary: #2D2D2D
- Text Secondary: #6B6B6B
- Border: #E8E3D8
- Success: #5B8A72
- Warning: #E8A547

## Typography

- **Font**: Nunito (Google Font) for friendly, readable personality
- **Type Scale**:
  - Hero: Nunito Bold 32px (family member names on selection screen)
  - Title: Nunito Bold 24px (screen headers)
  - Heading: Nunito SemiBold 18px (section headers)
  - Body: Nunito Regular 16px
  - Caption: Nunito Regular 14px (timestamps, labels)

## Visual Design

- **Touchable Feedback**: Reduce opacity to 0.7 on press
- **Cards**: Background: Surface, border radius 16px, border 1px solid Border, padding Spacing.lg
- **Floating Action Buttons**: Use member's signature color, shadow specs: `shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.10, shadowRadius: 2`
- **Icons**: Use Feather icons from @expo/vector-icons
- **Progress Bars**: Use member's signature color, rounded ends, height 8px

## Assets to Generate

1. **icon.png** - App icon: Four overlapping circles (family avatars) in signature colors
2. **splash-icon.png** - Splash screen icon: Same as app icon but larger
3. **avatar-mom.png** - Mom's default avatar (warm, professional)
4. **avatar-dad.png** - Dad's default avatar (approachable, confident)
5. **avatar-son.png** - Son's default avatar (energetic, age-appropriate for 13yo)
6. **avatar-daughter.png** - Daughter's default avatar (cheerful, age-appropriate for 11yo)
7. **empty-tasks.png** - Empty state for dashboard (simple illustration of checkmark in circle) - Used on Dashboard when no tasks
8. **empty-schedule.png** - Empty state for schedule (minimal calendar icon) - Used on Schedule screen when week is empty
9. **empty-goals.png** - Empty state for goals (target/bullseye illustration) - Used on Goals screen when no goals set

All illustrations should use the warm palette, simple line art style, and subtle colors (not bold or busy).