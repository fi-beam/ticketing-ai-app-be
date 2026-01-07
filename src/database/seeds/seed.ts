import { AppDataSource } from '../data-source';
import { User } from '../../modules/users/entities/user.entity';
import { Ticket, TicketStatus, TicketPriority } from '../../modules/tickets/entities/ticket.entity';
import { UserRole } from '../../common/decorators/roles.decorator';
import * as bcrypt from 'bcrypt';

async function seed() {
  try {
    await AppDataSource.initialize();
    console.log('Data Source initialized');

    const userRepository = AppDataSource.getRepository(User);
    const ticketRepository = AppDataSource.getRepository(Ticket);

    // Clear existing data
    await ticketRepository.delete({});
    await userRepository.delete({});
    console.log('Cleared existing data');

    // Create users
    const hashedPassword = await bcrypt.hash('Admin123!', 10);

    const admin = userRepository.create({
      email: 'admin@example.com',
      password: hashedPassword,
      name: 'Admin User',
      role: UserRole.ADMIN,
      isActive: true,
    });
    await userRepository.save(admin);
    console.log('Created admin user');

    const agent1 = userRepository.create({
      email: 'agent1@example.com',
      password: hashedPassword,
      name: 'Alice Agent',
      role: UserRole.AGENT,
      isActive: true,
    });
    await userRepository.save(agent1);

    const agent2 = userRepository.create({
      email: 'agent2@example.com',
      password: hashedPassword,
      name: 'Bob Agent',
      role: UserRole.AGENT,
      isActive: true,
    });
    await userRepository.save(agent2);
    console.log('Created agent users');

    const user1 = userRepository.create({
      email: 'user1@example.com',
      password: hashedPassword,
      name: 'John Doe',
      role: UserRole.USER,
      isActive: true,
    });
    await userRepository.save(user1);

    const user2 = userRepository.create({
      email: 'user2@example.com',
      password: hashedPassword,
      name: 'Jane Smith',
      role: UserRole.USER,
      isActive: true,
    });
    await userRepository.save(user2);

    const user3 = userRepository.create({
      email: 'user3@example.com',
      password: hashedPassword,
      name: 'Mike Johnson',
      role: UserRole.USER,
      isActive: true,
    });
    await userRepository.save(user3);
    console.log('Created regular users');

    // Create sample tickets
    const ticketsData = [
      {
        title: 'Unable to login to my account',
        description: 'I keep getting an "invalid credentials" error when trying to login with my correct password.',
        status: TicketStatus.OPEN,
        priority: TicketPriority.HIGH,
        userId: user1.id,
        assignedAgentId: null,
      },
      {
        title: 'Payment not processed',
        description: 'I tried to make a payment but it failed. The money was deducted from my account but the transaction shows as pending.',
        status: TicketStatus.IN_PROGRESS,
        priority: TicketPriority.URGENT,
        userId: user1.id,
        assignedAgentId: agent1.id,
      },
      {
        title: 'Feature request: Dark mode',
        description: 'It would be great if the application had a dark mode option for better viewing at night.',
        status: TicketStatus.OPEN,
        priority: TicketPriority.LOW,
        userId: user2.id,
        assignedAgentId: null,
      },
      {
        title: 'Application crashes on startup',
        description: 'The mobile app crashes immediately after opening. I have tried reinstalling but the issue persists.',
        status: TicketStatus.IN_PROGRESS,
        priority: TicketPriority.URGENT,
        userId: user2.id,
        assignedAgentId: agent2.id,
      },
      {
        title: 'Cannot upload profile picture',
        description: 'When I try to upload a profile picture, I get an error saying "file size too large" even though the file is only 500KB.',
        status: TicketStatus.RESOLVED,
        priority: TicketPriority.MEDIUM,
        userId: user3.id,
        assignedAgentId: agent1.id,
        resolvedAt: new Date(),
      },
      {
        title: 'Email notifications not working',
        description: 'I am not receiving any email notifications even though I have enabled them in settings.',
        status: TicketStatus.OPEN,
        priority: TicketPriority.MEDIUM,
        userId: user3.id,
        assignedAgentId: null,
      },
      {
        title: 'Data export feature not working',
        description: 'The export to CSV button does nothing when clicked.',
        status: TicketStatus.CLOSED,
        priority: TicketPriority.LOW,
        userId: user1.id,
        assignedAgentId: agent2.id,
        resolvedAt: new Date(Date.now() - 86400000),
      },
      {
        title: 'Security concern: Session timeout',
        description: 'The application keeps my session active for too long. I think the timeout should be shorter for security.',
        status: TicketStatus.OPEN,
        priority: TicketPriority.HIGH,
        userId: user2.id,
        assignedAgentId: null,
      },
      {
        title: 'API rate limit too restrictive',
        description: 'The API rate limit of 100 requests per minute is too low for my use case. Can this be increased?',
        status: TicketStatus.IN_PROGRESS,
        priority: TicketPriority.MEDIUM,
        userId: user3.id,
        assignedAgentId: agent1.id,
      },
      {
        title: 'Documentation is outdated',
        description: 'The API documentation has not been updated to reflect the latest changes. Many endpoints are missing.',
        status: TicketStatus.OPEN,
        priority: TicketPriority.LOW,
        userId: user1.id,
        assignedAgentId: null,
      },
    ];

    for (const ticketData of ticketsData) {
      const ticket = ticketRepository.create(ticketData);
      await ticketRepository.save(ticket);
    }
    console.log('Created sample tickets');

    console.log('\n=== Seed Data Summary ===');
    console.log('Users created:');
    console.log('- Admin: admin@example.com / Admin123!');
    console.log('- Agent 1: agent1@example.com / Admin123!');
    console.log('- Agent 2: agent2@example.com / Admin123!');
    console.log('- User 1: user1@example.com / Admin123!');
    console.log('- User 2: user2@example.com / Admin123!');
    console.log('- User 3: user3@example.com / Admin123!');
    console.log('\nTickets created: 10 (various statuses)');
    console.log('========================\n');

    await AppDataSource.destroy();
    console.log('Seeding completed successfully!');
  } catch (error) {
    console.error('Error during seeding:', error);
    process.exit(1);
  }
}

seed();
