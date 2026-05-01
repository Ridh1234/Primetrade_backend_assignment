import bcrypt from "bcryptjs";
import { PrismaClient, Role } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash("Admin@12345", 12);
  const userPassword = await bcrypt.hash("User@12345", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@primetrade.ai" },
    update: {},
    create: {
      name: "Primetrade Admin",
      email: "admin@primetrade.ai",
      passwordHash: adminPassword,
      role: Role.ADMIN
    }
  });

  const user = await prisma.user.upsert({
    where: { email: "analyst@primetrade.ai" },
    update: {},
    create: {
      name: "Demo Analyst",
      email: "analyst@primetrade.ai",
      passwordHash: userPassword,
      role: Role.USER
    }
  });

  const productCount = await prisma.product.count();

  if (productCount === 0) {
    await prisma.product.createMany({
      data: [
        {
          name: "BTC Momentum Signal Pack",
          description: "Curated momentum signals for Bitcoin trading desks.",
          price: 79.99,
          stock: 18,
          ownerId: admin.id
        },
        {
          name: "DeFi Risk Dashboard",
          description: "Portfolio risk snapshots for DeFi analysts.",
          price: 129.5,
          stock: 7,
          ownerId: user.id
        }
      ]
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
