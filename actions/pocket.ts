"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function createPocket(
  adminId: string,
  title: string,
  totalAmount: number,
  totalMembers: number
) {
  if (totalAmount <= 0) throw new Error("Amount must be greater than 0");
  if (totalMembers < 1) throw new Error("Must specify at least 1 member");

  const admin = await prisma.user.findUnique({
    where: { id: adminId },
  });
  if (!admin || admin.role !== "ADMIN") {
    throw new Error("Only admins can create pocket coins");
  }

  // Deduct from Team Wallet
  const teamWallet = await prisma.teamWallet.findFirst();
  if (!teamWallet) throw new Error("Team wallet not found");
  if (teamWallet.balance < totalAmount) {
    throw new Error("Insufficient funds in Team Wallet");
  }

  await prisma.teamWallet.update({
    where: { id: teamWallet.id },
    data: { balance: { decrement: totalAmount } },
  });

  const pocket = await prisma.pocket.create({
    data: {
      title,
      totalAmount,
      remainingAmount: totalAmount,
      totalMembers,
    },
  });

  // RECORD TRANSACTION
  await prisma.transaction.create({
    data: {
      type: "BILL",
      amount: totalAmount,
      description: `Created Pocket: "${title}" for ${totalAmount} coins.`,
      senderId: "TEAM_WALLET",
      receiverId: "POCKET",
      referenceId: pocket.id,
    },
  });

  revalidatePath("/dashboard/pocket");
  revalidatePath("/dashboard");
  return { success: true, pocket };
}

export async function claimPocket(userId: string, pocketId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { wallet: true },
  });
  if (!user || user.role !== "MEMBER") {
    throw new Error("Only members can claim pockets");
  }

  // Use a transaction to prevent race conditions
  return await prisma.$transaction(async (tx) => {
    const pocket = await tx.pocket.findUnique({
      where: { id: pocketId },
      include: { claims: true },
    });

    if (!pocket) throw new Error("Pocket not found");
    if (pocket.claims.length >= pocket.totalMembers) {
      throw new Error("This pocket coin is fully claimed!");
    }

    const hasClaimed = pocket.claims.some((c) => c.userId === userId);
    if (hasClaimed) {
      throw new Error("You have already claimed from this pocket!");
    }

    const remainingMembers = pocket.totalMembers - pocket.claims.length;
    let claimAmount = 0;

    if (remainingMembers === 1) {
      // Last person gets everything remaining
      claimAmount = pocket.remainingAmount;
    } else {
      // Random amount logic: max allowed is twice the average
      const maxClaim = (pocket.remainingAmount / remainingMembers) * 2;
      // Guarantee at least 0.01
      claimAmount = Number((Math.random() * (maxClaim - 0.01) + 0.01).toFixed(2));
    }

    // Safety checks
    if (claimAmount > pocket.remainingAmount) {
      claimAmount = pocket.remainingAmount;
    }
    if (claimAmount < 0.01) {
      claimAmount = 0.01;
    }

    // Record claim
    await tx.pocketClaim.create({
      data: {
        pocketId,
        userId,
        amount: claimAmount,
      },
    });

    // Update pocket remaining balance
    await tx.pocket.update({
      where: { id: pocketId },
      data: { remainingAmount: { decrement: claimAmount } },
    });

    await tx.wallet.update({
      where: { id: user.wallet!.id },
      data: { balance: { increment: claimAmount } },
    });

    // RECORD TRANSACTION
    await tx.transaction.create({
      data: {
        type: "POCKET_CLAIM",
        amount: claimAmount,
        description: `User "${user.name}" claimed ${claimAmount} from pocket "${pocket.title}"`,
        senderId: "POCKET",
        receiverId: userId,
        referenceId: pocketId,
      },
    });

    // We can't use revalidatePath safely within $transaction on all edge cases, but we can return it
    return { success: true, amount: claimAmount };
  }).then((res) => {
    revalidatePath("/dashboard/pocket");
    revalidatePath("/dashboard");
    return res;
  });
}

export async function getPockets() {
  return prisma.pocket.findMany({
    include: {
      claims: {
        include: {
          user: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}
