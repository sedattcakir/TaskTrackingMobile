# Task Tracking Mobile

[![CI](https://github.com/sedattcakir/TaskTrackingMobile/actions/workflows/ci.yml/badge.svg)](https://github.com/sedattcakir/TaskTrackingMobile/actions/workflows/ci.yml)
![React Native 0.85](https://img.shields.io/badge/React%20Native-0.85-20232A?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)

The mobile version of my [Task Tracking System](https://github.com/sedattcakir/TaskTrackingSystem), built with React Native, TypeScript and Firebase. Admins manage tasks, projects and users; staff follow the tasks assigned to them and update their status.

The user interface is in Turkish.

| Admin: sign-in and main screens | Staff: updating a task |
|:---:|:---:|
| <img src="docs/images/mobile-overview.gif" width="300" alt="An admin signs in and opens the tasks, projects, users and activity log screens"> | <img src="docs/images/mobile-status.gif" width="300" alt="A staff member opens a task and changes its status"> |

<sub>Recorded from the app's own screens running in a phone-sized browser window with sample data.</sub>

**Contents:** [Features](#features) · [Tech stack](#tech-stack) · [Getting started](#getting-started) · [Project structure](#project-structure) · [Authorization](#authorization) · [Tests](#tests)

## Features

- Email and password sign-in with **Admin** and **Staff** roles
- **Admin:** create and edit tasks, add projects and users, view the activity log
- **Staff:** view assigned tasks and update their status
- Access rules enforced on the server, not only in the interface

## Tech stack

| Area | Technologies |
|---|---|
| App | React Native 0.85, React 19, TypeScript |
| Navigation and forms | React Navigation, React Hook Form |
| Backend | Firebase Authentication, Cloud Firestore, Cloud Functions |
| Testing and CI | Jest, Firestore Emulator, GitHub Actions |

## Getting started

These steps set up the app on Android with your own Firebase project. Firebase is not configured for iOS yet.

### Prerequisites

- [Node.js](https://nodejs.org) 22.11 or later
- [React Native environment for Android](https://reactnative.dev/docs/set-up-your-environment): JDK, Android Studio and an emulator or a phone with USB debugging
- A [Firebase](https://console.firebase.google.com) project. Deploying Cloud Functions requires the Blaze (pay-as-you-go) plan.

### Installation

1. **Clone the repository and install the dependencies**

   ```bash
   git clone https://github.com/sedattcakir/TaskTrackingMobile.git
   cd TaskTrackingMobile
   npm install
   npm install --prefix functions
   ```

2. **Prepare Firebase**

   In the Firebase console:

   - Enable **Authentication → Email/Password**.
   - Create a **Cloud Firestore** database.
   - Add an Android app with the package name `com.tasktrackingmobile`, download its `google-services.json` and use it to replace the file in `android/app/`.

3. **Point the app to your function**

   In `src/services/userService.ts`, replace the project ID in the `createUserByAdmin` address with your own:

   ```
   https://us-central1-<project-id>.cloudfunctions.net/createUserByAdmin
   ```

4. **Deploy the security rules and the function**

   ```bash
   npx firebase-tools login
   npx firebase-tools deploy --only firestore:rules,functions --project <project-id>
   ```

   This replaces any Firestore rules already published in that project.

5. **Create the first admin**

   - In **Authentication**, add a user with an email and password, then copy the user's UID.
   - In **Firestore**, create the document `users/<UID>` with these fields:

   | Field | Type | Value |
   |---|---|---|
   | `name` | string | The admin's name |
   | `email` | string | The same email address |
   | `role` | string | `Admin` |

6. **Run the app**

   Start Metro:

   ```bash
   npm start
   ```

   Then, in a second terminal, with an emulator running or a phone connected:

   ```bash
   npm run android
   ```

Sign in with the admin account from step 5. You can add other users from the app.

## Project structure

```
src/
  context/      Session state
  navigation/   Screens and role-based tabs
  screens/      App screens
  services/     Firebase operations
  theme/        Shared colours and styles
functions/      Cloud Functions
rules-tests/    Firestore rules tests
```

## Authorization

- [`firestore.rules`](firestore.rules): staff can read only the tasks assigned to them and can change only their status. Projects, users and tasks are managed by admins. The activity log is read-only in the app.
- [`functions/index.js`](functions/index.js): verifies the session token and the admin role before creating a user.

## Tests

```bash
# Unit tests
npm test

# Firestore rules tests (requires Java 21)
cd rules-tests
npm ci
npm test
```

GitHub Actions runs both on every pull request, together with a TypeScript check.

## Related project

[TaskTrackingSystem](https://github.com/sedattcakir/TaskTrackingSystem): the web version, built with ASP.NET Core and SQL Server.

## Author

**Sedat Enes Çakır** · [Portfolio](https://sedattcakir.github.io) · [LinkedIn](https://www.linkedin.com/in/sedatenescakir) · [GitHub](https://github.com/sedattcakir)
