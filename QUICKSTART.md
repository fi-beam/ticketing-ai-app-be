# Quick Start Guide

Get the ticketing system up and running in 5 minutes!

## Prerequisites Check

```bash
node --version  # Should be 18+
psql --version  # PostgreSQL 13+
redis-cli --version  # Redis 6+
```

## Setup Steps

### 1. Install Dependencies
```bash
npm install
```

### 2. Start PostgreSQL
If using Homebrew on macOS:
```bash
brew services start postgresql
```

If using Docker:
```bash
docker run --name ticketing-postgres -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres:15
```

### 3. Start Redis
If using Homebrew on macOS:
```bash
brew services start redis
```

If using Docker:
```bash
docker run --name ticketing-redis -p 6379:6379 -d redis:7
```

### 4. Create Database
```bash
createdb ticketing_system
```

Or using psql:
```bash
psql -U postgres -c "CREATE DATABASE ticketing_system;"
```

### 5. Configure Environment
The `.env` file is already configured with default values. Update if needed:
```bash
# Edit .env file
# IMPORTANT: Add your Anthropic API key for AI features
ANTHROPIC_API_KEY=your-api-key-here
```

### 6. Run Migrations
```bash
npm run migration:run
```

### 7. Seed Database
```bash
npm run seed
```

### 8. Start the Application
```bash
npm run start:dev
```

## Access the Application

- **API**: http://localhost:3000/api
- **API Documentation**: http://localhost:3000/api/docs

## Test Accounts

All passwords: `Admin123!`

| Email | Role | Description |
|-------|------|-------------|
| admin@example.com | Admin | Full access |
| agent1@example.com | Agent | Can view all tickets, use AI |
| agent2@example.com | Agent | Can view all tickets, use AI |
| user1@example.com | User | Can only see own tickets |
| user2@example.com | User | Can only see own tickets |
| user3@example.com | User | Can only see own tickets |

## Quick API Test

### 1. Login as Admin
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "Admin123!"
  }'
```

Save the `accessToken` from the response.

### 2. Get All Tickets
```bash
curl -X GET http://localhost:3000/api/tickets \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### 3. Generate AI Response (Agent/Admin only)
```bash
curl -X POST http://localhost:3000/api/ai/suggest-response \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "ticketId": "TICKET_ID_FROM_ABOVE"
  }'
```

## Common Issues

### Database Connection Error
- Ensure PostgreSQL is running: `pg_isready`
- Check credentials in `.env`

### Redis Connection Error
- Ensure Redis is running: `redis-cli ping` (should return PONG)
- Check Redis port in `.env`

### Migration Error
- Drop and recreate database:
  ```bash
  dropdb ticketing_system
  createdb ticketing_system
  npm run migration:run
  ```

### Port Already in Use
- Change PORT in `.env` to another port (e.g., 3001)

## Next Steps

1. Explore the API documentation at http://localhost:3000/api/docs
2. Try different user roles by logging in with different test accounts
3. Create tickets and test the AI response generation
4. Check the activity logs as admin to see system events

## Development Commands

```bash
# Start in development mode (hot reload)
npm run start:dev

# Build for production
npm run build

# Start production server
npm run start:prod

# Run tests
npm run test

# Generate a new migration
npm run migration:generate -- src/database/migrations/MigrationName

# Revert last migration
npm run migration:revert
```

## Need Help?

Check the full README.md for detailed documentation and troubleshooting.
