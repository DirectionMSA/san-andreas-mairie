import { PrismaClient } from "@prisma/client";
import { getSession } from "next-auth/react";
import type { NextApiRequest, NextApiResponse } from "next";

const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getSession({ req });
  if (!session) return res.status(401).json({ error: "Unauthorized" });

  if (req.method === "POST") {
    const { firstName, lastName, uniqueIdentifier, reason } = req.body;
    if (!firstName || !lastName || !uniqueIdentifier || !reason) return res.status(400).json({ error: "Missing fields" });
    const perms: string[] = (session as any).user.permissions || [];
    if (!perms.includes("blacklist:add")) return res.status(403).json({ error: "Forbidden" });
    const b = await prisma.blacklist.create({
      data: { firstName, lastName, uniqueIdentifier, reason, addedById: (session as any).user.id }
    });
    return res.status(201).json(b);
  } else if (req.method === "GET") {
    const perms: string[] = (session as any).user.permissions || [];
    if (!perms.includes("blacklist:view")) return res.status(403).json({ error: "Forbidden" });
    const q = req.query.q as string | undefined;
    const where = q ? {
      OR: [
        { firstName: { contains: q, mode: "insensitive" } },
        { lastName: { contains: q, mode: "insensitive" } },
        { uniqueIdentifier: { contains: q, mode: "insensitive" } }
      ]
    } : {};
    const list = await prisma.blacklist.findMany({ where, orderBy: { createdAt: "desc" } });
    return res.status(200).json(list);
  }
  res.setHeader("Allow", ["GET", "POST"]);
  res.status(405).end();
}
