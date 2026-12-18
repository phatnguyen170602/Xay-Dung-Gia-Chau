import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

try {
  const n = await prisma.user.count();
  console.log("DB CONNECTED. user count =", n);
  const roles = await prisma.role.findMany({ select: { name: true, slug: true } });
  console.log("roles:", JSON.stringify(roles));
  const users = await prisma.user.findMany({ select: { id: true, username: true, isActive: true } });
  console.log("users:", JSON.stringify(users));
} catch (e) {
  console.error("DB ERROR:", e.message);
} finally {
  await prisma.$disconnect();
  await pool.end();
}
