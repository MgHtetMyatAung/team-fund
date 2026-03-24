"use client";

import { useState } from "react";
import { Plus, Disc3, Trophy, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CreateWheelModal } from "@/components/create-wheel-modal";
import { Wheel } from "@/components/wheel";
import { recordSpinResult } from "@/actions/spin";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

type WheelData = {
  id: string;
  title: string;
  prizes: string[];
  participants: {
    id: string;
    userId: string;
    userName: string;
    result: string;
  }[];
};

interface SpinClientProps {
  currentUser: { id: string; name: string; role: string };
  wheels: WheelData[];
}

export function SpinClient({ currentUser, wheels }: SpinClientProps) {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedWheelId, setSelectedWheelId] = useState<string | null>(null);

  const selectedWheel = wheels.find((w) => w.id === selectedWheelId);

  const handleSpinFinish = async (prize: string) => {
    if (!selectedWheelId) return;
    try {
      await recordSpinResult(currentUser.id, selectedWheelId, prize);
    } catch (err) {
      console.error(err);
      alert("Failed to record your spin. Please try again.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-white">Active Wheels</h2>
        {currentUser.role === "ADMIN" && (
          <Button
            onClick={() => setIsCreateModalOpen(true)}
            className="bg-emerald-500 hover:bg-emerald-600 text-white"
          >
            <Plus className="mr-2 h-4 w-4" /> Create Wheel
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Wheels List */}
        <div className="col-span-1 space-y-4">
          {wheels.length === 0 ? (
            <div className="rounded-2xl border border-zinc-800/50 bg-zinc-900/50 p-8 text-center text-zinc-500">
              <Disc3 className="mx-auto h-8 w-8 mb-3 opacity-20" />
              <p>No spin wheels available yet.</p>
            </div>
          ) : (
            wheels.map((wheel) => {
              const hasSpun = wheel.participants.some(
                (p) => p.userId === currentUser.id
              );
              return (
                <button
                  key={wheel.id}
                  onClick={() => setSelectedWheelId(wheel.id)}
                  className={cn(
                    "w-full flex flex-col text-left rounded-2xl border p-4 transition-all duration-200",
                    selectedWheelId === wheel.id
                      ? "border-emerald-500/50 bg-emerald-500/5 shadow-[0_0_20px_rgba(16,185,129,0.1)]"
                      : "border-zinc-800/50 bg-zinc-900/50 hover:bg-zinc-800/50 hover:border-zinc-700/50",
                    hasSpun && selectedWheelId !== wheel.id && "opacity-60"
                  )}
                >
                  <div className="flex justify-between items-start mb-2 w-full">
                    <h3 className="font-semibold text-zinc-100 truncate">
                      {wheel.title}
                    </h3>
                    {hasSpun && (
                      <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400">
                        SPUN
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-zinc-400 mb-3">
                    {wheel.prizes.length} prizes inside
                  </p>
                  <div className="flex items-center justify-between w-full mt-auto">
                    <span className="text-xs text-zinc-500">
                      {wheel.participants.length} spins total
                    </span>
                    <ChevronRight className="h-4 w-4 text-zinc-500" />
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Selected Wheel Container */}
        <div className="col-span-1 lg:col-span-2">
          <AnimatePresence mode="wait">
            {selectedWheel ? (
              <motion.div
                key={selectedWheel.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="rounded-2xl border border-zinc-800/50 bg-zinc-900/50 p-6 md:p-8 relative overflow-hidden flex flex-col items-center min-h-[500px]"
              >
                <div className="text-center mb-8">
                  <h3 className="text-2xl font-bold text-white mb-2">
                    {selectedWheel.title}
                  </h3>
                  <p className="text-sm text-zinc-400">
                    {currentUser.role === "ADMIN" 
                      ? "You are an admin. Only members can play."
                      : selectedWheel.participants.some(
                          (p) => p.userId === currentUser.id
                        )
                        ? "You've already spun this wheel!"
                        : "Click the wheel to spin & claim your prize!"}
                  </p>
                </div>

                <Wheel
                  prizes={selectedWheel.prizes}
                  onFinish={handleSpinFinish}
                  disabled={
                    currentUser.role === "ADMIN" ||
                    selectedWheel.participants.some(
                      (p) => p.userId === currentUser.id
                    )
                  }
                />

                {/* Recents List */}
                {selectedWheel.participants.length > 0 && (
                  <div className="mt-12 w-full max-w-sm">
                    <h4 className="flex items-center gap-2 text-sm font-semibold text-zinc-300 mb-4 pb-2 border-b border-zinc-800">
                      <Trophy className="h-4 w-4 text-emerald-500" /> Recent Winners
                    </h4>
                    <ul className="space-y-3">
                      {selectedWheel.participants.slice(0, 5).map((p) => (
                        <li
                          key={p.id}
                          className="flex items-center justify-between text-sm"
                        >
                          <span className="text-zinc-400">{p.userName} won:</span>
                          <span className="font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md">
                            {p.result}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </motion.div>
            ) : (
              <div className="hidden lg:flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-800 bg-zinc-950/50 p-8 text-zinc-600 min-h-[500px]">
                <Disc3 className="h-12 w-12 mb-4 opacity-50" />
                <p>Select a wheel from the list to start spinning</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <CreateWheelModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        adminId={currentUser.id}
      />
    </div>
  );
}
