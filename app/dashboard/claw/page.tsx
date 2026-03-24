import { getUsers } from "@/actions/wallet";
import { getToyTypes } from "@/actions/claw";
import { ClawClient } from "./claw-client";
import { prisma } from "@/lib/db";

export default async function ClawPage() {
  const [users, toys] = await Promise.all([getUsers(), getToyTypes()]);

  // Simulate logged-in user: Prioritize Admin so settings show up
  const currentUser = users.find((u) => u.role === "ADMIN") || users[0];

  const teamWallet = await prisma.teamWallet.findFirst();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
          🕹️ Virtual Toy Drop
        </h1>
        <p className="text-sm text-zinc-400 mt-1">Play the Claw Machine! 5 Coins per try. Drop the claw and pull toys to the sink.</p>
      </div>

      <ClawClient
        currentUser={{
          id: currentUser.id,
          name: currentUser.name,
          role: currentUser.role,
        }}
        teamBalance={teamWallet?.balance || 0}
        toys={toys}
      />
    </div>
  );
}
