import { getUsers } from "@/actions/wallet";
import { SettingsClient } from "./settings-client";
import { prisma } from "@/lib/db";

export default async function SettingsPage() {
  const users = await getUsers();

  // Simulate logged-in user
  const currentUser = users.find((u) => u.role === "ADMIN")!;

  // We fetch detailed information about the user, and perhaps overall stats
  const userStats = await prisma.user.findUnique({
    where: { id: currentUser.id },
    include: {
      contributions: true,
      participantSpin: true,
    }
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Settings</h1>
        <p className="text-sm text-zinc-400 mt-1">Manage your personal settings and account</p>
      </div>

      <SettingsClient
        user={{
          id: currentUser.id,
          name: currentUser.name,
          email: currentUser.email,
          role: currentUser.role,
          balance: currentUser.wallet?.balance || 0,
          joinedAt: currentUser.createdAt,
        }}
        stats={{
          contributionsCount: userStats?.contributions.length || 0,
          spinsCount: userStats?.participantSpin.length || 0,
        }}
      />
    </div>
  );
}
