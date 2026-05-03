 SafeNav Application

SafeNav is a comprehensive travel planning and safety companion application built with Next.js. It helps users plan their trips by generating personalized itineraries, providing destination-specific safety alerts, and recommending trusted local services.

## Features

- **Personalized Itinerary Generation**: Create custom travel plans based on destination, duration, budget, and personal interests.
- **Safety Alerts**: Stay informed with localized safety warnings, common scams, and situational advice for your destination.
- **Trusted Services**: Discover verified local services including accommodations, guided tours, and transportation.
- **Interactive Maps**: Visualize your trip and key locations using integrated Leaflet maps.
- **Dashboard & Analytics**: Track your travel stats and trip history.
- **Secure Authentication**: Built-in user authentication with session management.

## Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS, Framer Motion (Animations)
- **Icons**: Lucide React
- **Maps**: Leaflet & React-Leaflet
- **Data Visualization**: Recharts
- **Database**: SQLite (using native `node:sqlite`)
- **Authentication**: Custom session-based auth with SHA-256 password hashing

## Project Structure

- `src/app/`: Next.js App Router pages and API routes (including authentication endpoints)
- `src/lib/`: Core application logic, including the `db.ts` SQLite database wrapper, data models, and itinerary generation algorithms
- `data/`: Contains the SQLite database file (`safenav.db`)
- `public/`: Static assets and images

## Getting Started

### Prerequisites

- Node.js (version 20 or higher recommended)
- npm, yarn, pnpm, or bun

### Installation

1. Navigate to the project directory:
   ```bash
   cd safenav-app
   ```

2. Install the dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) with your browser to see the application.

### Demo Account

You can explore the application using the built-in demo account:

- **Email**: `demo@safenav.app`
- **Password**: `demo123`

## Database

SafeNav uses the native Node.js SQLite implementation. The database is stored locally in `data/safenav.db`. The core database logic, schemas, and data seed templates for destination profiles are located in `src/lib/db.ts`.
