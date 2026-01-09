# ModBot Dashboard

## Overview

ModBot is a Discord moderation bot with a web-based dashboard for managing server settings and viewing moderation logs. The application consists of a Discord.js bot that handles moderation commands (ban, kick, timeout, warn, nickname changes) and a React-based dashboard that allows server administrators to configure protection features and review moderation history.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight router)
- **State Management**: TanStack Query for server state
- **Styling**: Tailwind CSS with shadcn/ui component library
- **Animations**: Framer Motion for transitions
- **Build Tool**: Vite

The frontend follows a page-based structure with shared components. Pages include Dashboard, Logs, and Settings. The UI uses a Discord-inspired dark theme with custom CSS variables defined in `client/src/index.css`.

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript (ESM modules)
- **API Style**: REST endpoints defined in `shared/routes.ts`
- **Bot Framework**: Discord.js v14

The server handles both the API for the dashboard and runs the Discord bot. Routes are registered in `server/routes.ts` and follow a pattern where path definitions are shared between client and server via `@shared/routes`.

### Data Layer
- **ORM**: Drizzle ORM
- **Database**: PostgreSQL
- **Schema Location**: `shared/schema.ts`
- **Migrations**: Managed via `drizzle-kit push`

Database tables include:
- `bot_settings`: Per-guild configuration (anti-link, anti-nuke, anti-swear, prefix)
- `moderation_logs`: Audit trail of moderation actions
- `command_aliases`: Custom command shortcuts per guild

### Code Sharing
The `shared/` directory contains code used by both frontend and backend:
- `schema.ts`: Database schema and Zod validation schemas
- `routes.ts`: API endpoint definitions with type-safe path builders

### Build System
- Development: `tsx` for running TypeScript directly
- Production: Custom build script using esbuild for server, Vite for client
- Output: Server bundle in `dist/index.cjs`, client assets in `dist/public`

## External Dependencies

### Discord Integration
- **Discord.js**: Bot framework for handling slash commands and moderation actions
- **Environment Variable**: `DISCORD_BOT_TOKEN` required for bot authentication

### Database
- **PostgreSQL**: Primary data store
- **Environment Variable**: `DATABASE_URL` required for database connection
- **Connection**: Uses `pg` Pool with Drizzle ORM

### UI Components
- **shadcn/ui**: Pre-built accessible components based on Radix UI primitives
- **Configuration**: `components.json` defines component paths and styling preferences
- **Icon Library**: Lucide React for consistent iconography

### Development Tools
- **Replit Plugins**: Runtime error overlay, cartographer, and dev banner for Replit environment
- **TypeScript**: Strict mode enabled with path aliases (`@/` for client, `@shared/` for shared code)