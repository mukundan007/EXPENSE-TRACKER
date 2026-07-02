Markdown
# Expense Tracker Mobile App

This is a lightweight, offline-first native Android application built using React, Tailwind CSS, and Capacitor. It is designed to track daily routine expenditures instantly without any internet connection, ensuring 100% data privacy by keeping your logs securely sandboxed right on your phone's internal storage layers. 

The application is optimized for quick, on-the-go student routine inputs, featuring dedicated quick-select categories for breakfast splits (Mess vs. Canteen spending), budget tracking, and a built-in roommate ledger system to manage shared outstanding dues without relying on third-party cloud spreadsheets.

## Complete Step-by-Step Project Setup

### 1. Project Initialization
We started by creating a fresh web project using Vite with a React template and installing the base packages:

```bash
npm create vite@latest . -- --template react
npm install
2. Installing Tailwind CSS
To handle our dark-mode styling and UI layout, we installed Tailwind CSS and its required peers, then initialized the configuration files:

Bash
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
(Note: We updated the tailwind.config.js file to include our source paths and enabled dark mode configurations).

3. Installing Core UI and Animation Libraries
Next, we added the specific dependencies required for our responsive layouts, modern engineering icons, and typing animation hooks:

Bash
npm install lucide-react react-simple-typewriter framer-motion
4. Writing and Testing Your Code
We modified our core application code and logic files inside the src folder. To preview configurations live in a local browser window while making edits, we run the local development server:

Bash
npm run dev
5. Integrating Capacitor for Mobile Support
To transform our web app into a mobile application, we installed Capacitor Core and its CLI tool, initialized our native app profile, and added the Android platform layer:

Bash
# Install Capacitor core packages
npm install @capacitor/core @capacitor/cli

# Initialize the project profile configuration
npx cap init

# Install and add the Android platform package
npm install @capacitor/android
npx cap add android
6. Build and Sync to Android
Whenever changes are finalized inside VS Code, we compile our production-ready web assets and inject them directly into our native Android wrapper:

Bash
npm run build
npx cap sync android
7. Compiling inside Android Studio
To launch our native container inside Android Studio directly from the terminal, we use:

Bash
npx cap open android
8. Generating the Installable APK
Inside Android Studio, we navigate to the top menu bar and select Build > Generate App Bundle(s) / APK(s) > Build APK(s). Once Gradle finishes compiling the project, click the Locate link inside the bottom-right popup notification to grab your native, installable app-debug.apk file.

Data Notice
Because this application relies strictly on secure local sandboxing (data/data/com.tracker.app/) to guarantee complete user privacy, there are no external cloud servers or databases backing up your entries. If you uninstall the application from your phone, all your recorded expenditure history will be permanently cleared. Ensure you keep the application installed throughout the entire duration of your tracking cycle.
