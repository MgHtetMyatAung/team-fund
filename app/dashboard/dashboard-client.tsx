"use client";

import { StatCard } from "@/components/stat-card";
import { EventCard } from "@/components/event-card";
import { TransferModal } from "@/components/transfer-modal";
import { MintingForm } from "@/components/minting-form";
import { Wallet, Landmark, CalendarDays } from "lucide-react";
import { motion } from "framer-motion";

interface DashboardClientProps {
  currentUser: {
    id: string;
    name: string;
    role: string;
    walletBalance: number;
  };
  users: { id: string; name: string; role: string }[];
  members: { id: string; name: string; role: string }[];
  teamWalletBalance: number;
  events: {
    id: string;
    title: string;
    description: string;
    targetAmount: number;
    currentPool: number;
    status: string;
    contributionCount: number;
  }[];
  statIcons: {
    wallet: string;
    team: string;
    events: string;
  };
}

export function DashboardClient({
  currentUser,
  users,
  members,
  teamWalletBalance,
  events,
}: DashboardClientProps) {
  const openEvents = events.filter((e) => e.status === "OPEN");

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-bold text-zinc-100 tracking-tight">
            Dashboard
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            Welcome back, {currentUser.name} 👋
          </p>
        </div>
        <div className="flex items-center gap-3">
          <TransferModal currentUserId={currentUser.id} users={users} />
        </div>
      </motion.div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Your Balance"
          value={currentUser.walletBalance}
          icon={Wallet}
          gradient="bg-emerald-500"
          iconBg="bg-gradient-to-br from-emerald-500 to-teal-600"
          delay={0}
        />
        <StatCard
          title="Team Treasury"
          value={teamWalletBalance}
          icon={Landmark}
          gradient="bg-violet-500"
          iconBg="bg-gradient-to-br from-violet-500 to-purple-600"
          delay={0.1}
        />
        <StatCard
          title="Active Events"
          value={openEvents.length}
          icon={CalendarDays}
          prefix="📅"
          gradient="bg-amber-500"
          iconBg="bg-gradient-to-br from-amber-500 to-orange-600"
          delay={0.2}
        />
      </div>

      {/* Main Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Events Column */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-zinc-200">Events</h2>
            <span className="text-xs text-zinc-500">
              {events.length} total · {openEvents.length} open
            </span>
          </div>
          {events.length === 0 ? (
            <div className="rounded-2xl border border-zinc-800/50 bg-zinc-900/50 p-12 text-center">
              <CalendarDays className="mx-auto h-10 w-10 text-zinc-700 mb-3" />
              <p className="text-sm text-zinc-500">No events yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {events.map((event, i) => (
                <EventCard
                  key={event.id}
                  {...event}
                  delay={0.3 + i * 0.1}
                />
              ))}
            </div>
          )}
        </div>

        {/* Admin Sidebar */}
        <div className="space-y-4">
          {currentUser.role === "ADMIN" && (
            <MintingForm adminId={currentUser.id} members={members} />
          )}

          {/* Quick Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="rounded-2xl border border-zinc-800/50 bg-zinc-900/80 backdrop-blur-xl p-6 space-y-4"
          >
            <h3 className="text-sm font-semibold text-zinc-300">Team Members</h3>
            <div className="space-y-3">
              {users.map((user) => (
                <div
                  key={user.id}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-gradient-to-br from-zinc-700 to-zinc-600 flex items-center justify-center text-xs font-bold text-zinc-300">
                      {user.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-zinc-300">
                        {user.name}
                      </p>
                      <p className="text-[11px] text-zinc-600">{user.role}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
