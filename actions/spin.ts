"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function createSpinWheel(adminId: string, title: string, prizes: string[]) {
  const admin = await prisma.user.findUnique({
    where: { id: adminId },
  });
  if (!admin || admin.role !== "ADMIN") {
    throw new Error("Only admins can create spin wheels");
  }

  const wheel = await prisma.spinWheel.create({
    data: {
      title,
      prizes: JSON.stringify(prizes),
    },
  });

  revalidatePath("/dashboard/spin");
  return { success: true, wheel };
}

export async function recordSpinResult(userId: string, spinWheelId: string, result: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user || user.role !== "MEMBER") {
    throw new Error("Only members can spin the wheel");
  }

  const existing = await prisma.participantSpin.findUnique({
    where: {
      userId_spinWheelId: { userId, spinWheelId }
    }
  });

  if (existing) {
    throw new Error("User has already spun this wheel.");
  }

  const spin = await prisma.participantSpin.create({
    data: { userId, spinWheelId, result }
  });

  // RECORD TRANSACTION
  await prisma.transaction.create({
    data: {
      type: "SPIN_WIN",
      amount: 0, // No monetary value assigned in the simple spin logic
      description: `User "${user.name}" won prize: "${result}" from spin wheel.`,
      senderId: "SPIN_WHEEL",
      receiverId: userId,
      referenceId: spinWheelId,
    },
  });

  revalidatePath("/dashboard/spin");
  return { success: true, spin };
}

export async function getSpinWheels() {
  return prisma.spinWheel.findMany({
    include: {
      participants: {
        include: {
          user: true,
        }
      }
    },
    orderBy: { createdAt: "desc" }
  });
}
