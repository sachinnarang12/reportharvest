# Getting Started with ReportHarvest

This guide will help you set up and run ReportHarvest locally.

## Prerequisites

Ensure you have the following installed:

- **Node.js** >= 18.0.0 ([Download](https://nodejs.org/))
- **pnpm** >= 8.0.0 (Install: `npm install -g pnpm`)
- **Docker** and **Docker Compose** ([Download](https://www.docker.com/))

## Step 1: Clone and Install Dependencies

```bash
# Navigate to the project directory
cd reportharvest

# Install all dependencies
pnpm install
```

This will install dependencies for all packages and apps in the monorepo.

## Step 2: Start Infrastructure Services

Start PostgreSQL and Redis using Docker Compose:

```bash
docker-compose up -d
```

Verify services are running:

```bash
docker-compose ps
```

You should see both `reportharvest-postgres` and `reportharvest-redis` running.

## Step 3: Configure Environment Variables

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

**CRITICAL: Update the following values in `.env`:**

### Required Changes

1. **JWT Secrets** (Generate random strings):
```bash
# Linux/Mac
openssl rand -base64 32

# Or use any secure random string generator
```

Update:
- `JWT_SECRET`
- `JWT_REFRESH_SECRET`
- `SESSION_SECRET`

2. **Encryption Master Salt** (NEVER CHANGE AFTER FIRST DEPLOYMENT):
```bash
# Generate a 64-character hex string
openssl rand -hex 32
```

Update:
- `ENCRYPTION_MASTER_SALT`

3. **Claude API Key**:
- Get your API key from [Anthropic Console](https://console.anthropic.com/)
- Update `CLAUDE_API_KEY`

4. **Email SMTP Credentials** (Optional for now):
- For Gmail, use an [App Password](https://support.google.com/accounts/answer/185833)
- Update `SMTP_USER` and `SMTP_PASS`

### Example `.env` (with placeholders)

```env
# Database
DATABASE_URL=postgresql://reportharvest:reportharvest@localhost:5432/reportharvest

# Redis
REDIS_URL=redis://localhost:6379

# Authentication (CHANGE THESE!)
JWT_SECRET=your-generated-secret-here-min-32-chars
JWT_REFRESH_SECRET=your-generated-secret-here-min-32-chars
SESSION_SECRET=your-generated-secret-here-min-32-chars

# Encryption (CRITICAL - GENERATE AND NEVER CHANGE!)
ENCRYPTION_MASTER_SALT=your-64-char-hex-string-here

# Claude API
CLAUDE_API_KEY=sk-ant-api03-your-key-here
CLAUDE_MODEL=claude-3-5-sonnet-20241022

# Email (Optional - update later)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Storage
STORAGE_TYPE=local
STORAGE_PATH=./storage

# URLs
FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://localhost:4000

# Playwright
PLAYWRIGHT_BROWSER_COUNT=5
PLAYWRIGHT_HEADLESS=true
```

## Step 4: Setup Database

Build the database package and run migrations:

```bash
# Build packages first
pnpm --filter @reportharvest/database build

# Generate Prisma client
pnpm --filter @reportharvest/database db:generate

# Run migrations
pnpm --filter @reportharvest/database db:migrate

# Seed database with demo data
pnpm --filter @reportharvest/database db:seed
```

## Step 5: Build Packages

Build all shared packages:

```bash
pnpm --filter './packages/*' build
```

This builds:
- `@reportharvest/types`
- `@reportharvest/crypto`
- `@reportharvest/database`
- `@reportharvest/config`

## Step 6: Start Development Servers

Open **three terminal windows** and run:

### Terminal 1: Backend API
```bash
pnpm --filter @reportharvest/backend dev
```

### Terminal 2: Frontend
```bash
pnpm --filter @reportharvest/frontend dev
```

### Terminal 3: Worker
```bash
pnpm --filter @reportharvest/worker dev
```

## Step 7: Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:4000
- **API Health Check**: http://localhost:4000/health

## Step 8: Login with Demo Credentials

Use the seeded demo accounts:

**Admin Account:**
- Email: `admin@reportharvest.com`
- Password: `Admin123!@#`

**User Account:**
- Email: `user@reportharvest.com`
- Password: `User123!@#`

## Development Workflow

### Running Tests

```bash
# Test crypto package (100% coverage required)
pnpm --filter @reportharvest/crypto test:coverage

# Test all packages
pnpm test
```

### Database Management

```bash
# Open Prisma Studio (database GUI)
pnpm db:studio

# Create a new migration
pnpm --filter @reportharvest/database db:migrate

# Reset database (WARNING: deletes all data)
pnpm --filter @reportharvest/database db:reset
```

### Linting and Type Checking

```bash
# Type check all packages
pnpm type-check

# Lint all packages
pnpm lint
```

### Building for Production

```bash
# Build everything
pnpm build

# Build specific app
pnpm --filter @reportharvest/backend build
```

## Troubleshooting

### Port Already in Use

If ports 3000, 4000, 5432, or 6379 are in use:

1. **Find the process**:
```bash
# Linux/Mac
lsof -i :4000

# Windows
netstat -ano | findstr :4000
```

2. **Kill the process** or change ports in `.env`

### Database Connection Failed

1. Ensure Docker containers are running:
```bash
docker-compose ps
```

2. Check PostgreSQL logs:
```bash
docker-compose logs postgres
```

3. Verify DATABASE_URL in `.env` matches the Docker service

### Redis Connection Failed

1. Check Redis is running:
```bash
docker-compose logs redis
```

2. Test Redis connection:
```bash
redis-cli ping
# Should return: PONG
```

### Prisma Client Not Generated

If you see "Cannot find module '@prisma/client'":

```bash
pnpm --filter @reportharvest/database db:generate
```

### TypeScript Errors

1. Ensure packages are built:
```bash
pnpm --filter './packages/*' build
```

2. Restart TypeScript server in your IDE

## Next Steps

Once the application is running:

1. ✅ **Explore the UI** - Navigate through the pages
2. ✅ **Test Authentication** - Register a new user
3. ✅ **Add a Portal** - Store encrypted credentials
4. ✅ **Create a Task** - Write plain English instructions
5. ✅ **Schedule Execution** - Set up a cron schedule
6. ✅ **Monitor Runs** - View execution history

## Additional Resources

- [Prisma Documentation](https://www.prisma.io/docs)
- [Playwright Documentation](https://playwright.dev/)
- [Claude API Documentation](https://docs.anthropic.com/)
- [BullMQ Documentation](https://docs.bullmq.io/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

## Support

For issues or questions:
- Check the project README
- Review the implementation plan
- Open an issue on GitHub (if applicable)

---

**Happy Automating! 🚀**
