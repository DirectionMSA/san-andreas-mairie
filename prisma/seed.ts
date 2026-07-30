import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function mkEmail(firstName: string, lastName: string) {
  // Format: Firstname.xxx@msa.com where xxx = first 3 letters of last name lowercased
  const lastPart = (lastName || "").slice(0, 3).toLowerCase();
  const namePart = `${firstName}.${lastPart}`;
  return `${namePart}@msa.com`;
}

async function main() {
  // Permissions list
  const permNames = [
    "account_request:review",
    "users:create",
    "users:update",
    "users:delete",
    "roles:manage",
    "permissions:manage",
    "space:create",
    "space:update",
    "space:update_own",
    "space:delete",
    "space:delete_own",
    "blacklist:add",
    "blacklist:update",
    "blacklist:delete",
    "blacklist:view"
  ];

  const perms = [] as any[];
  for (const name of permNames) {
    const p = await prisma.permission.upsert({
      where: { name },
      update: {},
      create: { name, description: name }
    });
    perms.push(p);
  }

  // Admin role
  const adminRole = await prisma.role.upsert({
    where: { name: "admin" },
    update: {},
    create: { name: "admin", description: "Administrateur complet" }
  });

  // Attach all permissions to admin
  for (const p of perms) {
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: adminRole.id, permissionId: p.id } },
      update: {},
      create: { roleId: adminRole.id, permissionId: p.id }
    });
  }

  // Bootstrap admin user
  const adminEmail = "admin@msa.com";
  const adminPassword = "ChangeMe123!"; // CHANGE IN PROD
  const adminHash = bcrypt.hashSync(adminPassword, 10);
  const adminUser = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: { email: adminEmail, passwordHash: adminHash, firstName: "Admin", lastName: "MSA", isActive: true }
  });

  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: adminUser.id, roleId: adminRole.id } },
    update: {},
    create: { userId: adminUser.id, roleId: adminRole.id }
  });

  // Example user: Pierre Dupont -> Pierre.dup@msa.com
  const pFirst = "Pierre";
  const pLast = "Dupont";
  const pEmail = mkEmail(pFirst, pLast);
  const pPassword = "ChangeMe123!";
  const pHash = bcrypt.hashSync(pPassword, 10);
  const pierre = await prisma.user.upsert({
    where: { email: pEmail },
    update: {},
    create: { email: pEmail, passwordHash: pHash, firstName: pFirst, lastName: pLast, isActive: true }
  });

  console.log("Seed complete. Admin:", adminEmail, "pwd:", adminPassword);
  console.log("Example user:", pEmail, "pwd:", pPassword);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
