import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

export default NextAuth({
  session: { strategy: "jwt" },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: { email: { label: "Email", type: "text" }, password: { label: "Password", type: "password" } },
      async authorize(credentials) {
        if (!credentials) return null;
        const user = await prisma.user.findUnique({ where: { email: credentials.email }, include: { userRoles: { include: { role: true } } } });
        if (!user || !user.passwordHash) return null;
        const ok = await bcrypt.compare(credentials.password, user.passwordHash);
        if (!ok || !user.isActive) return null;
        const roles = user.userRoles.map(ur => ur.role);
        const roleIds = roles.map(r => r.id);
        const perms = await prisma.rolePermission.findMany({ where: { roleId: { in: roleIds } }, include: { permission: true } });
        const permissions = Array.from(new Set(perms.map(p => p.permission.name)));
        return { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, roles: roles.map(r => r.name), permissions };
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.permissions = (user as any).permissions || [];
        token.roles = (user as any).roles || [];
      }
      return token;
    },
    async session({ session, token }) {
      (session as any).user.id = token.sub;
      (session as any).user.permissions = token.permissions || [];
      (session as any).user.roles = token.roles || [];
      return session;
    }
  },
  secret: process.env.NEXTAUTH_SECRET
});
