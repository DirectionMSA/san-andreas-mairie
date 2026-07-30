# San-Andreas Mairie — Prototype

Scaffold Next.js + TypeScript + Prisma + NextAuth with RBAC, account request workflow and a Blacklist module.

Quick start

1. Copier `.env.example` en `.env` et remplir DATABASE_URL et NEXTAUTH_SECRET
2. npm install
3. npm run prisma:generate
4. npm run prisma:migrate
5. npm run prisma:seed
6. npm run dev

Seeded accounts

- Admin: admin@msa.com / ChangeMe123!
- Example user: Pierre Dupont -> pierre.dup@msa.com / ChangeMe123!

Important

- Change seeded passwords in production.
- Configure email provider and NEXTAUTH_SECRET.
