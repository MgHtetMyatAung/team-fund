"use client";

import { useState, useCallback, useMemo, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { startManualClawGame, claimManualClawWin } from "@/actions/claw";
import { Coins, Settings, Info, Trophy, Ghost } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import confetti from "canvas-confetti";
import { AdminToySettings, ToyType } from "@/components/admin-toy-settings";
import { Claw2DStage } from "./claw-2d-scene";
import { ToyData } from "./claw-3d-scene";

interface ClawClientProps {
  currentUser: { id: string; name: string; role: string };
  teamBalance: number;
  toys: ToyType[];
}

export function ClawClient({ currentUser, teamBalance, toys: adminToys }: ClawClientProps) {
  const [gameState, setGameState] = useState<"IDLE" | "PLAYING" | "RETURNING" | "WIN" | "FAIL" | "DROPPED">("IDLE");
  const [result, setResult] = useState<ToyData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [gameKey, setGameKey] = useState(0); // For resetting the 3D scene
  
  const keys = useRef<Record<string, boolean>>({});

  useEffect(() => {
    const down = (e: KeyboardEvent) => (keys.current[e.key] = true);
    const up = (e: KeyboardEvent) => (keys.current[e.key] = false);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  const gameToys = useMemo<ToyData[]>(() => {
    console.log("Generating Game Toys. AdminToys length:", adminToys?.length);
    const toysArr = Array.from({ length: 12 }).map((_, i) => {
      const template = adminToys?.length > 0 
        ? adminToys[i % adminToys.length] 
        : { id: "default", name: "Toy", emoji: "🧸", value: 10, gripStrength: 0.9 };
      
      const toy = {
        id: `toy-${i}-${gameKey}`,
        typeId: template.id,
        name: template.name,
        emoji: template.emoji,
        value: template.value,
        gripStrength: template.gripStrength,
        position: [(Math.random() - 0.5) * 12, 2, (Math.random() - 0.5) * 12] as [number, number, number],
      };
      return toy;
    });
    console.log("Generated Toys:", toysArr);
    return toysArr;
  }, [adminToys, gameKey]);

  const handleStart = async () => {
    if (gameState !== "IDLE" && gameState !== "WIN" && gameState !== "FAIL" && gameState !== "DROPPED") return;
    
    if (currentUser.role !== "MEMBER" && currentUser.role !== "ADMIN") {
      setError("Please sign in properly to play.");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      if (currentUser.role !== "ADMIN") {
        await startManualClawGame(currentUser.id);
      }
      setGameState("PLAYING");
      setGameKey(k => k + 1);
    } catch (err: any) {
      setError(err.message || "Failed to start game.");
    } finally {
      setLoading(false);
    }
  };

  const handleWin = async (toy: ToyData) => {
    setResult(toy);
    setGameState("WIN");
    try {
      if (currentUser.role !== "ADMIN") {
        await claimManualClawWin(currentUser.id, toy.typeId);
      }
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#6366f1", "#ffffff", "#4f46e5"]
      });
    } catch (err: any) {
      console.error(err);
      setError("Win recorded, but balance update failed.");
    }
  };

  const handleDrop = () => {
     setGameState("DROPPED");
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto select-none px-4 pb-12">
       {/* Header Stats */}
       <div className="flex items-center justify-between">
         <div className="flex items-center gap-6">
            <div className="flex items-center gap-3 bg-zinc-900/80 backdrop-blur-md px-5 py-2.5 rounded-2xl border border-zinc-800 shadow-lg">
              <Coins className="h-5 w-5 text-amber-400" />
              <p className="text-sm font-semibold text-zinc-300">
                Wallet Balance: <span className="font-bold text-white ml-2 text-lg">{teamBalance} Coins</span>
              </p>
            </div>
            <div className="hidden lg:flex items-center gap-2 text-xs font-bold text-zinc-500 uppercase tracking-tighter">
              <Info className="h-3 w-3" />
              Use Arrows to move, Space to drop
            </div>
         </div>
         
         <div className="flex gap-2">
           {currentUser.role === "ADMIN" && (
             <Button onClick={() => setIsAdminOpen(true)} variant="outline" className="bg-indigo-500/10 text-indigo-400 border-indigo-500/20 hover:bg-indigo-500/20">
                <Settings className="h-4 w-4 mr-2" /> Settings
             </Button>
           )}
           <Button variant="ghost" className="text-zinc-500 hover:text-white">How to Play</Button>
         </div>
       </div>

       {/* MAIN 3D INTERFACE */}
       <div className="relative group">
         <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-[44px] blur opacity-20 group-hover:opacity-30 transition duration-1000"></div>
         
         <div className="relative bg-zinc-950 rounded-[40px] border-[10px] border-zinc-900 shadow-2xl overflow-hidden h-[700px] ring-1 ring-white/10">
            {/* 3D Canvas Stage */}
              <div className="absolute inset-0 z-0">
                <Claw2DStage 
                  key={gameKey}
                  toys={gameToys} 
                  onWin={handleWin} 
                  onDrop={handleDrop}
                  isGameActive={gameState === "PLAYING"}
                  onGameStateChange={(s) => setGameState(s as any)}
                />
              </div>

            {/* In-Game HUD Overlays */}
            <div className="absolute inset-x-8 top-8 flex justify-between pointer-events-none z-10">
               <div className="flex flex-col gap-2">
                 <div className="bg-zinc-950/80 backdrop-blur-xl border border-white/10 px-6 py-4 rounded-3xl shadow-2xl ring-1 ring-white/5">
                   <h1 className="text-2xl font-black text-white italic tracking-tighter leading-none">CLASSIC CLAW 2D</h1>
                   <p className="text-[10px] uppercase tracking-[0.3em] font-bold text-amber-500 mt-1">Retro Arcade Experience</p>
                 </div>
                 
                 {gameState === "PLAYING" && (
                    <motion.div 
                      initial={{ scale: 0 }} animate={{ scale: 1 }}
                      className="inline-flex items-center gap-2 bg-emerald-500 text-emerald-950 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest"
                    >
                      <div className="h-1.5 w-1.5 rounded-full bg-emerald-950 animate-pulse" />
                      Controller Active
                    </motion.div>
                 )}
               </div>

               <AnimatePresence>
                 {gameState === "IDLE" && (
                   <motion.div 
                     initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }}
                     className="bg-indigo-600 px-8 py-4 rounded-[40px] text-white font-black text-xl shadow-[0_10px_40px_rgba(79,70,229,0.4)] flex flex-col items-center pointer-events-auto"
                   >
                     <span className="text-[10px] opacity-70 uppercase tracking-widest mb-1">Entry Fee</span>
                     <div className="flex items-center gap-2">
                        <Coins className="h-5 w-5" />
                        5.00 COINS
                     </div>
                   </motion.div>
                 )}
               </AnimatePresence>
            </div>

            {/* Result Overlays */}
            <AnimatePresence>
              {(gameState === "WIN" || gameState === "FAIL" || gameState === "DROPPED") && (
                <motion.div 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }} 
                  className="absolute inset-0 z-50 flex items-center justify-center p-8 bg-black/40 backdrop-blur-sm"
                >
                  <motion.div 
                    initial={{ scale: 0.8, y: 50 }} 
                    animate={{ scale: 1, y: 0 }} 
                    className={cn(
                      "max-w-md w-full rounded-[48px] p-12 text-center border-t-4 shadow-[0_30px_100px_rgba(0,0,0,0.8)]",
                      gameState === "WIN" ? "bg-indigo-600 border-indigo-400" : 
                      gameState === "DROPPED" ? "bg-amber-600 border-amber-400" :
                      "bg-zinc-900 border-zinc-700"
                    )}
                  >
                    {gameState === "WIN" ? (
                      <>
                        <div className="bg-white/20 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
                           <Trophy className="h-12 w-12 text-white" />
                        </div>
                        <h2 className="text-4xl font-black text-white mb-4 italic tracking-tighter">MEGA WIN!</h2>
                        <p className="text-white/90 text-lg font-medium mb-8">
                          You secured <b>{result?.name}</b>!<br />
                          <span className="text-white font-black text-3xl mt-4 block">+{result?.value} Coins</span>
                        </p>
                      </>
                    ) : (
                      <>
                        <div className="bg-white/10 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
                           <Ghost className="h-12 w-12 text-white/50" />
                        </div>
                        <h2 className="text-4xl font-black text-white mb-4 italic tracking-tighter uppercase">
                          {gameState === "DROPPED" ? "The Slip!" : "Empty Claw"}
                        </h2>
                        <p className="text-white/80 text-lg mb-8">
                          {gameState === "DROPPED" ? "Heartbreaking! The grip was too weak and the prize fell back!" : "Close, but no cigar. Try aiming for the center next time."}
                        </p>
                      </>
                    )}
                    
                    <Button 
                      onClick={handleStart} 
                      disabled={loading}
                      className="w-full h-18 text-xl font-black rounded-[30px] bg-white text-black hover:bg-zinc-200 border-b-8 border-zinc-300"
                    >
                      {loading ? "PREPARING..." : "PLAY AGAIN"}
                    </Button>
                    <button onClick={() => setGameState("IDLE")} className="mt-6 text-white/60 text-xs font-bold uppercase tracking-widest hover:text-white transition-colors">Return to Lobby</button>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Bottom Controls UI */}
            <div className="absolute inset-x-8 bottom-8 flex items-end justify-between pointer-events-none z-10">
               <div className="flex gap-4 items-end">
                 {/* Visual Control Pad */}
                 <div className="bg-zinc-950/90 backdrop-blur-xl p-6 rounded-[40px] border border-white/10 shadow-2xl flex items-center gap-6">
                    <div className="flex flex-col">
                      <span className="text-[10px] font-black text-zinc-500 tracking-widest mb-3 uppercase">Analog Control</span>
                      <div className="grid grid-cols-3 gap-2">
                         <div />
                         <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center border-b-4 border-zinc-800", keys.current["ArrowUp"] ? "bg-indigo-500 border-indigo-700" : "bg-zinc-900")}>↑</div>
                         <div />
                         <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center border-b-4 border-zinc-800", keys.current["ArrowLeft"] ? "bg-indigo-500 border-indigo-700" : "bg-zinc-900")}>←</div>
                         <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center border-b-4 border-zinc-800", keys.current["ArrowDown"] ? "bg-indigo-500 border-indigo-700" : "bg-zinc-900")}>↓</div>
                         <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center border-b-4 border-zinc-800", keys.current["ArrowRight"] ? "bg-indigo-500 border-indigo-700" : "bg-zinc-900")}>→</div>
                      </div>
                    </div>
                    
                    <div className="h-16 w-px bg-zinc-800 shadow-[1px_0_0_rgba(255,255,255,0.05)]" />
                    
                    <div className="flex flex-col items-center">
                       <span className="text-[10px] font-black text-zinc-500 tracking-widest mb-3 uppercase">Trigger</span>
                       <div className={cn("w-16 h-16 rounded-full border-b-8 shadow-2xl transition-all duration-75 flex items-center justify-center font-black text-white", 
                         keys.current[" "] ? "bg-red-600 border-red-800 translate-y-2" : "bg-red-500 border-red-700")}>
                         S
                       </div>
                    </div>
                 </div>
               </div>

               {gameState === "IDLE" && (
                 <Button
                   size="lg"
                   disabled={loading}
                   onClick={handleStart}
                   className="h-20 px-12 rounded-[32px] text-2xl font-black bg-indigo-600 hover:bg-indigo-700 text-white shadow-[0_20px_50px_rgba(79,70,229,0.5)] transition-all hover:scale-105 active:scale-95 pointer-events-auto border-b-8 border-indigo-800"
                 >
                   {loading ? "INITIALIZING..." : "START GAME"}
                 </Button>
               )}
            </div>
         </div>
       </div>

       {error && (
         <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-red-500/10 border border-red-500/20 text-red-500 px-6 py-4 rounded-3xl text-sm font-semibold text-center max-w-lg mx-auto backdrop-blur-md">
           {error}
         </motion.div>
       )}

       {currentUser.role === "ADMIN" && (
          <AdminToySettings 
            isOpen={isAdminOpen} 
            onClose={() => setIsAdminOpen(false)} 
            adminId={currentUser.id} 
            toys={adminToys} 
          />
       )}
    </div>
  );
}
