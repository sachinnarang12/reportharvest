import { PrismaClient, Plan, Role } from '@prisma/client';
import { hash } from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create default organization
  const org = await prisma.organization.upsert({
    where: { name: 'Demo Organization' },
    update: {},
    create: {
      name: 'Demo Organization',
      plan: Plan.PRO,
      maxPortals: 10,
      maxTasks: 50,
      maxTasksPerMonth: 500,
      maxStorageBytes: BigInt(10 * 1024 * 1024 * 1024), // 10 GB
      timezone: 'America/New_York',
      emailNotifications: true,
      retentionDays: 90,
    },
  });

  console.log('✅ Created organization:', org.name);

  // Create admin user
  const adminPasswordHash = await hash('Admin123!@#', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@reportharvest.com' },
    update: {},
    create: {
      email: 'admin@reportharvest.com',
      passwordHash: adminPasswordHash,
      name: 'Admin User',
      role: Role.ADMIN,
      organizationId: org.id,
      encryptionKeySalt: 'demo-admin-salt-' + Math.random().toString(36),
      isActive: true,
    },
  });

  console.log('✅ Created admin user:', admin.email);

  // Create demo user
  const userPasswordHash = await hash('User123!@#', 12);
  const user = await prisma.user.upsert({
    where: { email: 'user@reportharvest.com' },
    update: {},
    create: {
      email: 'user@reportharvest.com',
      passwordHash: userPasswordHash,
      name: 'Demo User',
      role: Role.USER,
      organizationId: org.id,
      encryptionKeySalt: 'demo-user-salt-' + Math.random().toString(36),
      isActive: true,
    },
  });

  console.log('✅ Created demo user:', user.email);

  // Create system config
  await prisma.systemConfig.upsert({
    where: { key: 'app.version' },
    update: { value: '1.0.0' },
    create: {
      key: 'app.version',
      value: '1.0.0',
      description: 'Application version',
      isSecret: false,
    },
  });

  await prisma.systemConfig.upsert({
    where: { key: 'app.maintenance' },
    update: { value: 'false' },
    create: {
      key: 'app.maintenance',
      value: 'false',
      description: 'Maintenance mode flag',
      isSecret: false,
    },
  });

  console.log('✅ Created system config');

  console.log('🎉 Seeding completed!');
  console.log('\n📝 Demo Credentials:');
  console.log('   Admin: admin@reportharvest.com / Admin123!@#');
  console.log('   User:  user@reportharvest.com / User123!@#');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
