# TutorHub

Campus Peer Tutoring Application

IT313 - Mobile Programming Performance Innovative Task

University of Science and Technology of Southern Philippines  
Villanueva Campus

## Project Description

TutorHub is a mobile application designed to help students discover available peer tutoring sessions, book academic assistance, manage their schedules, and receive session reminders.

The application provides students with a convenient way to find tutors based on their academic needs. It also includes schedule conflict detection, GPS-based attendance verification, and a favorites system to improve the tutoring experience.

## Application Screenshots

| Login Page | Registration Page | Available Sessions Page |
| :---: | :---: | :---: |
| <img src="screenshots/login.png" width="250"> | <img src="screenshots/register.png" width="250"> | <img src="screenshots/sessions.png" width="250"> |

| Session Details Page | Book Session Page | My Bookings Page |
| :---: | :---: | :---: |
| <img src="screenshots/session-details.png" width="250"> | <img src="screenshots/book-session.png" width="250"> | <img src="screenshots/my-bookings.png" width="250"> |

| Booked Session Details Page | Successful GPS Check-in Page | Student Profile Page |
| :---: | :---: | :---: |
| <img src="screenshots/book-session%20(2).png" width="250"> | <img src="screenshots/check-in.png" width="250"> | <img src="screenshots/profile.png" width="250"> |

## Features

- User registration and login
- User authentication and logout
- Tutoring session browsing
- Search by subject or tutor
- Category filtering
- Session details
- Session booking and cancellation
- Booking form validation
- Schedule conflict detection
- Favorite tutoring sessions
- GPS-based check-in within 200 meters
- Local notification reminders
- Camera and gallery profile pictures
- Profile photo removal
- Persistent user preferences
- Account-specific bookings
- Automatic session restoration
- Pull-to-refresh functionality
- Loading, empty, and error states
- Error boundary with retry functionality
- Custom application icon and splash screen

## Technologies Used

| Technology | Purpose |
| --- | --- |
| React Native | Mobile application development |
| Expo | Application development and testing |
| TypeScript | Type-safe programming |
| Supabase | Database and authentication |
| React Navigation | Screen navigation |
| TanStack Query | Server state management and caching |
| Zustand | Shared application state management |
| AsyncStorage | Local persistent storage |
| Expo Image Picker | Camera and gallery integration |
| Expo Image Manipulator | Profile image cropping and compression |
| Expo Location | GPS-based location verification |
| Expo Notifications | Local session reminders |
| Expo Vector Icons | Application icons and interface elements |
| Jest | Automated testing |
| React Native Testing Library | Component and screen testing |
| Git | Version control |
| GitHub | Source code hosting |
| EAS Build | Android APK generation and distribution |

## Navigation Structure

TutorHub uses React Navigation with native stack navigation and bottom tab navigation.

The application restores the user's authentication session before displaying the appropriate screens.

### Authentication Stack

The authentication stack contains the screens available to users who have not signed in.

- LoginScreen
- RegisterScreen

After successful authentication, the application displays the main navigation screens.

### Bottom Tab Navigation

The application contains three main tabs.

| Screen | Purpose |
| --- | --- |
| Sessions | Displays available tutoring sessions, search functionality, category filters, and favorites |
| My Bookings | Displays the authenticated student's booked tutoring sessions |
| Profile | Displays account information, profile picture management, and logout functionality |

### Stack Navigation

Additional screens are available through stack navigation.

| Screen | Purpose |
| --- | --- |
| SessionDetailsScreen | Displays tutoring information, booking details, check-in, reminders, and cancellation options |
| BookSessionScreen | Displays the booking form and validates student information |

### Route Parameters

The application uses a numeric session ID to identify the selected tutoring session.

```typescript
SessionDetails: {
  sessionId: number;
};

BookSession: {
  sessionId: number;
};
```

Passing a session ID allows the application to retrieve the appropriate session information without passing the entire session object between screens.

## State Management

TutorHub uses different state management solutions depending on the type of information being handled.

### Supabase

Supabase serves as the backend of the application.

It manages:

- User registration
- User authentication
- Tutoring session records
- Student bookings
- Booking cancellation
- Check-in status
- Account-specific database records

Row Level Security (RLS) policies restrict students to accessing and managing their own booking records.

### TanStack Query

TanStack Query manages information retrieved from the Supabase database.

It handles:

- Fetching tutoring sessions
- Fetching student bookings
- Server data caching
- Loading states
- Error handling
- Data refreshing
- Query invalidation after booking changes

This allows the application to keep displayed information synchronized with the database.

### Zustand

Zustand manages shared application state.

The application uses two stores.

#### useFilterStore.ts

- Search query
- Selected category
- Favorite tutoring sessions
- Favorites filtering
- Resetting filters

#### useProfileStore.ts

- Profile photo management
- Saving profile pictures
- Restoring saved profile pictures
- Removing profile pictures
- Separate profile storage for each user

### AsyncStorage

AsyncStorage works together with Zustand's persist middleware to retain information after the application is closed and reopened.

The application uses versioned storage keys.

```text
tutorhub:filter:v1
tutorhub:profile:v1:<userId>
```

The following information is stored locally:

- Search text
- Selected category
- Favorite tutoring sessions
- Profile pictures

Profile pictures and favorites are separated by user ID.

### AuthContext

AuthContext manages the authenticated user's session and makes authentication information available throughout the application.

It determines whether the application displays the authentication screens or the protected application screens.

### Local Component State

React's useState hook manages temporary information within individual components.

Examples include:

- Email and password inputs
- Student ID and topic inputs
- Password visibility
- Validation messages
- Loading indicators
- Confirmation messages

## Schedule Conflict Detection

TutorHub includes a schedule conflict detection feature that helps students avoid booking overlapping tutoring sessions.

Before confirming a booking, the application compares the selected session with the student's existing bookings.

Two tutoring sessions conflict when:

- Both sessions occur on the same day.
- The selected session starts before the existing session ends.
- The selected session ends after the existing session starts.

The conflict detection logic is implemented in:

```text
src/utils/hasConflict.ts
```

### Example

| Subject | Day | Schedule |
| --- | --- | --- |
| Data Structures | Monday | 15:00 - 16:30 |
| Calculus 1 | Monday | 15:30 - 17:00 |

These sessions have overlapping schedules.

The application displays a Conflict badge on the Sessions screen and provides a warning before the student confirms the booking.

Students may still proceed using the Book Anyway option.

Sessions that end exactly when another session begins are not considered conflicting.

## Additional Feature

### Favorites System

TutorHub includes a Favorites System that allows students to save tutoring sessions they are interested in.

Students can tap the heart icon beside a tutoring session to add or remove it from their favorites.

The Favorites System includes:

- Adding favorite tutoring sessions
- Removing favorite tutoring sessions
- Viewing favorite sessions only
- Displaying the total number of favorites
- Saving favorites after application restart
- Maintaining separate favorites for each user

This feature helps students quickly access preferred tutoring sessions without repeatedly searching through the entire list.

## GPS-Based Check-in

TutorHub uses Expo Location to verify whether a student is within the allowed distance of the tutoring session.

The application retrieves the student's current GPS coordinates and compares them with the session coordinates stored in Supabase.

The distance is calculated using the Haversine formula.

The location calculation is implemented in:

```text
src/utils/distance.ts
```

### Check-in Rules

| Distance | Result |
| --- | --- |
| Less than 200 meters | Check-in allowed |
| Exactly 200 meters | Check-in allowed |
| More than 200 meters | Check-in denied |

When the check-in is successful, the booking record is updated in Supabase, and a Checked in badge appears in the application.

The application also handles denied location permissions and disabled location services.

### Testing Configuration

During application testing, all eight tutoring sessions were configured with a shared demonstration location to verify GPS check-in functionality.

The 200-meter distance requirement remains unchanged.

The demonstration coordinates should be replaced with the verified locations of the respective tutoring rooms before actual campus deployment.

## Local Notification Reminders

TutorHub uses Expo Notifications to provide local reminders for booked tutoring sessions.

Students can select the Remind Me button from a booked session.

The application requests notification permission when needed and schedules a local notification containing the subject and room information.

Students can also cancel a scheduled reminder.

A short notification delay is used for demonstration and testing purposes.

## Performance Optimization

The application uses React performance optimization techniques to reduce unnecessary rendering.

| Optimization | Purpose |
| --- | --- |
| React.memo | Reduces unnecessary SessionCard rendering when props remain unchanged |
| useCallback | Maintains stable function references between renders |
| useMemo | Avoids repeating calculations when dependencies remain unchanged |
| FlatList | Efficiently displays tutoring session lists |
| TanStack Query | Reduces unnecessary server requests through caching |

## Error Handling

TutorHub provides error handling for different application scenarios.

- Invalid login credentials
- Registration validation errors
- Invalid booking information
- Failed database requests
- Internet connection problems
- Denied device permissions
- Disabled location services
- GPS check-in outside the allowed distance
- Unexpected component rendering errors

An Error Boundary is implemented to display a fallback interface when an unexpected rendering error occurs.

The user can select Try Again to attempt recovery.

## Installation and Setup

### Requirements

- Node.js
- npm
- Git
- Expo Go
- Supabase account
- Android device or emulator
- Expo account for EAS Build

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

### Environment Configuration

Create a `.env` file in the project root directory based on `.env.example`.

Add the following environment variables:

```env
EXPO_PUBLIC_SUPABASE_URL=your-supabase-url
EXPO_PUBLIC_SUPABASE_KEY=your-supabase-publishable-key
```

Replace the example values with the corresponding Supabase project URL and publishable key.

The `.env` file must be excluded from version control.

Never include a Supabase service-role key in the mobile application.

### Database Configuration

1. Create a Supabase project.
2. Open the Supabase SQL Editor.
3. Review and execute the SQL statements in `supabase/schema.sql`.
4. Configure the authentication settings.
5. Verify the Row Level Security policies.
6. Confirm that the tutoring sessions are available in the database.

### Run the Application

```bash
npx expo start
```

To start the application with a cleared development cache:

```bash
npx expo start -c
```

Scan the generated QR code using Expo Go.

A physical Android device is recommended for testing GPS, camera access, and notification functionality.

## Demo Account

A dedicated demonstration account can be provided to the instructor privately for application testing.

Users may also create a new student account through the Registration page.

For account-isolation testing, two separate student accounts can be used to verify that each account displays only its own bookings and saved favorites.

## Automated Testing

TutorHub uses Jest and React Native Testing Library to verify application functionality.

### Run All Tests

```bash
npm test -- --runInBand
```

### TypeScript Verification

```bash
npx tsc --noEmit
```

### Expo Project Verification

```bash
npx expo-doctor
```

### Test Coverage

| Test File | Purpose |
| --- | --- |
| distance.test.ts | Verifies distance calculation |
| filterSessions.test.ts | Verifies tutoring session filtering |
| hasConflict.test.ts | Verifies schedule conflict detection |
| SessionCard.test.tsx | Verifies booking and conflict badges |
| SessionsScreen.test.tsx | Verifies session loading and error handling |
| ErrorBoundary.test.tsx | Verifies fallback rendering and recovery |

### Test Results

| Verification | Result |
| --- | --- |
| Test suites | 6 passed |
| Automated tests | 12 passed |
| Failed tests | 0 |
| TypeScript errors | 0 |
| Expo Doctor checks | 20/20 passed |

### Conflict Detection Test Cases

- Overlapping schedules
- Sessions with touching schedules
- Sessions on different days
- Empty booking list

## Debugging Experience

### Problem: Blank Registration Screen After Profile Integration

One of the most challenging problems encountered during the development of TutorHub occurred while integrating Zustand persistence into the student profile feature.

The application successfully opened and allowed existing users to log in. However, selecting the Register button displayed a blank screen instead of the registration form.

The problem was difficult to identify because the application compiled successfully, TypeScript reported no errors, and all 12 automated tests passed.

### 1. Reproduce

The problem was reproduced through the following steps:

1. Open the TutorHub application.
2. Navigate to the Login screen.
3. Select the Register button.
4. Observe that the registration form does not appear.
5. Repeat the same process using Expo Go.

The same blank screen appeared in both the installed Android APK and Expo Go.

### 2. Locate

The LoginScreen and AuthStack files were inspected to verify that the navigation route was configured correctly.

The Login screen contained the following navigation command:

```typescript
navigation.navigate('Register');
```

The authentication navigator also contained the correct Register route.

The following PowerShell command was then used to inspect the default component exported by the registration file:

```powershell
Select-String -Path src/screens/RegisterScreen.tsx -Pattern "export default function"
```

The terminal returned the following result:

```text
export default function ProfileScreen()
```

This revealed that the ProfileScreen implementation had accidentally been placed inside RegisterScreen.tsx.

The Git commit history was also inspected using:

```bash
git log --oneline -- src/screens/RegisterScreen.tsx
```

### 3. Explain

The profile component contained an authentication condition that checked whether a user session existed.

```typescript
const { session } = useAuth();

if (!session) {
  return null;
}
```

Since users accessing the Registration screen were not authenticated, the component returned null.

As a result, the application displayed a blank screen without producing a visible runtime error.

TypeScript did not detect the problem because the file still exported a valid React component.

The automated tests also passed because the existing test suites did not specifically verify the navigation flow from Login to Registration.

### 4. Fix

The updated profile implementation was transferred to its correct file.

```text
src/screens/ProfileScreen.tsx
```

The original registration implementation was then recovered from Git history using the previous working revision.

```bash
git restore --source="a0c40fb~1" -- src/screens/RegisterScreen.tsx
```

After restoring the registration file, the default component was verified again.

```typescript
export default function RegisterScreen({
  navigation,
}: Props) {
```

The ProfileScreen implementation was also checked to confirm that it correctly used the Zustand profile store.

The following commands were executed to verify the application:

```bash
npx tsc --noEmit
```

```bash
npm test -- --runInBand
```

```bash
npx expo start -c
```

The registration form successfully appeared again in Expo Go, and all 12 automated tests continued to pass.

### Lessons Learned

This debugging experience highlighted the importance of:

- Checking the correct file before replacing existing code
- Maintaining meaningful Git commits
- Using Git history to recover previous working implementations
- Testing individual navigation routes
- Performing manual application testing alongside automated testing
- Adding regression tests for previously encountered problems

A future improvement would be to add an automated navigation test that verifies the Registration screen opens correctly from the Login screen.

## Android APK

### Application Information

| Property | Value |
| --- | --- |
| Application Name | TutorHub |
| Version | 1.0.1 |
| Android Version Code | 2 |
| Android Package | com.sambalod.tutorhub |
| Platform | Android |
| Build Service | Expo Application Services |
| Build Profile | Preview |
| Build Format | APK |

### Build Configuration

The application uses three EAS build profiles.

| Profile | Purpose |
| --- | --- |
| Development | Development and debugging |
| Preview | Internal Android APK distribution |
| Production | Android App Bundle generation |

### Build Command

```bash
eas build --platform android --profile preview
```

### APK Download

[View TutorHub Android Preview Builds](https://expo.dev/accounts/jsambalod139/projects/tutorhub-sambalod/builds)

## Developer

**Jon Charles Sambalod**
IT313 - Mobile Programming

## GitHub Repository

[IT313_Sambalod_JonCharles_TutorHub](https://github.com/jsambalod139/IT313_Sambalod_JonCharles_TutorHub)

## Video Demonstration

https://drive.google.com/drive/folders/17VK88I7kwpfX8ZrdjclhGajXv0HZD6MS?usp=sharing