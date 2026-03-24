"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function addMember(adminId: string, name: string, email: string, role: string) {
  const admin = await prisma.user.findUnique({
    where: { id: adminId },
  });
  if (!admin || admin.role !== "ADMIN") {
    throw new Error("Only admins can add members");
  }

  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    throw new Error("A user with this email already exists");
  }

  const newMember = await prisma.user.create({
    data: {
      name,
      email,
      role,
      wallet: {
        create: {
          balance: 0,
        },
      },
    },
  });

  revalidatePath("/dashboard/members");
  revalidatePath("/dashboard");
  return { success: true, member: newMember };
}

export async function updateMemberRole(adminId: string, memberId: string, newRole: string) {
  const admin = await prisma.user.findUnique({
    where: { id: adminId },
  });
  if (!admin || admin.role !== "ADMIN") {
    throw new Error("Only admins can update roles");
  }

  if (adminId === memberId && newRole !== "ADMIN") {
    throw new Error("You cannot remove your own admin role");
  }

  await prisma.user.update({
    where: { id: memberId },
    data: { role: newRole },
  });

  revalidatePath("/dashboard/members");
  return { success: true };
}

export async function deleteMember(adminId: string, memberId: string) {
  const admin = await prisma.user.findUnique({
    where: { id: adminId },
  });
  if (!admin || admin.role !== "ADMIN") {
    throw new Error("Only admins can delete members");
  }

  if (adminId === memberId) {
    throw new Error("You cannot delete yourself");
  }

  await prisma.user.delete({
    where: { id: memberId },
  });

  revalidatePath("/dashboard/members");
  revalidatePath("/dashboard");
  return { success: true };
}
