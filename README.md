# ReportHarvest

AI-powered portal automation platform that lets operations teams define tasks in plain English and automatically harvest reports from web portals on a schedule.

## Core Features

- **Zero-Knowledge Encryption**: AES-256-GCM encrypted credential vault
- **AI-Powered Automation**: Claude API for natural language task parsing
- **Browser Automation**: Playwright for portal navigation
- **Scheduled Execution**: Cron-based task scheduling
- **Multi-Tenant**: Organization-based access control with plan limits

## Architecture

This is a monorepo managed with pnpm workspaces:

```
reportharvest/
├── apps/
│   ├── backend/       # Express API (auth, CRUD, job enqueueing)
│   ├── frontend/      # React + Tailwind SPA
│   └── worker/        # BullMQ worker (Playwright + Claude execution)
├── packages/
│   ├── types/         # Shared TypeScript interfaces
│   ├── crypto/        # AES-256-GCM encryption utilities
│   ├── database/      # Prisma client + schema
│   └── config/        # Environment validation (Zod)
```

## Prerequisites

- Node.js >= 18.0.0
- pnpm >= 8.0.0
- Docker & Docker Compose
- PostgreSQL 15+
- Redis 7+

## Quick Start

1. **Install dependencies**:
   ```bash
   pnpm install
   ```

2. **Start infrastructure**:
   ```bash
   docker-compose up -d
   ```

3. **Setup environment**:
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Run database migrations**:
   ```bash
   pnpm db:migrate
   ```

5. **Start development servers**:
   ```bash
   pnpm dev
   ```

   This starts:
   - Backend API: http://localhost:4000
   - Frontend: http://localhost:3000
   - Worker: Background process

## Development

### Available Scripts

- `pnpm dev` - Start all apps in development mode
- `pnpm build` - Build all packages and apps
- `pnpm test` - Run all tests
- `pnpm lint` - Lint all packages
- `pnpm db:migrate` - Run database migrations
- `pnpm db:studio` - Open Prisma Studio

### Testing

```bash
# Run all tests
pnpm test

# Run tests for specific package
pnpm --filter @reportharvest/crypto test

# Run with coverage
pnpm test -- --coverage
```

## Security

ReportHarvest implements zero-knowledge encryption:

- User passwords derive encryption keys client-side via PBKDF2 (600k iterations)
- Portal credentials encrypted before transmission
- Server cannot decrypt credentials without user password
- Each portal has unique salt for additional entropy

## Tech Stack

- **Backend**: Node.js, Express, TypeScript
- **Frontend**: React, Vite, Tailwind CSS, Zustand
- **Database**: PostgreSQL, Prisma ORM
- **Queue**: BullMQ, Redis
- **Automation**: Playwright
- **AI**: Claude API (Anthropic)
- **Auth**: JWT with refresh tokens

## License

Proprietary - All rights reserved

## Support

For issues and questions, please contact support@reportharvest.com
