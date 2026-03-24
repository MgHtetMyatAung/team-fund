import { getUsers } from "@/actions/wallet";
import { MembersClient } from "./members-client";

export default async function MembersPage() {
  const users = await getUsers();

  // Simulate logged-in user
  const currentUser = users.find((u) => u.role === "ADMIN")!;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Team Members</h1>
        <p className="text-sm text-zinc-400 mt-1">Manage team members and their roles</p>
      </div>
      
      <MembersClient
        currentUser={{
          id: currentUser.id,
          name: currentUser.name,
          role: currentUser.role,
        }}
        users={users.map((u) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          role: u.role,
          balance: u.wallet?.balance || 0,
          joinedAt: u.createdAt,
        }))}
      />
    </div>
  );
}
