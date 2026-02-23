const { PrismaClient } = require('./src/index.js');
const prisma = new PrismaClient();

async function main() {
  const taskId = 'cmlylzi8e000iomep7zfl44dr'; // Your "Check Water Usage" task
  
  // Create a completed execution
  const durationMs = 15000; // 15 seconds
  const now = new Date();
  const startTime = new Date(now.getTime() - durationMs);
  
  const completedRun = await prisma.taskRun.create({
    data: {
      taskId: taskId,
      organizationId: 'cmlylh35d0000omepudocs5wz',
      status: 'COMPLETED',
      startedAt: startTime,
      completedAt: now,
      durationMs: durationMs,
      triggeredBy: 'manual',
      stepResults: [
        {
          stepIndex: 0,
          description: 'Navigate to water utility website',
          status: 'SUCCESS',
          executedAt: new Date(startTime.getTime() + 2000).toISOString(),
          durationMs: 2000,
        },
        {
          stepIndex: 1,
          description: 'Login with credentials',
          status: 'SUCCESS',
          executedAt: new Date(startTime.getTime() + 5000).toISOString(),
          durationMs: 3000,
        },
        {
          stepIndex: 2,
          description: 'Navigate to usage reports',
          status: 'SUCCESS',
          executedAt: new Date(startTime.getTime() + 8000).toISOString(),
          durationMs: 2000,
        },
        {
          stepIndex: 3,
          description: 'Download monthly report (CSV)',
          status: 'SUCCESS',
          executedAt: new Date(startTime.getTime() + 12000).toISOString(),
          durationMs: 3000,
        },
      ],
      screenshots: [
        {
          caption: 'Password form filled',
          timestamp: new Date(startTime.getTime() + 3000).toISOString(),
          url: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
        },
        {
          caption: 'Usage dashboard displayed',
          timestamp: new Date(startTime.getTime() + 8000).toISOString(),
          url: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
        },
      ]
    },
  });

  console.log('✅ Created completed task execution:');
  console.log('  Run ID:', completedRun.id);
  console.log('  Status:', completedRun.status);
  console.log('  Duration:', completedRun.durationMs, 'ms');
  console.log('\n📍 View it at: http://localhost:3000/task-runs/' + completedRun.id);
  
  await prisma.$disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
