import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Optional: seed sample data
  const count = await prisma.task.count();
  if (count === 0) {
    await prisma.task.create({
      data: {
        title: "Welcome! Add your first task",
        status: "TODO",
        priority: "MEDIUM",
      },
    });
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
