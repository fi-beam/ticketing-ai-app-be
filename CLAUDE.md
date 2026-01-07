# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a NestJS-based ticketing/task management system with AI-powered response suggestions using Anthropic Claude. The application uses PostgreSQL for data persistence, Redis for rate limiting, and TypeORM for database management.

## Development Commands

### Running the Application
```bash
npm run start:dev          # Development mode with hot reload
npm run start:debug        # Debug mode with inspector
npm run build              # Production build
npm run start:prod         # Run production build
```

### Database Operations
```bash
# Setup database (one-time)
createdb ticketing_system
npm run migration:run      # Run all pending migrations
npm run seed               # Seed database with sample data

# Development workflow
npm run migration:generate -- src/database/migrations/MigrationName
npm run migration:run      # Apply new migrations
npm run migration:revert   # Rollback last migration
```

### Testing & Quality
```bash
npm run test               # Run unit tests
npm run test:watch         # Watch mode for tests
npm run test:cov           # Test coverage report
npm run test:e2e           # End-to-end tests
npm run lint               # Lint and auto-fix
npm run format             # Format code with Prettier
```

## Architecture Overview

### Module Structure

The application follows NestJS modular architecture with clear separation of concerns:

```
src/
├── common/              # Shared utilities used across modules
│   ├── decorators/     # Custom decorators (@Roles, @CurrentUser, etc.)
│   ├── filters/        # Global exception filters
│   ├── guards/         # Authorization guards (RolesGuard)
│   ├── interceptors/   # Request/response interceptors (LoggingInterceptor)
│   └── interfaces/     # Shared interfaces (RequestWithUser, etc.)
├── config/             # Configuration modules (database.config.ts)
├── database/           # Database-specific files
│   ├── migrations/     # TypeORM migrations
│   ├── seeds/          # Database seed scripts
│   └── data-source.ts  # TypeORM DataSource for CLI operations
├── modules/            # Feature modules
│   ├── auth/          # Authentication (JWT, local strategy)
│   ├── users/         # User management
│   ├── tickets/       # Ticket CRUD and filtering
│   ├── ai/            # AI response suggestions
│   └── logs/          # Activity logging
├── app.module.ts      # Root module with global configuration
└── main.ts            # Application bootstrap and setup
```

### Key Architectural Patterns

#### 1. Interface + DTO Pattern (CRITICAL)

**Every module MUST follow this pattern:**
- **Interfaces** (`interfaces/*.interface.ts`): Used for type safety in services, business logic, and internal operations
- **DTOs** (`dto/*.dto.ts`): Used for API boundaries, Swagger documentation, and validation

Example:
```typescript
// Interface for internal type safety
export interface ITicket {
  id: string;
  title: string;
  status: TicketStatus;
  // ... other fields
}

// DTO for API documentation and validation
export class TicketResponseDto implements ITicket {
  @ApiProperty()
  id: string;

  @ApiProperty()
  title: string;

  @ApiProperty({ enum: TicketStatus })
  status: TicketStatus;
}
```

**Why this matters:**
- Services return interface types for flexibility
- Controllers use DTOs for Swagger documentation
- DTOs implement interfaces to ensure consistency
- Clear separation between API contract and internal types

See the existing `TYPES_DOCUMENTATION.md` for comprehensive examples.

#### 2. Role-Based Access Control (RBAC)

The application uses a custom guard-based RBAC system:

**Components:**
- `@Roles()` decorator: Define required roles at controller/method level
- `RolesGuard`: Validates user has required role
- `JwtAuthGuard`: Validates JWT token
- `@CurrentUser()` decorator: Injects authenticated user into route handlers

**Role hierarchy:**
- `admin`: Full system access
- `agent`: Can manage all tickets, use AI features
- `user`: Can only manage own tickets

**Usage pattern:**
```typescript
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.AGENT)
@Get()
async findAll(@CurrentUser() user: User) {
  // Only admins and agents can access
}
```

**Important files:**
- `src/common/decorators/roles.decorator.ts`: Role definitions and decorator
- `src/common/guards/roles.guard.ts`: Authorization logic
- `src/modules/auth/guards/jwt-auth.guard.ts`: JWT validation
- `src/modules/auth/strategies/jwt.strategy.ts`: JWT token decoding

#### 3. Global Configuration

**App-wide settings in `app.module.ts`:**
- Global exception filter (`AllExceptionsFilter`)
- Global logging interceptor (`LoggingInterceptor`)
- Rate limiting via `ThrottlerModule`
- TypeORM with async configuration
- ConfigModule for environment variables

**Bootstrap configuration in `main.ts`:**
- Helmet.js for security headers
- CORS with environment-based origins
- Global validation pipe with transformation
- Swagger/OpenAPI documentation at `/api/docs`
- Global API prefix: `/api`

#### 4. Database Layer

**TypeORM is configured in TWO places:**

1. **Application runtime** (`src/config/database.config.ts`):
   - Used by NestJS TypeOrmModule
   - Enables synchronize in development
   - Auto-discovers entities

2. **CLI operations** (`src/database/data-source.ts`):
   - Used by TypeORM CLI for migrations
   - Always has `synchronize: false`
   - Required for `npm run migration:*` commands

**Migration workflow:**
```bash
# 1. Modify entity files
# 2. Generate migration
npm run migration:generate -- src/database/migrations/AddFieldToTicket
# 3. Review generated migration in src/database/migrations/
# 4. Run migration
npm run migration:run
```

**Important:** Never run synchronize in production. Always use migrations.

#### 5. AI Integration

The AI service (`src/modules/ai/ai.service.ts`) integrates Anthropic Claude API:

**Architecture:**
- Lazy initialization: Only creates Anthropic client if API key is valid
- Graceful degradation: Can disable AI with `AI_ENABLED=false`
- Context-aware: Includes previous suggestions in prompts
- Async design: Does not block ticket operations

**System prompt pattern:**
The AI is configured as a "customer support assistant" with specific guidelines in the system prompt. When modifying AI behavior, update the `systemPrompt` in `suggestResponse()`.

**Response lifecycle:**
1. Agent requests suggestion via `/api/ai/suggest-response`
2. Service fetches ticket + previous responses
3. Builds prompt with context
4. Calls Claude API (model: `claude-sonnet-4-20250514`)
5. Saves response with status `DRAFT`
6. Agent can approve/reject via `/api/ai/responses/:id/approve`

#### 6. Activity Logging

**Automatic logging via interceptor:**
- `LoggingInterceptor` logs all HTTP requests (method, URL, status, timing)
- Activity logs stored in database for audit trail
- Logs include: action, resource, user, IP, user agent

**Manual logging in services:**
Use `LogsService` to create specific activity logs for important business events.

## TypeScript Rules & Type Safety (CRITICAL)

### Strict No-Any Policy

**NEVER use `any` type in this codebase.** 
This is a hard rule with no exceptions.

#### ❌ FORBIDDEN:
```typescript
// NEVER do this
function processData(data: any) { }
const result: any = await someFunction();
let value: any;
const config: any = { };

// NEVER use type assertions to any
const data = response as any;

// NEVER use any in generics
Promise<any>
Record<string, any>
Array<any>
```

#### ✅ REQUIRED Instead:

```typescript
// Use specific interfaces
interface ITicketData {
  id: string;
  title: string;
  status: TicketStatus;
}

function processData(data: ITicketData): void { }

// Use generic constraints
function processArray<T extends IBaseEntity>(items: T[]): T[] { }

// Use unknown for truly unknown types (then narrow)
function handleUnknown(data: unknown): void {
  if (typeof data === 'string') {
    // Now TypeScript knows it's a string
    console.log(data.toUpperCase());
  }
}

// Use Record with specific types
const statusMap: Record<string, TicketStatus> = { };

// Use proper generic types
Promise<ITicket>
Record<string, number>
Array<IUser>
```

### Required Interface Usage

**Every data structure MUST have an interface or type definition.**

#### Rule 1: Service Methods Must Declare Return Types

```typescript
// ❌ BAD - No return type
async findTicket(id: string) {
  return this.ticketRepository.findOne({ where: { id } });
}

// ✅ GOOD - Explicit interface return type
async findTicket(id: string): Promise<ITicket> {
  return this.ticketRepository.findOne({ where: { id } });
}

// ✅ GOOD - Explicit return type for arrays
async findAllTickets(): Promise<ITicket[]> {
  return this.ticketRepository.find();
}

// ✅ GOOD - Void for no return
async logActivity(action: string): Promise<void> {
  await this.logsRepository.save({ action });
}
```

#### Rule 2: Function Parameters Must Have Types

```typescript
// ❌ BAD - No parameter types
function calculateTotal(items) {
  return items.reduce((sum, item) => sum + item.price, 0);
}

// ✅ GOOD - Typed parameters
interface IItem {
  price: number;
  quantity: number;
}

function calculateTotal(items: IItem[]): number {
  return items.reduce((sum, item) => sum + item.price, 0);
}
```

#### Rule 3: Object Literals Must Use Interfaces

```typescript
// ❌ BAD - Inline object with no interface
function createUser(data: { name: string; email: string; role: string }) {
  // ...
}

// ✅ GOOD - Dedicated interface
interface ICreateUserData {
  name: string;
  email: string;
  role: UserRole;
}

function createUser(data: ICreateUserData): Promise<IUser> {
  // ...
}
```

#### Rule 4: Always Define Response Shapes

```typescript
// ❌ BAD - Returning raw queries without type
async getTicketStats() {
  return this.ticketRepository
    .createQueryBuilder('ticket')
    .select('COUNT(*)', 'count')
    .getRawOne();
}

// ✅ GOOD - Define interface for query result
interface ITicketStats {
  count: number;
  avgResolutionTime: number;
  byStatus: Record<TicketStatus, number>;
}

async getTicketStats(): Promise<ITicketStats> {
  const rawData = await this.ticketRepository
    .createQueryBuilder('ticket')
    .select('COUNT(*)', 'count')
    .getRawOne();

  return {
    count: parseInt(rawData.count),
    avgResolutionTime: 0,
    byStatus: {},
  };
}
```

### Handling External Libraries

When working with third-party libraries that don't have types:

```typescript
// ❌ NEVER suppress with any
const client: any = new ExternalLibrary();

// ✅ Create a minimal interface
interface IExternalClient {
  connect(): Promise<void>;
  query(sql: string): Promise<unknown>;
}

const client = new ExternalLibrary() as unknown as IExternalClient;

// ✅ Better: Create proper type declarations
// Create: src/types/external-library.d.ts
declare module 'external-library' {
  export class ExternalLibrary {
    connect(): Promise<void>;
    query(sql: string): Promise<unknown>;
  }
}
```

### Generic Type Parameters

Use descriptive generic names and always constrain them:

```typescript
// ❌ BAD - No constraint
function findById<T>(id: string): Promise<T> {
  // Too loose, T could be anything
}

// ✅ GOOD - Constrained generic
interface IBaseEntity {
  id: string;
  createdAt: Date;
}

function findById<T extends IBaseEntity>(id: string): Promise<T> {
  // T must have id and createdAt
}

// ✅ GOOD - Multiple constraints
function merge<T extends IBaseEntity, U extends Partial<T>>(
  entity: T,
  updates: U,
): T {
  return { ...entity, ...updates };
}
```

### Type Guards for Runtime Safety

Use type guards when dealing with unions or unknown types:

```typescript
// Define type guard functions
function isTicket(obj: unknown): obj is ITicket {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'id' in obj &&
    'title' in obj &&
    'status' in obj
  );
}

function isUser(obj: unknown): obj is IUser {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'id' in obj &&
    'email' in obj
  );
}

// Use in code
function processEntity(entity: unknown): void {
  if (isTicket(entity)) {
    // TypeScript knows entity is ITicket here
    console.log(entity.title);
  } else if (isUser(entity)) {
    // TypeScript knows entity is IUser here
    console.log(entity.email);
  }
}
```

### Enum Usage

Always use enums or string literal unions for fixed sets of values:

```typescript
// ✅ GOOD - Enum (already in use)
export enum UserRole {
  ADMIN = 'admin',
  AGENT = 'agent',
  USER = 'user',
}

// ✅ GOOD - String literal union (alternative)
export type TicketPriority = 'low' | 'medium' | 'high' | 'urgent';

// ❌ BAD - Plain strings
function setRole(role: string) { } // Too loose!

// ✅ GOOD - Typed
function setRole(role: UserRole): void { }
```

### Null and Undefined Handling

Be explicit about nullable values:

```typescript
// ✅ GOOD - Explicit null/undefined in interface
interface ITicket {
  id: string;
  title: string;
  assignedAgentId: string | null;  // Can be null
  resolvedAt: Date | null;         // Can be null
  description?: string;            // Optional (undefined)
}

// ✅ GOOD - Null checks
function getAgentName(ticket: ITicket): string | null {
  if (ticket.assignedAgentId === null) {
    return null;
  }
  return this.getAgent(ticket.assignedAgentId).name;
}

// ✅ GOOD - Optional chaining
const agentEmail = ticket.assignedAgent?.email ?? 'unassigned@example.com';
```

### Array and Object Typing

```typescript
// ❌ BAD - Untyped arrays/objects
const users = [];
const config = {};

// ✅ GOOD - Typed arrays
const users: IUser[] = [];
const userIds: string[] = [];

// ✅ GOOD - Typed objects
const config: IAppConfig = {
  apiUrl: 'http://localhost:3000',
  timeout: 5000,
};

// ✅ GOOD - Record for dynamic keys
const ticketsByStatus: Record<TicketStatus, ITicket[]> = {
  [TicketStatus.OPEN]: [],
  [TicketStatus.IN_PROGRESS]: [],
  [TicketStatus.RESOLVED]: [],
  [TicketStatus.CLOSED]: [],
};
```

### Async/Promise Typing

Always type Promise return values:

```typescript
// ❌ BAD - No Promise type
async function fetchUser(id: string) {
  return await this.userRepository.findOne({ where: { id } });
}

// ✅ GOOD - Explicit Promise type
async function fetchUser(id: string): Promise<IUser> {
  return await this.userRepository.findOne({ where: { id } });
}

// ✅ GOOD - Null case handled
async function fetchUser(id: string): Promise<IUser | null> {
  return await this.userRepository.findOne({ where: { id } });
}

// ✅ GOOD - Array of promises
async function fetchMultiple(ids: string[]): Promise<IUser[]> {
  return await Promise.all(ids.map(id => this.fetchUser(id)));
}
```

### TypeScript Compiler Checks

The following `tsconfig.json` settings are enforced:

```json
{
  "compilerOptions": {
    "strict": true,                // Enable all strict checks
    "noImplicitAny": true,         // Error on implied 'any'
    "strictNullChecks": true,      // Null/undefined must be explicit
    "strictFunctionTypes": true,   // Strict function type checking
    "noUnusedLocals": true,        // Error on unused variables
    "noUnusedParameters": true,    // Error on unused parameters
    "noImplicitReturns": true,     // All code paths must return
    "noFallthroughCasesInSwitch": true
  }
}
```

### When You Must Handle Truly Unknown Types

In rare cases where you receive truly unknown data (e.g., external API responses), use this pattern:

```typescript
// ✅ GOOD - Start with unknown, then validate
async function handleWebhook(payload: unknown): Promise<void> {
  // Validate structure
  if (!this.isValidWebhookPayload(payload)) {
    throw new BadRequestException('Invalid webhook payload');
  }

  // Now we can safely use it
  await this.processWebhook(payload);
}

private isValidWebhookPayload(payload: unknown): payload is IWebhookPayload {
  return (
    typeof payload === 'object' &&
    payload !== null &&
    'event' in payload &&
    'data' in payload
  );
}

private async processWebhook(payload: IWebhookPayload): Promise<void> {
  // Type-safe processing
}
```

### Summary: The Type Safety Checklist

Before committing code, verify:

- [ ] No `any` type used anywhere
- [ ] All function parameters have explicit types
- [ ] All function return types are declared
- [ ] All service methods return Promises with explicit types
- [ ] All interfaces are defined in `interfaces/*.interface.ts`
- [ ] All DTOs implement their corresponding interfaces
- [ ] Enums or string literal unions used for fixed value sets
- [ ] Null and undefined are explicitly typed when allowed
- [ ] Arrays and objects have type annotations
- [ ] Type guards used for runtime type checking when needed
- [ ] No TypeScript errors or warnings in `npm run build`

### Enforcement

- **Pre-commit**: `npm run lint` will catch many type issues
- **Build-time**: `npm run build` will fail on type errors
- **Code Review**: All PRs must pass type safety review

**Remember: TypeScript's type system is your friend. It catches bugs at compile time that would otherwise only appear at runtime. Always provide explicit types.**

## Environment Setup

### Required Environment Variables

Copy `.env.example` to `.env` and configure:

**Critical for development:**
```bash
DATABASE_NAME=ticketing_system
DATABASE_USER=postgres
DATABASE_PASSWORD=postgres
JWT_SECRET=<generate-strong-random-string>
JWT_REFRESH_SECRET=<generate-different-random-string>
ANTHROPIC_API_KEY=<your-api-key>
```

**Optional but recommended:**
```bash
NODE_ENV=development
AI_ENABLED=true  # Set to false to disable AI features
CORS_ORIGINS=http://localhost:3000,http://localhost:5173
```

### Database Setup

**PostgreSQL must be running before starting the app.**

```bash
# Create database
createdb ticketing_system

# Run migrations
npm run migration:run

# Seed with test data (creates users and tickets)
npm run seed
```

**Default seed users:**
- Admin: `admin@example.com` / `Admin123!`
- Agents: `agent1@example.com`, `agent2@example.com` / `Admin123!`
- Users: `user1@example.com`, `user2@example.com`, `user3@example.com` / `Admin123!`

## Development Workflow

### Adding a New Feature

Follow this pattern when adding new features:

1. **Create/update entity** in `modules/[module]/entities/`
2. **Generate migration**: `npm run migration:generate -- src/database/migrations/FeatureName`
3. **Create interfaces** in `modules/[module]/interfaces/`
4. **Create DTOs** in `modules/[module]/dto/` (must implement interfaces)
5. **Update service** with business logic (use interfaces for return types)
6. **Update controller** (use DTOs for Swagger, interfaces for logic)
7. **Run migration**: `npm run migration:run`

### Testing Workflow

```bash
# Watch mode during development
npm run test:watch

# Before committing
npm run lint
npm run test
npm run build

# Check coverage
npm run test:cov
```

### API Documentation

**Always access Swagger UI for API testing:**
```
http://localhost:3000/api/docs
```

**Key features:**
- All endpoints documented with @ApiOperation, @ApiResponse
- Bearer token authentication (click "Authorize" button)
- Try-it-out functionality for testing
- Schema definitions for all DTOs

## Common Patterns

### Pagination

**Standard pagination interface:**
```typescript
export interface IPaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
```

Used in tickets, users, and logs modules. Always return this structure for list endpoints.

### Error Handling

**Global exception filter** formats all errors consistently:
```json
{
  "statusCode": 400,
  "message": ["Error message"],
  "error": "Bad Request",
  "timestamp": "2024-01-07T10:30:00.000Z",
  "path": "/api/tickets"
}
```

**Use NestJS built-in exceptions:**
- `NotFoundException`: Resource not found
- `BadRequestException`: Invalid input
- `UnauthorizedException`: Auth failure
- `ForbiddenException`: Insufficient permissions
- `ServiceUnavailableException`: External service failure

### Authentication Flow

1. **Registration/Login** → Returns access token + refresh token
2. **Authenticated requests** → Include `Authorization: Bearer <access_token>`
3. **Token refresh** → Use refresh token to get new access token
4. **Logout** → Invalidate refresh token

**Token lifetimes:**
- Access token: 15 minutes
- Refresh token: 7 days

## Important Constraints

### TypeORM Entity Discovery

Entities must be named `*.entity.ts` and placed in `src/modules/*/entities/` to be auto-discovered.

### Validation

All input DTOs use `class-validator` decorators. The global `ValidationPipe` is configured with:
- `whitelist: true`: Strips unknown properties
- `forbidNonWhitelisted: true`: Throws error on unknown properties
- `transform: true`: Transforms payloads to DTO instances

### Rate Limiting

**Global limits:**
- 100 requests per 15 minutes per IP

**Auth endpoint limits:**
- 5 requests per 15 minutes per IP (login, register)

Configured via `RATE_LIMIT_*` environment variables.

## Debugging Tips

### TypeORM Query Logging

Set in `.env`:
```bash
NODE_ENV=development  # Enables query logging
```

### Debug Mode

```bash
npm run start:debug
```

Then attach debugger to `localhost:9229`.

### Common Issues

**"relation does not exist" errors:**
- Run migrations: `npm run migration:run`
- Check entity is properly decorated with `@Entity()`

**"Cannot find module" errors:**
- Check `tsconfig.json` paths
- Verify barrel exports in `index.ts` files

**AI service unavailable:**
- Check `ANTHROPIC_API_KEY` is set
- Verify `AI_ENABLED=true`
- Check API key is valid (not placeholder)

## Security Considerations

### Password Hashing

Passwords are hashed with bcrypt (10 salt rounds) before storage. Never store plaintext passwords.

### JWT Secrets

Use cryptographically strong random strings for `JWT_SECRET` and `JWT_REFRESH_SECRET`. Never commit secrets to version control.

### SQL Injection

TypeORM parameterized queries prevent SQL injection. Always use query builders or repository methods, never raw string concatenation.

### CORS

Configure `CORS_ORIGINS` to restrict allowed origins in production. Default allows localhost for development.

## Performance Notes

### Database Queries

- Use `relations` option to eager load related entities
- Avoid N+1 queries by using `leftJoinAndSelect`
- Use pagination for list endpoints (default: page=1, limit=10)

### AI Response Time

AI suggestions typically take 2-5 seconds due to external API call. This is intentional and acceptable for the use case.

### Logging Performance

`LoggingInterceptor` uses async logging and should not impact response times significantly.
