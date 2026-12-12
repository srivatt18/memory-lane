# Memory Lane

**Final HCI Project**

Memory Lane is a mobile-first cognitive wellness prototype for adults. It brings short brain games and guided relaxation into one place, with optional daily meditation reminders and a personalized profile.

**Walkthrough video:** [Memory Lane demo](https://youtu.be/RiqmRGu_dj4)

## 1. Project Overview & Final UI Functionality

Memory Lane supports three primary user tasks:

1. **Personalize an account:** Create an account through the guided onboarding flow, optionally skip preference questions, and save profile details and wellness preferences.
2. **Practice cognitive activities:** Choose Sudoku, Word Search, Crossword, or Trivia from Brain Games. Sudoku, Crossword, and Trivia offer difficulty selection; Trivia also offers categories.
3. **Relax and build a routine:** Select a bundled audio track, follow an animated breathing exercise, and optionally schedule a daily meditation notification.

The app's main areas are:

- **Welcome, onboarding, and account:** Sign up with a name, email, and password, then answer optional questions about age range, cognitive wellness, stress, responsibilities, preferred audio, and preferred games. Email and password validation appears inline. Existing users can sign in.
- **Home dashboard:** Launch Brain Games or Meditation. A persistent bottom navigation bar links to Home, Games, Relax, and Profile.
- **Brain Games:** Sudoku, Word Search, Crossword, and Trivia. Instructions are shown before Sudoku, Word Search, and Crossword. Games provide in-session feedback; Sudoku and Crossword puzzles are obtained from an API, while Trivia questions are bundled with the app.
- **Relaxation audio:** Choose Ambient, Classical, Nature, or Lo-Fi audio and start a guided breathing session. The audio files are bundled in the project.
- **Profile and account settings:** Update personal details, ratings, audio/game preferences, and daily meditation reminder settings. Profile edits are persisted to Supabase and cached locally on the device.
- **Reminders:** Enable or disable a local daily **meditation** notification and choose its time. This is not a medication reminder feature.

### Final UI revisions

The final version includes the following notable UI and interaction improvements:

- Reworked the Profile page into account and preference sections, with Supabase persistence and local profile caching.
- Added Skip controls for optional onboarding preference questions.
- Added inline email-format and minimum-password-length validation, and an option to edit the email at the final onboarding step.
- Refined the Home dashboard into separate Brain Games and Meditation launch cards, with persistent bottom navigation.
- Added game instructions and difficulty selection for supported games; Trivia also supports category selection.
- Improved reminder time entry and validation. Invalid hour/minute values produce a warning instead of being saved; saved values are normalized to a 12-hour time with AM/PM.
- Refined navigation/back controls, notification setup, and layout spacing across screens.

## 2. System, Device & Compatibility Requirements

### Target platforms

- **Primary:** iOS and Android phones, using Expo Go or a compatible simulator/emulator.
- **Optional preview:** Web through Expo's React Native Web support (`npm run web`). The web layout is constrained to a phone-like frame.
- The app is portrait-oriented. The Expo config enables iPad support, but the interface is designed primarily for a phone-sized viewport.

### Software prerequisites

- **Node.js:** Install a current Node.js LTS release with npm. This repository does not pin a Node.js minimum in `package.json`.
- **Package manager:** npm. A `package-lock.json` is included.
- **Expo:** The project uses Expo SDK `~58.0.19`, Expo Router `~58.0.26`, and React Native `0.88.0`. The local Expo CLI is invoked through `npx expo`; a separate global Expo CLI install is not required.
- **Mobile preview:** Install the Expo Go app on the iOS or Android device and use an Expo Go release compatible with this project's SDK. A computer and device on the same network are normally sufficient. Some physical iOS setups require signing in to the same Expo account in Expo Go and the CLI.
- **Backend:** A working Supabase project is needed for account registration/sign-in and cloud profile persistence. Apply the included SQL migrations when using a new Supabase project.
- **Game APIs:** API Ninjas is required for Sudoku generation; APIVerve is required for Word Search generation. Crossword can use a built-in fallback puzzle if APIVerve is unavailable. Trivia requires no external API.
- **Audio:** No separate audio service is needed; tracks are included under `assets/meditation-music/`.

The repository does not declare explicit minimum iOS or Android OS versions, and it does not contain checked-in `ios/` or `android/` native projects. Use an OS version supported by the compatible Expo Go release / SDK 58. Expo Go is sufficient for the normal preview workflow; Xcode and Android Studio are only needed if you choose to run a native simulator/emulator or build a native app. No native project generation is required for the steps below.

For browser preview, use a current evergreen browser. Exact browser minimum versions are not declared. Browser preview is useful for the main UI, but it does not provide the native daily-notification experience.

## 3. Step-by-Step Installation & Setup

### A. Get the project and install dependencies

For a Git clone:

```bash
git clone https://github.com/srivatt18/memory-lane.git
cd memory-lane
npm install
```

If you received a ZIP archive instead, extract it, open a terminal in the extracted `memory-lane` directory, and run `npm install`.

### B. Configure environment variables

Create a local `.env` file from the example:

```bash
cp .env.example .env
```

On Windows PowerShell, use:

```powershell
Copy-Item .env.example .env
```

Edit `.env` and add credentials for the services you will use. The file should follow this format; replace each placeholder with values from your own project or values shared securely by the course team:

```dotenv
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-or-publishable-key
EXPO_PUBLIC_API_NINJAS_KEY=your-api-ninjas-key
EXPO_PUBLIC_APIVERVE_KEY=your-apiverve-key
```

Do not commit `.env` or paste real credentials into this README. `.env` is ignored by Git. Expo inlines `EXPO_PUBLIC_` values into the client bundle, so these values must not be privileged server secrets; use appropriately scoped client/API keys.

The app currently has fallback Supabase connection settings in its source. For reproducible setup and grading, set the Supabase URL and public client key explicitly in `.env`, especially if using a different Supabase project. Do not copy credentials from source control into public documentation.

### C. Prepare Supabase (for a new or separate backend)

1. Create a Supabase project and copy its project URL and public anon/publishable client key into `.env`.
2. In the Supabase SQL Editor, run the migration files in chronological order:
   - `supabase/migrations/20261113234700_create_profiles.sql`
   - `supabase/migrations/20261207000000_profile_onboarding_defaults.sql`
3. In Supabase Authentication settings, choose the email-confirmation behavior appropriate for your test project. If confirmation is enabled, make sure test users can receive and open the confirmation email.
4. Save `.env` and restart the Expo development server if it was already running.

The migrations create the `profiles` table, its user-scoped row-level security policies, and the auth-user profile synchronization trigger.

### D. Start the app

For iOS or Android Expo Go:

```bash
npx expo start
```

Open Expo Go on the device and scan the QR code displayed by Expo. Keep the computer and device on the same Wi-Fi network. If the network blocks local device connections, try:

```bash
npx expo start --tunnel
```

### Running on Android

- **Android phone:** Install Expo Go, start the project with `npx expo start`, then scan the terminal QR code from Expo Go. If asked, allow notification permission to test daily meditation reminders.
- **Android emulator:** Install Android Studio and its Android SDK, start an emulator, then run `npm run android` from the project directory.
- **Android SDK/build download:** The team-provided Android SDK download is also linked on the presentation slides and [available here](https://cometmail-my.sharepoint.com/:u:/g/personal/sxt220128_utdallas_edu/IQC2ADBlFS6tT4umsjS6R5guAboOb_acJHoIGVg3Lx6J9II?xsdata=MDV8MDJ8U3JpVmFyc2hhLlZhdHRpa3V0aUBVVERhbGxhcy5lZHV8ZTQ1ZDZjNTY2N2NkNDE2OGYyNGEwOGRmNTdkZjRlYzF8OGQyODFkMWQ5YzRkNGJmN2IxNmUwMzJkMTVkZTlmNmN8MHwwfDYzOTMyNjI4ODc0MTgyMDEyNnxVbmtub3dufFRXRnBiR1pzYjNkOGV5SkZpWEIwZVUxaGNHa2lPblJ5ZFdVc0lsWWlPaUl3TGpBdU1EQXdNQ0lzSWlBaU9pSlhhVzR6TWlJc0lrRk9Jam9pVFdGcGJDSXNJbGRVSWpveWZRPT18MHx8fA%3d%3d&sdata=OStMSWVxeTdrWlRKN1pEWDV3R3BKeXBlREZ6NG4vMTMwUDExaXRRQ3E4az0%3d). Use the download only if Expo Go or the emulator workflow is unsuitable.

**Android testing disclaimer:** The project team does not have Android devices, so we have not independently verified the Android build on physical hardware. If the linked Android SDK/build or Expo Go setup does not work, please contact a team member to arrange an in-person demonstration.

Optional launch commands:

```bash
npm run ios      # Open in an available iOS simulator
npm run android  # Open in an available Android emulator
npm run web      # Start a browser preview
```

The simulator/emulator commands require the corresponding native development tools. They are not required when testing with Expo Go on a physical phone.

## 4. Operating Instructions & Test User Credentials

### Test user credentials

There are **no hardcoded demo/test email addresses or passwords** in the project. Create a test user from the app:

1. On the Welcome screen, select **Signup**.
2. Enter a name, a valid email address that you can access, and a password of at least six characters.
3. Complete or skip the optional preference questions, then submit the form.
4. If the Supabase project requires email confirmation, open the confirmation message before signing in again.

For a pre-provisioned class/demo backend, use test credentials shared separately by the course team. Do not expect a reusable username/password to be present in this repository. To sign in to an existing account, choose **Login** and enter its registered email and password.

### Suggested feature walkthrough

1. **Register and validate onboarding**
   - Try submitting an empty name, an invalid email, and a password shorter than six characters to see the required-field and inline validation feedback.
   - Complete the account fields. On the optional preference steps, select answers or use **Skip** where available.
   - Choose whether to enable the daily meditation reminder. If enabled, set a time and allow notifications when prompted on the device.
2. **Explore Home and navigation**
   - From Home, open **Brain Games** or **Meditation**.
   - Use the bottom bar to move between Home, Games, Relax, and Profile.
3. **Try the games**
   - Open **Games** and choose Sudoku, Word Search, Crossword, or Trivia.
   - Follow the intro instructions where shown. Try selecting a difficulty in Sudoku or Crossword; for Trivia, choose a category and difficulty, then answer questions and review the result.
   - Sudoku and Word Search need their respective API keys and internet access. Crossword can display its bundled fallback puzzle when its API is unavailable.
4. **Try relaxation audio**
   - Open **Relax**, select Ambient, Classical, Nature, or Lo-Fi, then start the session.
   - Follow the on-screen breathing animation and select **Stop** or navigate back to end the session.
5. **Edit Profile and test reminders**
   - Open **Profile**, edit the name, age range, ratings, or audio/game preferences, then select **Save Changes**.
   - Enable/disable the daily meditation reminder, enter a valid time, and save. Try an out-of-range hour or minute to see the validation warning.
   - On iOS/Android, grant notification permission to verify a scheduled local reminder. Web preview reports that reminders are available in the mobile app only.
6. **Sign out and return**
   - Sign out from the Home screen. Sign back in with the account you registered and verify that the saved profile is restored.

## 5. Known Limitations

- **No medication reminders:** The reminder feature schedules a daily meditation notification only. Medication schedules, doses, adherence tracking, and medication alerts are not implemented.
- **Device-local notifications:** Meditation reminders are scheduled locally on the current iOS/Android device. They are not push notifications from a server and do not synchronize as active schedules across devices. The app needs notification permission; operating-system settings, battery policies, or focus modes can affect delivery. Web does not schedule these reminders.
- **No preset account:** A grader must register a user or use credentials supplied separately by the course team. Email confirmation behavior depends on the configured Supabase project.
- **Backend availability:** Registration, login, and cloud profile persistence require a reachable Supabase backend. Profile data is also cached in AsyncStorage on the device, but this cache is not a substitute for backend account access or cross-device synchronization.
- **External game APIs:** Sudoku generation requires a valid API Ninjas key and network access. Word Search generation requires a valid APIVerve key and network access. API quota, account status, or connectivity may prevent those games from loading. Crossword falls back to one built-in puzzle when its service is missing or unavailable; its API-generated puzzles are cached only in memory for the current app session.
- **Bundled / fixed game content:** Trivia questions are bundled static content (Geography, World History, and Science), not fetched or updated from a service. Word Search uses a fixed themed word list. Game progress and scores are not saved to the user profile.
- **Audio scope:** Meditation tracks are bundled assets, so they do not require streaming, but the selection is limited to the four included soundscapes. Device audio/ringer settings may affect playback audibility.
- **No declared deployment OS minimum:** `app.json` does not set explicit minimum iOS or Android OS versions. Compatibility is bounded by the installed Expo SDK/Expo Go runtime rather than a separately documented deployment target.
- **Small navigation styling quirk:** On the Profile screen, the current bottom-navigation path matching incorrectly marks Relax as active instead of highlighting Profile.
- **Prototype scope:** Memory Lane is an HCI course prototype for cognitive wellness activities. It is not a medical device and does not provide diagnosis, treatment, or clinical guidance.

## Technology Summary

- React Native and TypeScript
- Expo SDK 58 and Expo Router
- Supabase Auth and Postgres profile storage
- AsyncStorage for local session/profile persistence
- Expo Audio and local audio assets
- Expo Notifications for local device reminders
- API Ninjas (Sudoku) and APIVerve (Word Search and Crossword)

