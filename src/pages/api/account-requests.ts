import { PrismaClient } from "@prisma/client";
import type { NextApiRequest, NextApiResponse } from "next";

const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === "POST") {
    const { email, firstName, lastName, message } = req.body;
    if (!email) return res.status(400).json({ error: "email required" });
    const ar = await prisma.accountRequest.create({ data: { email, firstName, lastName, message } });
    // TODO: notify admins via email/webhook
    return res.status(201).json(ar);
  } else if (req.method === "GET") {
    // Admin: list requests. In production, protect this endpoint.
    const list = await prisma.accountRequest.findMany({ orderBy: { createdAt: "desc" } });
    return res.status(200).json(list);
  }
  res.setHeader("Allow", ["POST", "GET"]);
  res.status(405).end(`Method ${req.method} Not Allowed`);
}
