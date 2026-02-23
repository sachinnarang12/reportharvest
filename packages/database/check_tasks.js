const { PrismaClient } = require('./src/index.js');
const prisma = new PrismaClient();

async function main() {
  const tasks = await prisma.task.findMany({
    take: 5,
    orderBy: { createdAt: 'desc' },
    include: {
      runs: {
        take: 3,
        orderBy: { createdAt: 'desc' },
      }
    }
  });
  
  tasks.forEach(task => {
    console.log('\n=== TASK ===');
    console.log('ID:', task.id);
    console.log('Name:', task.name);
    console.log('Portal ID:', task.portalId);
    console.log('Created:', task.createdAt);
    console.log('\nExecutions:');
    
    if (task.runs.length === 0) {
      console.log('  No executions yet');
    } else {
      task.runs.forEach((run, idx) => {
        console.log(`  ${idx + 1}. Status: ${run.status}`);
        console.log(`     Started: ${run.startedAt}`);
        console.log(`     Completed: ${run.completedAt}`);
        console.log(`     Duration: ${run.durationMs}ms`);
        if (run.errorMessage) console.log(`     Error: ${run.errorMessage}`);
      });
    }
  });
  
  await prisma.$disconnect();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
