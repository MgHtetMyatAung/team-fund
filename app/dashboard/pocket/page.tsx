import { getUsers } from "@/actions/wallet";
import { getPockets } from "@/actions/pocket";
import { PocketClient } from "./pocket-client";

export default async function PocketPage() {
  const [users, pockets] = await Promise.all([getUsers(), getPockets()]);

  // Simulate logged-in user
  const currentUser = users.find((u) => u.role === "ADMIN")!;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
          💰 Pocket Coins
        </h1>
        <p className="text-sm text-zinc-400 mt-1">Claim random amounts from team drops!</p>
      </div>

      <PocketClient
        currentUser={{
          id: currentUser.id,
          name: currentUser.name,
          role: currentUser.role,
        }}
        pockets={pockets.map((p) => ({
          id: p.id,
          title: p.title,
          totalAmount: p.totalAmount,
          totalMembers: p.totalMembers,
          remainingAmount: p.remainingAmount,
          claims: p.claims.map((c) => ({
            id: c.id,
            userId: c.userId,
            userName: c.user.name,
            amount: c.amount,
            createdAt: c.createdAt,
          })),
          createdAt: p.createdAt,
        }))}
      />
    </div>
  );
}
