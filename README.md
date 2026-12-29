TellTheBarber

A mobile appointment booking system for a single barber shop, with a customer app and an owner app for iOS and Android.

Features Customers

• Sign in with a phone number and SMS code • Select multiple services and see the total price update • Pick a date and an available time slot • View upcoming and past appointments • Cancel or reschedule appointments

Owner

• Add, edit and remove services (name, price, duration) • Set working hours and closed days

Bookings use Firestore transactions to prevent double booking.

Tech stack

• Expo and React Native • TypeScript • Firebase Authentication, Cloud Firestore and Cloud Functions • Jest • EAS Build

Getting started

Requirements

• Node.js (LTS) and npm • A Firebase project with phone authentication and Firestore enabled • Firebase CLI • An iOS or Android device or emulator

Setup

Clone the repository and open the project folder.
Install dependencies with npm install.
Add your Firebase configuration to the app.
Deploy the security rules and functions with firebase deploy --only firestore:rules,functions.
Start the app with npx expo start.
Phone authentication may need a development build instead of Expo Go, depending on the Firebase library used.

Testing

Run the unit tests with npm test. They cover the scheduling logic.

Out of scope

Online payments, push notifications, reviews and multiple barber shops.

Team

• Ahmad Albatran (20243692): backend, database, authentication, booking logic and security • Oways Belbaisi (20243700): customer and owner interfaces and navigation
