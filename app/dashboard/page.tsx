import { getUsers, getEvents, getTeamWalletData } from "@/actions/wallet";
import { Wallet, Landmark, CalendarDays } from "lucide-react";
import { DashboardClient } from "./dashboard-client";

export default async function DashboardPage() {
  const [users, events, teamWallet] = await Promise.all([
    getUsers(),
    getEvents(),
    getTeamWalletData(),
  ]);

  // For now, simulate logged-in user as Alice Admin (first admin)
  const currentUser = users.find((u) => u.role === "ADMIN")!;
  const members = users.filter((u) => u.role === "MEMBER");

  return (
    <DashboardClient
      currentUser={{
        id: currentUser.id,
        name: currentUser.name,
        role: currentUser.role,
        walletBalance: currentUser.wallet?.balance ?? 0,
      }}
      users={users.map((u) => ({
        id: u.id,
        name: u.name,
        role: u.role,
      }))}
      members={members.map((m) => ({
        id: m.id,
        name: m.name,
        role: m.role,
      }))}
      teamWalletBalance={teamWallet.balance}
      events={events.map((e) => ({
        id: e.id,
        title: e.title,
        description: e.description,
        targetAmount: e.targetAmount,
        currentPool: e.currentPool,
        status: e.status,
        contributionCount: e.contributions.length,
      }))}
      statIcons={{
        wallet: "Wallet",
        team: "Landmark",
        events: "CalendarDays",
      }}
    />
  );
}
