import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1704654000000 implements MigrationInterface {
  name = 'InitialSchema1704654000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create users table
    await queryRunner.query(`
      CREATE TYPE user_role_enum AS ENUM ('admin', 'agent', 'user');

      CREATE TABLE users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email VARCHAR NOT NULL UNIQUE,
        password VARCHAR NOT NULL,
        name VARCHAR NOT NULL,
        role user_role_enum NOT NULL DEFAULT 'user',
        "isActive" BOOLEAN NOT NULL DEFAULT true,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now()
      );

      CREATE INDEX idx_users_email ON users(email);
    `);

    // Create tickets table
    await queryRunner.query(`
      CREATE TYPE ticket_status_enum AS ENUM ('open', 'in_progress', 'resolved', 'closed');
      CREATE TYPE ticket_priority_enum AS ENUM ('low', 'medium', 'high', 'urgent');

      CREATE TABLE tickets (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        title VARCHAR NOT NULL,
        description TEXT NOT NULL,
        status ticket_status_enum NOT NULL DEFAULT 'open',
        priority ticket_priority_enum NOT NULL DEFAULT 'medium',
        "userId" UUID NOT NULL,
        "assignedAgentId" UUID,
        "resolvedAt" TIMESTAMP,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        FOREIGN KEY ("userId") REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY ("assignedAgentId") REFERENCES users(id) ON DELETE SET NULL
      );

      CREATE INDEX idx_tickets_userId ON tickets("userId");
      CREATE INDEX idx_tickets_assignedAgentId ON tickets("assignedAgentId");
      CREATE INDEX idx_tickets_status ON tickets(status);
    `);

    // Create ai_responses table
    await queryRunner.query(`
      CREATE TYPE ai_response_status_enum AS ENUM ('draft', 'approved', 'rejected');

      CREATE TABLE ai_responses (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "ticketId" UUID NOT NULL,
        suggestion TEXT NOT NULL,
        status ai_response_status_enum NOT NULL DEFAULT 'draft',
        confidence DECIMAL(3, 2) NOT NULL DEFAULT 0,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "approvedAt" TIMESTAMP,
        FOREIGN KEY ("ticketId") REFERENCES tickets(id) ON DELETE CASCADE
      );
    `);

    // Create activity_logs table
    await queryRunner.query(`
      CREATE TABLE activity_logs (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "userId" UUID,
        action VARCHAR NOT NULL,
        resource VARCHAR NOT NULL,
        details JSONB,
        "ipAddress" VARCHAR,
        "userAgent" VARCHAR,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        FOREIGN KEY ("userId") REFERENCES users(id) ON DELETE SET NULL
      );

      CREATE INDEX idx_activity_logs_createdAt ON activity_logs("createdAt");
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE activity_logs`);
    await queryRunner.query(`DROP TABLE ai_responses`);
    await queryRunner.query(`DROP TYPE ai_response_status_enum`);
    await queryRunner.query(`DROP TABLE tickets`);
    await queryRunner.query(`DROP TYPE ticket_status_enum`);
    await queryRunner.query(`DROP TYPE ticket_priority_enum`);
    await queryRunner.query(`DROP TABLE users`);
    await queryRunner.query(`DROP TYPE user_role_enum`);
  }
}
