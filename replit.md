# TuneHeadz Music Review Application

## Overview
TuneHeadz is a full-stack music discovery and review platform where users can discover new music, rate albums, write reviews, sync streaming playlists, and create monthly music capsules. The application features user authentication, social interactions, dark/light mode themes, and integrations with streaming services for music enthusiasts.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client-side application is built with React and TypeScript, utilizing a modern component-based architecture:

- **React Router**: Uses Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management with optimistic updates and caching
- **UI Framework**: Radix UI components with shadcn/ui for consistent, accessible design system
- **Styling**: Tailwind CSS with custom CSS variables for theming support (light/dark modes)
- **Build Tool**: Vite for fast development and optimized production builds
- **Component Structure**: Organized into reusable UI components, pages, hooks, and utility functions

### Backend Architecture
The server-side follows an Express.js REST API pattern:

- **Web Framework**: Express.js with TypeScript for type safety
- **Authentication**: Replit OAuth integration with Passport.js for secure user authentication
- **Session Management**: Express sessions with PostgreSQL storage using connect-pg-simple
- **API Design**: RESTful endpoints organized by resource (albums, reviews, ratings, users, capsules)
- **Error Handling**: Centralized error middleware with proper HTTP status codes
- **Logging**: Custom request logging for API endpoints with performance metrics

### Database Design
PostgreSQL database with Drizzle ORM for type-safe database operations:

- **Schema**: Well-defined tables for users, artists, albums, songs, ratings, reviews, comments, likes, follows, and capsules
- **Relationships**: Proper foreign key constraints and joins between entities
- **Migration System**: Drizzle Kit for database schema migrations and version control
- **Connection**: Neon Database serverless PostgreSQL for scalable cloud database

### Data Models
Core entities include:
- **Users**: Profile information, authentication data, and user statistics
- **Music Catalog**: Artists, albums, and songs with metadata
- **User Interactions**: Ratings, reviews, comments, and social follows
- **Monthly Capsules**: Curated collections of albums organized by month/year
- **Social Features**: Likes on reviews and user following system

### Authentication & Authorization
- **OAuth Provider**: Replit authentication with OpenID Connect
- **Session Security**: Secure HTTP-only cookies with CSRF protection
- **User Management**: Automatic user creation/update on authentication
- **Authorization**: Route-level authentication checks and user-specific data access

## External Dependencies

### Core Framework Dependencies
- **React Ecosystem**: React 18, Vite, TypeScript for modern frontend development
- **Backend Runtime**: Node.js with Express.js and TypeScript compilation
- **Database**: PostgreSQL via Neon Database serverless platform
- **ORM**: Drizzle ORM with Drizzle Kit for migrations

### Authentication Services
- **Replit Auth**: OAuth integration using openid-client and Passport.js
- **Session Storage**: PostgreSQL-backed sessions via connect-pg-simple

### UI and Styling
- **Component Library**: Radix UI primitives for accessible components
- **Styling**: Tailwind CSS with PostCSS and Autoprefixer
- **Icons**: Lucide React for consistent iconography
- **Typography**: Google Fonts (DM Sans, Fira Code, Geist Mono, Architects Daughter)

### Development Tools
- **Build System**: Vite with React plugin and error overlay for development
- **Code Quality**: TypeScript for static type checking
- **Development Features**: Hot module replacement and source mapping

### Production Considerations
- **Deployment**: Configured for Replit hosting environment
- **Asset Handling**: Static file serving with proper caching headers
- **Environment Variables**: Secure configuration for database and authentication secrets