import { PrismaClient } from "../generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const adapter = new PrismaBetterSqlite3({
  url: "file:./prisma/dev.db",
});
const prisma = new PrismaClient({ adapter });

async function main() {
  // Clean existing data
  await prisma.participantSpin.deleteMany();
  await prisma.spinWheel.deleteMany();
  await prisma.eventContribution.deleteMany();
  await prisma.eventExpense.deleteMany();
  await prisma.teamEvent.deleteMany();
  await prisma.wallet.deleteMany();
  await prisma.teamWallet.deleteMany();
  await prisma.user.deleteMany();

  // Create Admin
  const admin = await prisma.user.create({
    data: {
      name: "Alice Admin",
      email: "alice@teammint.dev",
      role: "ADMIN",
      wallet: { create: { balance: 500 } },
    },
  });

  // Create Members
  const member1 = await prisma.user.create({
    data: {
      name: "Bob Member",
      email: "bob@teammint.dev",
      role: "MEMBER",
      wallet: { create: { balance: 150 } },
    },
  });

  const member2 = await prisma.user.create({
    data: {
      name: "Charlie Member",
      email: "charlie@teammint.dev",
      role: "MEMBER",
      wallet: { create: { balance: 200 } },
    },
  });

  // Create TeamWallet
  await prisma.teamWallet.create({
    data: { balance: 1000 },
  });

  // Create a sample event
  await prisma.teamEvent.create({
    data: {
      title: "Team Dinner Night",
      description: "End-of-month team celebration dinner",
      targetAmount: 300,
      currentPool: 75,
      status: "OPEN",
      contributions: {
        create: [
          { userId: member1.id, amount: 50 },
          { userId: member2.id, amount: 25 },
        ],
      },
    },
  });

  // Create another event
  await prisma.teamEvent.create({
    data: {
      title: "Office Supplies Fund",
      description: "Collect for new keyboards and monitors",
      targetAmount: 500,
      currentPool: 0,
      status: "OPEN",
    },
  });

  console.log("✅ Seed data created successfully!");
  console.log(`   Admin: ${admin.name} (${admin.email})`);
  console.log(`   Member: ${member1.name} (${member1.email})`);
  console.log(`   Member: ${member2.name} (${member2.email})`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
