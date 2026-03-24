import { getUsers } from "@/actions/wallet";
import { getSpinWheels } from "@/actions/spin";
import { SpinClient } from "./spin-client";

export default async function SpinPage() {
  const [users, wheels] = await Promise.all([getUsers(), getSpinWheels()]);

  // Simulate logged-in user
  const currentUser = users.find((u) => u.role === "ADMIN")!;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Spin Wheel</h1>
        <p className="text-sm text-zinc-400 mt-1">Try your luck and win a prize!</p>
      </div>
      
      <SpinClient
        currentUser={{
          id: currentUser.id,
          name: currentUser.name,
          role: currentUser.role,
        }}
        wheels={wheels.map((w) => ({
          id: w.id,
          title: w.title,
          prizes: JSON.parse(w.prizes) as string[],
          participants: w.participants.map((p) => ({
            id: p.id,
            userId: p.userId,
            userName: p.user.name,
            result: p.result,
          })),
        }))}
      />
    </div>
  );
}
