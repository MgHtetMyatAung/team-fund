"use server";

import { prisma } from "@/lib/db";

export async function getTransactionHistory() {
  return prisma.transaction.findMany({
    orderBy: { createdAt: "desc" },
    take: 100, // Limit to recent 100
  });
}
