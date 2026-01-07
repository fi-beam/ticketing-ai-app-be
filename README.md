# Ticketing System API with AI Integration

A production-ready backend API for a ticketing/task management system with AI-assisted response generation using Anthropic Claude. Built with NestJS, PostgreSQL, and TypeORM.

## Features

- **JWT Authentication** with refresh tokens
- **Role-based Access Control** (Admin, Agent, User)
- **Ticket Management** with filtering, sorting, and pagination
- **AI-Powered Response Suggestions** using Anthropic Claude API
- **Activity Logging** for audit trails
- **Rate Limiting** for API protection
- **Swagger/OpenAPI Documentation**
- **TypeORM Migrations** for database schema management
- **Comprehensive Security** (Helmet, CORS, input validation)

## Tech Stack

- **Framework**: NestJS (TypeScript)
- **Database**: PostgreSQL with TypeORM
- **Cache/Queue**: Redis (for rate limiting)
- **Authentication**: JWT with Passport
- **API Documentation**: Swagger/OpenAPI
- **Validation**: class-validator and class-transformer
- **AI Integration**: Anthropic Claude API

## Prerequisites

- Node.js 18+
- PostgreSQL 13+
- Redis 6+
- npm or yarn

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd ticketing-ai-app-be
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` and update the following variables:
- `DATABASE_*`: PostgreSQL connection details
- `REDIS_*`: Redis connection details
- `JWT_SECRET` and `JWT_REFRESH_SECRET`: Strong random strings
- `ANTHROPIC_API_KEY`: Your Anthropic API key

## Database Setup

1. Create PostgreSQL database:
```bash
createdb ticketing_system
```

2. Run migrations:
```bash
npm run migration:run
```

3. Seed the database with sample data:
```bash
npm run seed
```

This will create:
- 1 admin user (admin@example.com / Admin123!)
- 2 agent users (agent1@example.com, agent2@example.com / Admin123!)
- 3 regular users (user1@example.com, user2@example.com, user3@example.com / Admin123!)
- 10 sample tickets with various statuses

## Running the Application

### Development
```bash
npm run start:dev
```

### Production
```bash
npm run build
npm run start:prod
```

The API will be available at `http://localhost:3000/api`

## API Documentation

Interactive API documentation is available at:
```
http://localhost:3000/api/docs
```

## API Endpoints Overview

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - User login (returns access + refresh tokens)
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - User logout

### Users
- `GET /api/users/me` - Get current user profile
- `PATCH /api/users/me` - Update own profile
- `GET /api/users` - List all users (admin only)
- `PATCH /api/users/:id/role` - Change user role (admin only)
- `PATCH /api/users/:id/status` - Activate/deactivate user (admin only)

### Tickets
- `POST /api/tickets` - Create new ticket
- `GET /api/tickets` - List tickets (filtered by role)
- `GET /api/tickets/:id` - Get single ticket details
- `PATCH /api/tickets/:id` - Update ticket (status, priority)
- `PATCH /api/tickets/:id/assign` - Assign ticket to agent

### AI Integration
- `POST /api/ai/suggest-response` - Generate AI response for ticket (agents/admins only)
- `GET /api/ai/responses/:ticketId` - Get AI response history
- `PATCH /api/ai/responses/:id/approve` - Mark AI response as approved/rejected

### Activity Logs
- `GET /api/logs` - List activity logs (admin only)
- `GET /api/logs/stats` - Get log statistics (admin only)

## User Roles

- **Admin**: Full access to all resources
- **Agent**: Can view all tickets, assign tickets, and use AI features
- **User**: Can only view and create their own tickets

## Database Schema

### Users Table
- `id` (UUID, Primary Key)
- `email` (String, Unique)
- `password` (String, Hashed)
- `name` (String)
- `role` (Enum: admin, agent, user)
- `isActive` (Boolean)
- `createdAt` (Timestamp)
- `updatedAt` (Timestamp)

### Tickets Table
- `id` (UUID, Primary Key)
- `title` (String)
- `description` (Text)
- `status` (Enum: open, in_progress, resolved, closed)
- `priority` (Enum: low, medium, high, urgent)
- `userId` (UUID, Foreign Key → users.id)
- `assignedAgentId` (UUID, Foreign Key → users.id, Nullable)
- `resolvedAt` (Timestamp, Nullable)
- `createdAt` (Timestamp)
- `updatedAt` (Timestamp)

### AI Responses Table
- `id` (UUID, Primary Key)
- `ticketId` (UUID, Foreign Key → tickets.id)
- `suggestion` (Text)
- `status` (Enum: draft, approved, rejected)
- `confidence` (Decimal)
- `createdAt` (Timestamp)
- `approvedAt` (Timestamp, Nullable)

### Activity Logs Table
- `id` (UUID, Primary Key)
- `userId` (UUID, Foreign Key → users.id, Nullable)
- `action` (String)
- `resource` (String)
- `details` (JSONB, Nullable)
- `ipAddress` (String, Nullable)
- `userAgent` (String, Nullable)
- `createdAt` (Timestamp)

## Database ERD

```
┌─────────────────┐
│     Users       │
├─────────────────┤
│ id (PK)         │
│ email           │
│ password        │
│ name            │
│ role            │
│ isActive        │
│ createdAt       │
│ updatedAt       │
└────────┬────────┘
         │
         │ 1:N
         │
┌────────▼────────┐         ┌─────────────────┐
│    Tickets      │────────▶│  AI Responses   │
├─────────────────┤   1:N   ├─────────────────┤
│ id (PK)         │         │ id (PK)         │
│ title           │         │ ticketId (FK)   │
│ description     │         │ suggestion      │
│ status          │         │ status          │
│ priority        │         │ confidence      │
│ userId (FK)     │         │ createdAt       │
│ assignedAgentId │         │ approvedAt      │
│ resolvedAt      │         └─────────────────┘
│ createdAt       │
│ updatedAt       │
└─────────────────┘
         │
         │ N:1
         │
┌────────▼────────┐
│ Activity Logs   │
├─────────────────┤
│ id (PK)         │
│ userId (FK)     │
│ action          │
│ resource        │
│ details         │
│ ipAddress       │
│ userAgent       │
│ createdAt       │
└─────────────────┘
```

## Security Features

- **Helmet.js** for security headers
- **CORS** with configurable origins
- **Rate Limiting**:
  - Global: 100 requests per 15 minutes
  - Auth endpoints: 5 requests per 15 minutes
- **Input Validation** on all endpoints
- **SQL Injection Prevention** via parameterized queries
- **Password Hashing** with bcrypt (10 salt rounds)
- **JWT Token Expiration**: Access tokens (15m), Refresh tokens (7d)

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Application environment | development |
| `PORT` | Server port | 3000 |
| `DATABASE_HOST` | PostgreSQL host | localhost |
| `DATABASE_PORT` | PostgreSQL port | 5432 |
| `DATABASE_USER` | PostgreSQL user | postgres |
| `DATABASE_PASSWORD` | PostgreSQL password | postgres |
| `DATABASE_NAME` | PostgreSQL database name | ticketing_system |
| `REDIS_HOST` | Redis host | localhost |
| `REDIS_PORT` | Redis port | 6379 |
| `JWT_SECRET` | JWT secret key | (required) |
| `JWT_EXPIRES_IN` | JWT expiration time | 15m |
| `JWT_REFRESH_SECRET` | JWT refresh secret key | (required) |
| `JWT_REFRESH_EXPIRES_IN` | JWT refresh expiration | 7d |
| `ANTHROPIC_API_KEY` | Anthropic API key | (required for AI features) |
| `AI_ENABLED` | Enable/disable AI features | true |
| `CORS_ORIGINS` | Allowed CORS origins | http://localhost:3000 |
| `RATE_LIMIT_TTL` | Rate limit window (seconds) | 900 |
| `RATE_LIMIT_LIMIT` | Rate limit max requests | 100 |

## Database Migrations

### Generate a new migration
```bash
npm run migration:generate -- src/database/migrations/MigrationName
```

### Run pending migrations
```bash
npm run migration:run
```

### Revert last migration
```bash
npm run migration:revert
```

## Testing

### Unit tests
```bash
npm run test
```

### E2E tests
```bash
npm run test:e2e
```

### Test coverage
```bash
npm run test:cov
```

## Project Structure

```
src/
├── common/                  # Shared utilities
│   ├── decorators/         # Custom decorators
│   ├── filters/            # Exception filters
│   ├── guards/             # Auth guards
│   ├── interceptors/       # Request interceptors
│   └── dto/                # Common DTOs
├── config/                  # Configuration files
├── database/               # Database related files
│   ├── migrations/         # TypeORM migrations
│   └── seeds/              # Seed scripts
├── modules/                # Feature modules
│   ├── auth/               # Authentication
│   ├── users/              # User management
│   ├── tickets/            # Ticket management
│   ├── ai/                 # AI integration
│   └── logs/               # Activity logging
├── app.module.ts           # Root module
└── main.ts                 # Application entry point
```

## Performance Considerations

- API response time < 300ms for standard CRUD operations
- AI suggestion endpoint < 5 seconds (including AI API call)
- Database connection pooling enabled
- Async activity logging (non-blocking)

## AI Integration Details

The system uses Anthropic's Claude API (claude-sonnet-4-20250514 model) to generate professional, empathetic responses to customer support tickets.

### How it works:
1. Agent/Admin requests AI suggestion for a ticket
2. System builds a prompt with ticket context and previous suggestions
3. Claude generates a response
4. Response is saved with draft status
5. Agent can approve, reject, or modify the suggestion

### System Prompt:
The AI is configured as a "helpful customer support assistant" focused on:
- Understanding customer issues
- Providing clear, actionable solutions
- Being professional and empathetic
- Keeping responses concise but complete

## TypeScript Types & Interfaces

The application includes comprehensive TypeScript interfaces and response DTOs for all API endpoints:

- **20+ interfaces** covering all entities and responses
- **Full type safety** throughout the codebase
- **Swagger integration** with all DTOs
- **Generic pagination types** for reusability

See [TYPES_DOCUMENTATION.md](./TYPES_DOCUMENTATION.md) for complete details on:
- All interfaces and DTOs
- Usage examples
- Type structure for each module
- Best practices

## Error Handling

All errors return a consistent format:
```json
{
  "statusCode": 400,
  "message": ["Error description"],
  "error": "Bad Request",
  "timestamp": "2024-01-07T10:30:00.000Z",
  "path": "/api/tickets"
}
```

## Additional Documentation

- **README.md** - Main documentation (this file)
- **QUICKSTART.md** - 5-minute setup guide
- **PROJECT_SUMMARY.md** - Project overview and statistics
- **TYPES_DOCUMENTATION.md** - TypeScript interfaces and DTOs reference

## License

UNLICENSED
