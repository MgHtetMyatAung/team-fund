"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

// ─── Toy Type Management (Admin Only) ──────────────────────────────

export async function createToyType(
  adminId: string,
  name: string,
  emoji: string,
  value: number,
  gripStrength: number
) {
  const admin = await prisma.user.findUnique({ where: { id: adminId } });
  if (!admin || admin.role !== "ADMIN") throw new Error("Only admins can create toys");

  if (gripStrength < 0 || gripStrength > 1) {
    throw new Error("Grip strength must be between 0 and 1");
  }

  await prisma.toyType.create({
    data: { name, emoji, value, gripStrength },
  });

  revalidatePath("/dashboard/claw");
  return { success: true };
}

export async function deleteToyType(adminId: string, toyId: string) {
  const admin = await prisma.user.findUnique({ where: { id: adminId } });
  if (!admin || admin.role !== "ADMIN") throw new Error("Only admins can delete toys");

  await prisma.toyType.delete({ where: { id: toyId } });
  revalidatePath("/dashboard/claw");
  return { success: true };
}

export async function getToyTypes() {
  return prisma.toyType.findMany({ orderBy: { createdAt: "desc" } });
}

// ─── Manual Claw Actions ─────────────────────────────────────────────

export async function startManualClawGame(userId: string) {
  const PLAY_COST = 5;

  return await prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({
      where: { id: userId },
      include: { wallet: true },
    });
    if (!user || !user.wallet) throw new Error("Wallet not found");

    if (user.wallet.balance < PLAY_COST) {
      throw new Error(`You need at least ${PLAY_COST} coins to play`);
    }

    const teamWallet = await tx.teamWallet.findFirst();
    if (!teamWallet) throw new Error("Team wallet not found");

    // Deduct PLAY_COST from User, Add to TeamWallet
    await tx.wallet.update({
      where: { id: user.wallet.id },
      data: { balance: { decrement: PLAY_COST } },
    });

    await tx.teamWallet.update({
      where: { id: teamWallet.id },
      data: { balance: { increment: PLAY_COST } },
    });

    return { success: true };
  }).then((res) => {
    revalidatePath("/dashboard/claw");
    revalidatePath("/dashboard");
    return res;
  });
}

export async function claimManualClawWin(userId: string, toyId: string) {
  return await prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({
      where: { id: userId },
      include: { wallet: true },
    });
    if (!user) throw new Error("User not found");
    const toy = await tx.toyType.findUnique({ where: { id: toyId } });
    if (!toy) throw new Error("Toy not found");
    const PRIZE = toy.value;

    const teamWallet = await tx.teamWallet.findFirst();
    if (!teamWallet) throw new Error("Team wallet not found");

    if (teamWallet.balance < PRIZE) {
      throw new Error("Team Wallet is out of funds for prizes");
    }

    // Move from Team Wallet to User
    await tx.teamWallet.update({
      where: { id: teamWallet.id },
      data: { balance: { decrement: PRIZE } },
    });

    await tx.wallet.update({
      where: { id: user.wallet!.id },
      data: { balance: { increment: PRIZE } },
    });

    return { success: true, prize: PRIZE, toy };
  }).then((res) => {
    revalidatePath("/dashboard/claw");
    revalidatePath("/dashboard");
    return res;
  });
}
