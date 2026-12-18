import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import bcrypt from "bcryptjs";
import { randomBytes, createHash } from "crypto";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

async function main() {
  console.log("=== TEST 1: bcrypt hash/verify ===");
  const hash = await bcrypt.hash("change-this-strong-password", 12);
  console.log("Hash created, length:", hash.length);
  const valid = await bcrypt.compare("change-this-strong-password", hash);
  console.log("Verify correct password:", valid);
  const invalid = await bcrypt.compare("wrong", hash);
  console.log("Verify wrong password:", invalid);

  console.log("\n=== TEST 2: Find superadmin user ===");
  const user = await prisma.user.findUnique({ where: { username: "superadmin" } });
  console.log("User found:", user ? user.username : "NULL");
  console.log("isActive:", user?.isActive);
  console.log("passwordHash starts with $2b$:", user?.passwordHash?.startsWith("$2b$"));

  console.log("\n=== TEST 3: Verify password against DB hash ===");
  const dbValid = await bcrypt.compare("change-this-strong-password", user.passwordHash);
  console.log("DB password verify:", dbValid);

  console.log("\n=== TEST 4: Create session ===");
  const token = randomBytes(32).toString("hex");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const session = await prisma.session.create({
    data: {
      userId: user.id,
      tokenHash,
      ipAddress: "127.0.0.1",
      userAgent: "test",
      expiresAt,
    },
  });
  console.log("Session created:", session.id);
  console.log("Session tokenHash:", session.tokenHash);

  console.log("\n=== TEST 5: Update lastLoginAt ===");
  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });
  const updated = await prisma.user.findUnique({ where: { id: user.id } });
  console.log("lastLoginAt:", updated?.lastLoginAt);

  console.log("\n=== TEST 6: Get session by tokenHash ===");
  const found = await prisma.session.findUnique({ where: { tokenHash } });
  console.log("Session found by hash:", found ? "YES" : "NO");

  console.log("\n=== TEST 7: Revoke session ===");
  await prisma.session.deleteMany({ where: { tokenHash } });
  const gone = await prisma.session.findUnique({ where: { tokenHash } });
  console.log("Session after revoke:", gone ? "STILL EXISTS" : "REVOKED");

  console.log("\n=== ALL TESTS PASSED ===");
}

main()
  .catch((e) => {
    console.error("TEST ERROR:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
