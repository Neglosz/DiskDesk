# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Recipe Hub is a React Native mobile application built with Expo. The app is designed for managing recipes and includes authentication screens (currently in development).

## Technology Stack

- **Framework**: Expo SDK ~54.0.12
- **React Native**: 0.81.4
- **React**: 19.1.0
- **Platform Support**: iOS, Android, Web
- **Architecture**: React Native New Architecture enabled (`newArchEnabled: true`)

## Development Commands

### Running the App
- `npm start` - Start Expo development server
- `npm run android` - Run on Android emulator/device
- `npm run ios` - Run on iOS simulator/device
- `npm run web` - Run in web browser

### Entry Point
- Main entry: `index.js` (uses `registerRootComponent` from Expo)
- App component: `App.js`

## Project Structure

```
recipe-hub/
├── src/
│   └── screens/           # Screen components
│       └── HomeScreen.js  # Initial landing/auth screen
├── assets/                # Images and static assets
│   ├── icon.png
│   ├── splash-icon.png
│   ├── adaptive-icon.png
│   └── favicon.png
├── App.js                 # Root component
├── index.js               # App entry point
└── app.json              # Expo configuration
```

## Code Architecture

### Current Implementation
- The app currently has a simple structure with one screen (`HomeScreen`)
- `App.js` serves as the root container component
- All screens are located in `src/screens/`
- The app appears to be in early development with a basic authentication UI

### Screen Components
- Screens should be placed in `src/screens/` directory
- Each screen is a default export functional component
- Screens are imported and rendered directly in `App.js` (navigation may be added later)

## Platform Configuration

### iOS
- iPad support enabled via `supportsTablet: true`

### Android
- Edge-to-edge display enabled
- Adaptive icon configured with white background

### Web
- Web platform supported with custom favicon
