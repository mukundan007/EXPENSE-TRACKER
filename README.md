Expense Tracker Mobile App

A modern, offline-first expense tracking application built with React, Tailwind CSS, Vite, and Capacitor for Android. Designed for students and everyday users, the app enables quick expense logging with custom spending categories, budget management, expense history, and a built-in roommate ledger for tracking shared expenses. All data is stored securely on the device without requiring an internet connection, cloud services, or user accounts, ensuring complete privacy while delivering a fast and lightweight user experience.

Tech Stack
React
Tailwind CSS
Vite
Capacitor
JavaScript
Getting Started
1. Clone the Repository
git clone https://github.com/your-username/expense-tracker.git
cd expense-tracker
2. Install Dependencies

Open the project in Visual Studio Code, launch the integrated terminal (Ctrl + ~), and install all required packages by running:

npm install
3. Run the Development Server

Start the development server to preview the application in your browser with live reloading:

npm run dev

The terminal will display a local development URL (typically http://localhost:5173). Open this URL in your browser to test the application. Any changes made to the source files inside the src folder will automatically reload in the browser.

Building for Android

After completing your development and testing in Visual Studio Code, follow these steps to generate the Android application.

Step 1: Build the Web Application

Create an optimized production build of the React application:

npm run build

This command compiles and optimizes all project files into the dist folder, preparing them for deployment.

Step 2: Sync with Capacitor

Copy the production build into the native Android project and synchronize any configuration changes:

npx cap sync android

Run this command every time you make changes and rebuild the application to ensure the latest version is available in the Android project.

Step 3: Open the Android Project

Launch the native Android project in Android Studio:

npx cap open android

Android Studio will open the generated Android project, allowing you to build, run, and debug the application on an emulator or a physical Android device.

Generate an APK

Inside Android Studio:

Wait for Gradle to finish syncing the project.
Navigate to Build → Generate App Bundles or APKs → Build APK(s).
Wait for the build process to complete successfully.
Click Locate in the notification popup to open the folder containing the generated app-debug.apk.
Transfer the APK to your Android device and install it. If prompted, enable installation from unknown sources.
Data Storage

The application follows an offline-first architecture where all expense records are stored locally on the device. No data is uploaded to external servers, and no account or internet connection is required. This ensures complete user privacy and allows the application to function entirely offline.

Note: Uninstalling the application permanently removes all locally stored data.

Use Cases
Daily personal expense tracking
Student budget management
Hostel and college expense management
Shared expense tracking with roommates
Offline financial record keeping
