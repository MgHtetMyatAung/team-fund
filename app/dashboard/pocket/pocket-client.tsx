"use client";

import { useState } from "react";
import { Plus, Coins, Trophy, Calendar, PartyPopper, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CreatePocketModal } from "@/components/create-pocket-modal";
import { claimPocket } from "@/actions/pocket";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import confetti from "canvas-confetti";

type ClaimData = {
  id: string;
  userId: string;
  userName: string;
  amount: number;
  createdAt: Date;
};

type PocketData = {
  id: string;
  title: string;
  totalAmount: number;
  totalMembers: number;
  remainingAmount: number;
  claims: ClaimData[];
  createdAt: Date;
};

interface PocketClientProps {
  currentUser: { id: string; name: string; role: string };
  pockets: PocketData[];
}

export function PocketClient({ currentUser, pockets }: PocketClientProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPocketId, setSelectedPocketId] = useState<string | null>(null);
  const [claimingId, setClaimingId] = useState<string | null>(null);

  const selectedPocket = pockets.find((p) => p.id === selectedPocketId);

  const handleClaim = async () => {
    if (!selectedPocket) return;
    setClaimingId(selectedPocket.id);

    try {
      const res = await claimPocket(currentUser.id, selectedPocket.id);
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
        colors: ["#fbbf24", "#f59e0b", "#d97706", "#ffffff"]
      });
      alert(`🎉 You claimed ${res.amount} coins!`);
    } catch (err: any) {
      alert(err.message || "Failed to claim pocket");
    } finally {
      setClaimingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex items-center justify-end">
        {currentUser.role === "ADMIN" && (
          <Button
            onClick={() => setIsModalOpen(true)}
            className="bg-amber-500 hover:bg-amber-600 text-amber-950 font-bold"
          >
            <Plus className="mr-2 h-4 w-4" /> Create Pocket
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Pockets List */}
        <div className="col-span-1 space-y-4">
          {pockets.length === 0 ? (
            <div className="rounded-2xl border border-zinc-800/50 bg-zinc-900/50 p-8 text-center text-zinc-500">
               <Coins className="mx-auto h-8 w-8 mb-3 opacity-20" />
               <p>No pocket coins available yet.</p>
            </div>
          ) : (
            pockets.map((pocket) => {
              const hasClaimed = pocket.claims.some(
                (c) => c.userId === currentUser.id
              );
              const isFull = pocket.claims.length >= pocket.totalMembers;

              return (
                <button
                  key={pocket.id}
                  onClick={() => setSelectedPocketId(pocket.id)}
                  className={cn(
                    "w-full flex flex-col text-left rounded-2xl border p-4 transition-all duration-200",
                    selectedPocketId === pocket.id
                      ? "border-amber-500/50 bg-amber-500/5 shadow-[0_0_20px_rgba(245,158,11,0.1)]"
                      : "border-zinc-800/50 bg-zinc-900/50 hover:bg-zinc-800/50 hover:border-zinc-700/50",
                    (hasClaimed || isFull) && selectedPocketId !== pocket.id && "opacity-70"
                  )}
                >
                   <div className="flex justify-between items-start mb-2 w-full">
                     <h3 className="font-semibold text-zinc-100 truncate flex items-center gap-1.5">
                       <PartyPopper className={cn("h-4 w-4", isFull ? "text-zinc-500" : "text-amber-500")} />
                       {pocket.title}
                     </h3>
                     {hasClaimed ? (
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400">CLAIMED</span>
                     ) : isFull ? (
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-zinc-500/20 text-zinc-400">FINISHED</span>
                     ) : (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 animate-pulse">LIVE</span>
                     )}
                   </div>

                   <p className="text-sm text-zinc-400 flex items-center gap-1.5 mb-1.5">
                     <Coins className="h-3.5 w-3.5 text-zinc-500" /> Total: {pocket.totalAmount}
                   </p>
                   
                   <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden mt-3 mb-1">
                     <div 
                       className={cn("h-full rounded-full transition-all", isFull ? "bg-zinc-500" : "bg-amber-500")}
                       style={{ width: `${(pocket.claims.length / pocket.totalMembers) * 100}%` }}
                     />
                   </div>
                   
                   <div className="flex items-center justify-between w-full mt-2">
                     <span className="text-[10px] text-zinc-500 font-medium">
                       {pocket.claims.length} / {pocket.totalMembers} claimed
                     </span>
                     <ChevronRight className="h-4 w-4 text-zinc-500" />
                   </div>
                </button>
              );
            })
          )}
        </div>

        {/* Selected Pocket details */}
        <div className="col-span-1 lg:col-span-2">
          <AnimatePresence mode="wait">
             {selectedPocket ? (
                <motion.div
                  key={selectedPocket.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="rounded-3xl border border-zinc-800/50 bg-gradient-to-b from-zinc-900 to-zinc-950 p-6 md:p-10 relative overflow-hidden flex flex-col items-center min-h-[500px]"
                >
                  <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-amber-500 via-orange-500 to-red-500" />

                  <div className="text-center mb-8 relative z-10 w-full space-y-4">
                    <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20 shadow-[0_0_30px_rgba(245,158,11,0.2)]">
                      <Coins className="h-10 w-10" />
                    </div>
                    <div>
                      <h3 className="text-3xl font-extrabold text-white tracking-tight">
                        {selectedPocket.title}
                      </h3>
                      <p className="text-sm text-zinc-400 mt-2 flex items-center justify-center gap-2">
                         <Calendar className="h-3.5 w-3.5" /> 
                         {new Date(selectedPocket.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  {/* Claim Status Box */}
                  <div className="w-full max-w-sm rounded-2xl border border-zinc-800 bg-zinc-900/80 p-6 text-center shadow-xl backdrop-blur-sm z-10">
                     {selectedPocket.claims.some((c) => c.userId === currentUser.id) ? (
                        <div className="space-y-3">
                           <p className="text-sm font-medium text-emerald-400">You claimed</p>
                           <p className="text-5xl font-black text-white">
                             {selectedPocket.claims.find((c) => c.userId === currentUser.id)?.amount.toFixed(2)}
                             <span className="text-xl text-zinc-500 ml-1 font-semibold">coins</span>
                           </p>
                           <p className="text-xs text-zinc-500 pt-2">Congratulations!</p>
                        </div>
                     ) : selectedPocket.claims.length >= selectedPocket.totalMembers ? (
                        <div className="space-y-2 py-4">
                           <p className="text-lg font-semibold text-zinc-400">Pocket is empty!</p>
                           <p className="text-sm text-zinc-500">All {selectedPocket.totalMembers} claims have been made.</p>
                        </div>
                     ) : currentUser.role === "ADMIN" ? (
                        <div className="space-y-2 py-4">
                           <p className="text-sm text-zinc-400 leading-relaxed">
                              You are an admin. Only members can open pockets.
                           </p>
                        </div>
                     ) : (
                        <div className="space-y-4">
                           <p className="text-sm text-zinc-400">
                             Hurry! Only {selectedPocket.totalMembers - selectedPocket.claims.length} left!
                           </p>
                           <Button
                             size="lg"
                             className="w-full bg-amber-500 hover:bg-amber-600 text-amber-950 font-bold text-lg h-14 rounded-xl shadow-[0_0_20px_rgba(245,158,11,0.3)] transition-all hover:scale-105"
                             onClick={handleClaim}
                             disabled={claimingId === selectedPocket.id}
                           >
                             {claimingId === selectedPocket.id ? "Opening..." : "OPEN POCKET !"}
                           </Button>
                        </div>
                     )}
                  </div>

                  {/* Active Claims List */}
                  {selectedPocket.claims.length > 0 && (
                     <div className="mt-12 w-full max-w-sm z-10">
                        <h4 className="flex items-center gap-2 text-sm font-semibold text-zinc-400 mb-4 pb-2 border-b border-zinc-800/80">
                           <Trophy className="h-4 w-4 text-amber-500" /> Lucky Claimants
                        </h4>
                        <ul className="space-y-3">
                           {selectedPocket.claims.map((c, i) => (
                             <li
                               key={c.id}
                               className="flex items-center justify-between text-sm py-2 px-3 rounded-lg border border-zinc-800/50 bg-zinc-900/30"
                             >
                                <div className="flex items-center gap-3">
                                   <span className="font-medium text-zinc-300">{c.userName}</span>
                                </div>
                                <span className="font-bold text-amber-400 text-base">
                                   +{c.amount.toFixed(2)}
                                </span>
                             </li>
                           ))}
                        </ul>
                     </div>
                  )}
                  
                  {/* Decorative background blurs */}
                  <div className="absolute top-1/4 -right-12 h-64 w-64 rounded-full bg-amber-500/5 blur-[100px] pointer-events-none" />
                  <div className="absolute -bottom-12 -left-12 h-64 w-64 rounded-full bg-red-500/5 blur-[100px] pointer-events-none" />
                </motion.div>
             ) : (
                <div className="hidden lg:flex flex-col items-center justify-center rounded-3xl border border-dashed border-zinc-800 bg-zinc-950/50 p-8 text-zinc-600 min-h-[500px]">
                  <Coins className="h-16 w-16 mb-4 opacity-30 text-amber-500" />
                  <p className="text-lg">Select a pocket coin to view or claim</p>
                </div>
             )}
          </AnimatePresence>
        </div>
      </div>
      
      <CreatePocketModal
         isOpen={isModalOpen}
         onClose={() => setIsModalOpen(false)}
         adminId={currentUser.id}
      />
    </div>
  );
}
