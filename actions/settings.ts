"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function updateProfile(userId: string, name: string, email: string) {
  if (!name || !email) {
    throw new Error("Name and email are required");
  }

  // Ensure email uniqueness if it's being changed
  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser && existingUser.id !== userId) {
    throw new Error("A user with this email already exists");
  }

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: { name, email },
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/settings");
  revalidatePath("/dashboard/members");
  return { success: true, user: updatedUser };
}
