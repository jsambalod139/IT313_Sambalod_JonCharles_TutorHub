# TutorHub

Campus Peer Tutoring Application

**IT313 — Mobile Programming**

## 1. Project Description

TutorHub is a mobile application that allows students to discover peer tutoring sessions, book academic assistance, manage their schedules, and receive session reminders.

## 2. Application Screenshots

## Application Screenshots

## Application Screenshots

| Login Page | Registration Page | Available Sessions Page |
| :---: | :---: | :---: |
| <img src="screenshots/login.png" width="250"> | <img src="screenshots/register.png" width="250"> | <img src="screenshots/sessions.png" width="250"> |

| Session Details Page | Book Session Page | My Bookings Page |
| :---: | :---: | :---: |
| <img src="screenshots/session-details.png" width="250"> | <img src="screenshots/book-session.png" width="250"> | <img src="screenshots/my-bookings.png" width="250"> |

| Booked Session Details Page | Successful GPS Check-in Page | Student Profile Page |
| :---: | :---: | :---: |
| <img src="screenshots/booked-session.png" width="250"> | <img src="screenshots/check-in.png" width="250"> | <img src="screenshots/profile.png" width="250"> |

## 3. Application Features

### Authentication

- Student account registration
- Email and password login
- Persistent authentication sessions
- Logout with confirmation
- Account-based booking access

### Tutoring Sessions

- Browse available tutoring sessions
- Search by subject or tutor
- Filter sessions by category
- View tutor information
- View session schedules and room locations
- View session descriptions
- Pull-to-refresh functionality

### Booking Management

- Book tutoring sessions
- Validate 10-digit student IDs
- Validate tutoring topics
- Prevent duplicate bookings
- View personal bookings
- Cancel existing bookings
- Display dynamic booking count badges
- Display booked session indicators

### Schedule Conflict Detection

- Detect overlapping tutoring schedules
- Display conflict indicators
- Show the conflicting subject and schedule
- Allow students to continue using Book anyway

### Favorites

- Save preferred tutoring sessions
- Remove saved sessions
- Filter favorite sessions
- Display favorite session count
- Maintain separate favorites per account
- Persist favorites locally using AsyncStorage

### Device Features

- Select a profile picture from the gallery
- Capture a profile picture using the camera
- Request device permissions
- GPS-based session check-in
- 200-meter check-in distance validation
- Local notification reminders
- Cancel scheduled reminders

### Error Handling

- Loading indicators
- Empty-state messages
- Network error messages
- Retry functionality
- Global error boundary
- Unexpected rendering error recovery

## 4. Technologies Used

| Technology | Purpose |
|---|---|
| React Native | Mobile application development |
| Expo SDK 58 | Development environment and device APIs |
| TypeScript | Static type checking |
| React Navigation | Screen navigation and bottom tabs |
| Supabase | Authentication and PostgreSQL database |
| TanStack React Query | Server data fetching and cache management |
| Zustand | Client-side state management |
| AsyncStorage | Persistent local storage |
| Expo Image Picker | Camera and gallery access |
| Expo Location | Device location retrieval |
| Expo Notifications | Local notification scheduling |
| Expo Vector Icons | Application icons |
| Jest | Automated testing |
| React Native Testing Library | Component and screen testing |
| Git | Version control |
| GitHub | Source code hosting |

## 5. Project Structure

```text
TutorHub/
├── assets/
├── src/
│   ├── _tests_/
│   │   ├── distance.test.ts
│   │   ├── ErrorBoundary.test.tsx
│   │   ├── filterSessions.test.ts
│   │   ├── hasConflict.test.ts
│   │   ├── SessionCard.test.tsx
│   │   └── SessionsScreen.test.tsx
│   ├── components/
│   │   ├── ErrorBoundary.tsx
│   │   ├── FilterChip.tsx
│   │   ├── FormField.tsx
│   │   ├── PrimaryButton.tsx
│   │   ├── SessionCard.tsx
│   │   └── StatusView.tsx
│   ├── context/
│   │   └── AuthContext.tsx
│   ├── hooks/
│   │   ├── useBookings.ts
│   │   ├── useBookSession.ts
│   │   └── useSessions.ts
│   ├── navigation/
│   │   ├── AppTabs.tsx
│   │   ├── AuthStack.tsx
│   │   ├── RootNavigator.tsx
│   │   └── types.ts
│   ├── screens/
│   │   ├── BookSessionScreen.tsx
│   │   ├── LoginScreen.tsx
│   │   ├── MyBookingsScreen.tsx
│   │   ├── ProfileScreen.tsx
│   │   ├── RegisterScreen.tsx
│   │   ├── SessionDetailsScreen.tsx
│   │   ├── SessionsScreen.tsx
│   │   └── SplashScreen.tsx
│   ├── services/
│   │   ├── authApi.ts
│   │   ├── bookingsApi.ts
│   │   ├── device.ts
│   │   ├── sessionsApi.ts
│   │   └── supabase.ts
│   ├── store/
│   │   └── useFilterStore.ts
│   ├── theme/
│   │   └── colors.ts
│   ├── types/
│   │   └── tutoring.ts
│   └── utils/
│       ├── distance.ts
│       ├── filterSessions.ts
│       └── hasConflict.ts
├── supabase/
│   └── schema.sql
├── .env.example
├── .gitignore
├── App.tsx
├── app.json
├── index.ts
├── jest.config.cjs
├── package.json
├── README.md
└── tsconfig.json
```

## 6. Navigation Structure

TutorHub uses React Navigation with native stack navigation and bottom tab navigation.

### Authentication Flow

- Splash Screen
- Login Screen
- Register Screen

### Main Application

The authenticated application contains three bottom tabs.

| Tab | Description |
|---|---|
| Sessions | Browse, search and filter tutoring sessions |
| My Bookings | View and manage personal bookings |
| Profile | Manage profile information and log out |

### Additional Screens

| Screen | Description |
|---|---|
| Session Details | View session information and available actions |
| Book Session | Enter student information and submit a booking |

### Route Parameters

| Route | Parameter | Type |
|---|---|---|
| MainTabs | None | undefined |
| Sessions | None | undefined |
| MyBookings | None | undefined |
| Profile | None | undefined |
| Login | None | undefined |
| Register | None | undefined |
| SessionDetails | sessionId | number |
| BookSession | sessionId | number |

The session ID identifies the selected tutoring session.

## 7. State Management

### Authentication State

Authentication state is managed through React Context in
`AuthContext.tsx`.

It provides authentication information to application screens
and controls access to authenticated navigation.

### Server State

TanStack React Query manages tutoring sessions and bookings
retrieved from Supabase.

It supports:

- Data fetching
- Query caching
- Loading states
- Error handling
- Refetching
- Query invalidation after booking changes

### Client State

Zustand manages shared client-side state, including:

- Search keywords
- Selected categories
- Favorite session IDs
- Favorites filter visibility

### Persistent State

AsyncStorage persists selected application preferences,
including search keywords, categories and favorite sessions.

Favorite session IDs are grouped by authenticated user ID.

### Local Component State

React useState manages temporary screen information, including:

- Student ID input
- Topic input
- Validation messages
- Confirmation dialogs
- Loading indicators
- Temporary error messages

[Explain in your own words why you separated these different
types of state in your implementation.]

## 8. Database Integration

TutorHub uses Supabase Authentication and PostgreSQL.

### Sessions Table

| Column | Data Type |
|---|---|
| id | bigint |
| subject | text |
| tutor | text |
| category | text |
| description | text |
| day | text |
| start_time | text |
| end_time | text |
| room | text |
| lat | double precision |
| lng | double precision |
| seats | integer |
| color | text |

### Bookings Table

| Column | Data Type |
|---|---|
| id | bigint |
| user_id | uuid |
| session_id | bigint |
| student_id | text |
| topic | text |
| checked_in | boolean |
| created_at | timestamptz |

### Row Level Security

Row Level Security is enabled on the sessions and bookings tables.

The booking policies use the authenticated user's ID to
restrict access to personal booking records.

| Operation | Intended Access |
|---|---|
| SELECT | View own bookings |
| INSERT | Create own bookings |
| UPDATE | Update own bookings |
| DELETE | Cancel own bookings |

A unique constraint on user_id and session_id prevents
duplicate bookings for the same student account and session.

The database schema is available in `supabase/schema.sql`.

## 9. Schedule Conflict Detection — F21

The schedule conflict feature compares a selected tutoring
session with the student's existing booked sessions.

The conflict logic is located in:

`src/utils/hasConflict.ts`

### Conflict Rules

Two sessions conflict when:

- Both sessions occur on the same day.
- The candidate session starts before the existing session ends.
- The candidate session ends after the existing session starts.

Sessions that only touch at their start and end times are allowed.

### Example

| Subject | Day | Schedule | Result |
|---|---|---|---|
| Data Structures | Monday | 15:00–16:30 | Booked |
| Calculus 1 | Monday | 15:30–17:00 | Conflict |
| Web Development | Tuesday | 13:00–14:30 | No conflict |

The Sessions screen displays a Conflict badge for overlapping
sessions.

The booking form displays the conflicting subject and schedule.
Students can proceed through the Book anyway button.

[Explain how you implemented and tested the conflict rule
using your own words.]

## 10. Own Enhancement — Favorites (F22)

The Favorites feature allows students to save tutoring sessions
that they want to revisit.

### Functionality

- Tap the heart icon to save a session.
- Tap the heart icon again to remove it.
- Enable the Favorites filter to view saved sessions.
- Search and filter within favorite sessions.
- View the total number of favorite sessions.
- Access saved favorites after restarting the application.

Favorites are stored locally using Zustand and AsyncStorage.

Each account has its own collection of favorite session IDs
on the device.

### Enhancement Rationale

[Explain why you selected Favorites as your enhancement,
what student problem it addresses and how it improves
the tutoring experience.]

## 11. GPS Check-In

The GPS check-in feature retrieves the student's current
location using Expo Location.

The application calculates the distance between the device
and the tutoring session's stored coordinates using the
Haversine formula.

### Check-In Rules

| Distance | Expected Result |
|---|---|
| 0 meters | Allowed |
| 100 meters | Allowed |
| 200 meters | Allowed |
| More than 200 meters | Denied |

The distance calculation is located in:

`src/utils/distance.ts`

Successful physical-device check-in within the permitted
radius remains to be verified.

## 12. Local Notifications

TutorHub supports local tutoring session reminders.

Students can:

- Request notification permission.
- Schedule a tutoring reminder.
- Cancel a scheduled reminder.

Notification availability depends on device permissions
and platform support.

## 13. Installation and Setup

### Prerequisites

- Node.js
- npm
- Git
- Supabase project
- Expo Go or a compatible development build

### Clone the Repository

```bash
git clone https://github.com/jsambalod139/IT313_Sambalod_JonCharles_TutorHub.git
```

```bash
cd IT313_Sambalod_JonCharles_TutorHub
```

### Install Dependencies

```bash
npm install
```

### Configure Environment Variables

Create a `.env` file in the project root using `.env.example`
as a reference.

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_KEY=your_supabase_publishable_key
```

Use a Supabase client-safe publishable key or legacy anon key.

Never use a Supabase service role key in the mobile application.

### Database Setup

For a new Supabase project, open the Supabase SQL Editor
and execute the database schema from:

```text
supabase/schema.sql
```

Configure the required authentication settings and session
coordinates for your environment.

### Start the Application

```bash
npx expo start
```

### Start with a Cleared Cache

```bash
npx expo start -c
```

### Run on Web

```bash
npm run web
```

### Run on Android

```bash
npm run android
```

Alternatively, scan the Expo QR code using Expo Go on
a compatible Android device.

## 14. Demo Account

Dedicated demonstration account details will be provided
through the instructor-approved submission method.

Personal account credentials and private access tokens
must not be published in this repository.

## 15. Automated Testing — F18

TutorHub uses Jest, jest-expo and React Native Testing Library
for automated testing.

### Run All Tests

```bash
npm test
```

### Run Tests Sequentially

```bash
npm test -- --runInBand
```

### Run TypeScript Checking

```bash
npx tsc --noEmit
```

### Test Coverage Report

```bash
npm run test:coverage
```

### Verified Test Results

| Test Suite | Tests Passed |
|---|---:|
| distance.test.ts | 1 |
| filterSessions.test.ts | 1 |
| hasConflict.test.ts | 4 |
| SessionCard.test.tsx | 2 |
| SessionsScreen.test.tsx | 2 |
| ErrorBoundary.test.tsx | 2 |
| **Total** | **12** |

### Latest Verified Output

```text
Test Suites: 6 passed, 6 total
Tests:       12 passed, 12 total
Snapshots:   0 total
```

TypeScript checking completed without errors.

### Test Scenarios

- Distance calculation for identical coordinates
- Session filtering
- Overlapping schedules
- Touching schedules
- Different session days
- Empty booking list
- Booked badge rendering
- Conflict badge rendering
- Successful mocked session retrieval
- Mocked service error handling
- Normal component rendering
- Error boundary fallback and recovery

## 16. Performance and Resilience — F19

### Performance Optimization

| Technique | Application |
|---|---|
| React.memo | SessionCard rendering |
| useCallback | Stable session navigation callbacks |
| useMemo | Filtered session calculations |
| Set | Booking and favorite ID lookups |
| FlatList | Virtualized session rendering |

[Explain how these techniques reduce unnecessary work
in your own implementation.]

### Error Boundary

The application includes a global ErrorBoundary component
that handles unexpected rendering errors.

The fallback interface contains:

- An error indicator
- A user-friendly error message
- A Try again button

Automated tests verify normal rendering, fallback display
and recovery after retry.

## 17. Debugging Story

### Problem — Jest Could Not Find Test Files

#### 1. Reproduce

Command executed:

```bash
npm test -- --runInBand
```

Observed terminal output:

```text
No tests found, exiting with code 0
```

[Describe what you expected to happen when you first
executed the test command.]

#### 2. Locate

Files and directories inspected:

- jest.config.cjs
- src/_tests_/
- src/_tests_/distance.test.ts

[Describe how you investigated why Jest could not
discover your existing test file.]

#### 3. Explain

Original test discovery pattern:

```javascript
testMatch: [
  '**/__tests__/**/*.test.ts',
  '**/__tests__/**/*.test.tsx',
]
```

Actual test directory:

```text
src/_tests_/
```

[Explain the difference between the configured folder
name and the actual folder name.]

#### 4. Fix

Updated test discovery configuration:

```javascript
testMatch: [
  '<rootDir>/src/**/*.test.ts',
  '<rootDir>/src/**/*.test.tsx',
]
```

Commands used to verify the solution:

```bash
npx jest --clearCache
npm test -- --runInBand
npx tsc --noEmit
```

Initial successful verification:

```text
Test Suites: 1 passed, 1 total
Tests:       1 passed, 1 total
```

Final verification after adding the remaining tests:

```text
Test Suites: 6 passed, 6 total
Tests:       12 passed, 12 total
```

[Describe how the updated configuration resolved the
problem and what you learned from the debugging process.]

## 18. Android Preview Build

APK download link: Pending Stage 6 completion.

## 19. Video Demonstration

YouTube demonstration link: Pending recording and upload.

## 20. Developer

**Name:** Jon Charles Sambalod

**Course:** IT313 — Mobile Programming

**Project:** TutorHub

## 21. License

See the LICENSE file for licensing information.