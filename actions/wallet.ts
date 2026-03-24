"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

// ─── Helpers ─────────────────────────────────────────────

async function getUserWithWallet(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { wallet: true },
  });
  if (!user) throw new Error("User not found");
  if (!user.wallet) throw new Error("Wallet not found for user");
  return user;
}

async function getTeamWallet() {
  const tw = await prisma.teamWallet.findFirst();
  if (!tw) throw new Error("Team wallet not found");
  return tw;
}

// ─── Minting ─────────────────────────────────────────────

export async function mintCoins(
  adminId: string,
  targetMemberId: string,
  amount: number
) {
  if (amount <= 0) throw new Error("Amount must be positive");
  if (adminId === targetMemberId) {
    throw new Error("Admins cannot mint coins for themselves");
  }

  const admin = await getUserWithWallet(adminId);
  if (admin.role !== "ADMIN") throw new Error("Only admins can mint coins");

  const target = await getUserWithWallet(targetMemberId);
  if (target.role !== "MEMBER") {
    throw new Error("Can only mint coins to members");
  }

  await prisma.wallet.update({
    where: { id: target.wallet!.id },
    data: { balance: { increment: amount } },
  });

  // RECORD TRANSACTION
  await prisma.transaction.create({
    data: {
      type: "MINT",
      amount,
      description: `Minted ${amount} coins to ${target.name}`,
      senderId: adminId,
      receiverId: targetMemberId,
    },
  });

  revalidatePath("/dashboard");
  return { success: true, message: `Minted ${amount} coins to ${target.name}` };
}

// ─── Transfers ───────────────────────────────────────────

export async function transferCoins(
  senderId: string,
  receiverId: string,
  amount: number
) {
  if (amount <= 0) throw new Error("Amount must be positive");
  if (senderId === receiverId) throw new Error("Cannot transfer to yourself");

  const sender = await getUserWithWallet(senderId);
  if (sender.wallet!.balance < amount) {
    throw new Error("Insufficient balance");
  }

  // Transfer to TeamWallet
  if (receiverId === "TEAM_WALLET") {
    const teamWallet = await getTeamWallet();

    await prisma.wallet.update({
      where: { id: sender.wallet!.id },
      data: { balance: { decrement: amount } },
    });
    await prisma.teamWallet.update({
      where: { id: teamWallet.id },
      data: { balance: { increment: amount } },
    });

    // RECORD TRANSACTION
    await prisma.transaction.create({
      data: {
        type: "TRANSFER",
        amount,
        description: `Transferred ${amount} to Team Wallet`,
        senderId,
        receiverId: "TEAM_WALLET",
      },
    });

    revalidatePath("/dashboard");
    return { success: true, message: `Transferred ${amount} to Team Wallet` };
  }

  // Transfer to another member
  const receiver = await getUserWithWallet(receiverId);

  await prisma.wallet.update({
    where: { id: sender.wallet!.id },
    data: { balance: { decrement: amount } },
  });
  await prisma.wallet.update({
    where: { id: receiver.wallet!.id },
    data: { balance: { increment: amount } },
  });

  // RECORD TRANSACTION
  await prisma.transaction.create({
    data: {
      type: "TRANSFER",
      amount,
      description: `Transferred ${amount} coins to ${receiver.name}`,
      senderId,
      receiverId,
    },
  });

  revalidatePath("/dashboard");
  return {
    success: true,
    message: `Transferred ${amount} coins to ${receiver.name}`,
  };
}

// ─── Event Creation ──────────────────────────────────────

export async function createEvent(
  adminId: string,
  title: string,
  description: string,
  targetAmount: number
) {
  if (targetAmount <= 0) throw new Error("Target amount must be positive");

  const admin = await getUserWithWallet(adminId);
  if (admin.role !== "ADMIN") {
    throw new Error("Only admins can create events");
  }

  const newEvent = await prisma.teamEvent.create({
    data: {
      title,
      description,
      targetAmount,
      status: "OPEN",
    },
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/events");
  return { success: true, message: `Event "${title}" created successfully` };
}

// ─── Event Contribution ──────────────────────────────────

export async function contributeToEvent(
  memberId: string,
  eventId: string,
  amount: number
) {
  if (amount <= 0) throw new Error("Amount must be positive");

  const member = await getUserWithWallet(memberId);
  if (member.role !== "MEMBER") {
    throw new Error("Only members can contribute to events");
  }
  if (member.wallet!.balance < amount) {
    throw new Error("Insufficient balance");
  }

  const event = await prisma.teamEvent.findUnique({ where: { id: eventId } });
  if (!event) throw new Error("Event not found");
  if (event.status !== "OPEN") throw new Error("Event is closed");

  await prisma.wallet.update({
    where: { id: member.wallet!.id },
    data: { balance: { decrement: amount } },
  });

  await prisma.teamEvent.update({
    where: { id: eventId },
    data: { currentPool: { increment: amount } },
  });

  await prisma.eventContribution.create({
    data: { userId: memberId, eventId, amount },
  });

  // RECORD TRANSACTION
  await prisma.transaction.create({
    data: {
      type: "CONTRIBUTION",
      amount,
      description: `Contributed ${amount} coins to "${event.title}"`,
      senderId: memberId,
      receiverId: "EVENT_POOL",
      referenceId: eventId,
    },
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/events");
  return { success: true, message: `Contributed ${amount} coins to "${event.title}"` };
}

// ─── Event Settlement ────────────────────────────────────

export async function settleEvent(adminId: string, eventId: string) {
  const admin = await getUserWithWallet(adminId);
  if (admin.role !== "ADMIN") throw new Error("Only admins can settle events");

  const event = await prisma.teamEvent.findUnique({
    where: { id: eventId },
    include: { expenses: true },
  });
  if (!event) throw new Error("Event not found");
  if (event.status !== "OPEN") throw new Error("Event is already closed");

  const totalExpenses = event.expenses.reduce((sum, e) => sum + e.amount, 0);
  const surplus = event.currentPool - totalExpenses;

  // Close the event
  await prisma.teamEvent.update({
    where: { id: eventId },
    data: { status: "CLOSED" },
  });

  // Add surplus to TeamWallet
  if (surplus > 0) {
    const teamWallet = await getTeamWallet();
    await prisma.teamWallet.update({
      where: { id: teamWallet.id },
      data: { balance: { increment: surplus } },
    });
  }

  // RECORD TRANSACTION
  await prisma.transaction.create({
    data: {
      type: "SETTLEMENT",
      amount: surplus,
      description: `Event "${event.title}" settled. Surplus: ${surplus} coins`,
      senderId: "EVENT_POOL",
      receiverId: "TEAM_WALLET",
      referenceId: eventId,
    },
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/events");
  return {
    success: true,
    message: `Event "${event.title}" settled. Surplus: ${surplus} coins`,
    surplus,
  };
}

// ─── Utility Bills ───────────────────────────────────────

export async function createUtilityBill(
  adminId: string,
  description: string,
  amount: number
) {
  if (amount <= 0) throw new Error("Amount must be positive");

  const admin = await getUserWithWallet(adminId);
  if (admin.role !== "ADMIN") {
    throw new Error("Only admins can create utility bills");
  }

  const teamWallet = await getTeamWallet();
  if (teamWallet.balance < amount) {
    throw new Error("Insufficient team wallet balance");
  }

  await prisma.teamWallet.update({
    where: { id: teamWallet.id },
    data: { balance: { decrement: amount } },
  });

  // RECORD TRANSACTION
  await prisma.transaction.create({
    data: {
      type: "BILL",
      amount,
      description: `Utility bill "${description}" of ${amount} coins deducted`,
      senderId: "TEAM_WALLET",
      receiverId: "UTILITY",
    },
  });

  revalidatePath("/dashboard");
  return { success: true, message: `Utility bill "${description}" of ${amount} coins deducted` };
}

// ─── Data Fetching ───────────────────────────────────────

export async function getUsers() {
  return prisma.user.findMany({
    include: { wallet: true },
    orderBy: { name: "asc" },
  });
}

export async function getEvents() {
  return prisma.teamEvent.findMany({
    include: { expenses: true, contributions: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getTeamWalletData() {
  return getTeamWallet();
}
