"use client";

import { useEffect, useRef, useState } from "react";
import { ToyData } from "./claw-3d-scene";

interface Claw2DStageProps {
  toys: ToyData[];
  onWin: (toy: ToyData) => void;
  onDrop: () => void;
  isGameActive: boolean;
  onGameStateChange: (state: string) => void;
}

interface InternalToy extends ToyData {
  x: number;
  y: number;
  width: number;
  collected: boolean;
  vx?: number;
  vy?: number;
}

export function Claw2DStage({ toys: initialPromotionToys, onWin, onDrop, isGameActive, onGameStateChange }: Claw2DStageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef({
    clawX: 400,
    clawY: 100,
    isLowering: false,
    isReturning: false,
    grabbedToy: null as InternalToy | null,
    targetX: 0,
    gameState: "IDLE", 
    toys: initialPromotionToys.map(toy => ({
      ...toy,
      x: toy.position[0] * 35 + 400,
      y: 600,
      width: 50,
      collected: false
    })) as InternalToy[]
  });

  const keys = useRef<Record<string, boolean>>({});

  useEffect(() => {
    const handleDown = (e: KeyboardEvent) => {
      if (["ArrowLeft", "ArrowRight", " "].includes(e.key)) {
        if (isGameActive && !stateRef.current.isReturning) e.preventDefault();
        keys.current[e.key] = true;
      }
    };
    const handleUp = (e: KeyboardEvent) => {
      if (["ArrowLeft", "ArrowRight", " "].includes(e.key)) keys.current[e.key] = false;
    };
    window.addEventListener("keydown", handleDown);
    window.addEventListener("keyup", handleUp);
    return () => {
      window.removeEventListener("keydown", handleDown);
      window.removeEventListener("keyup", handleUp);
    };
  }, [isGameActive]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frame: number;
    const draw = () => {
      const state = stateRef.current;
      const W = canvas.width;
      const H = canvas.height;

      // --- LOGIC ---
      if (isGameActive || state.isReturning) {
        if (!state.isLowering && !state.isReturning) {
          if (keys.current["ArrowLeft"]) state.clawX = Math.max(100, state.clawX - 8);
          if (keys.current["ArrowRight"]) state.clawX = Math.min(W - 100, state.clawX + 8);
          if (keys.current[" "]) {
            state.isLowering = true;
            onGameStateChange("RETURNING");
          }
        } else if (state.isLowering && !state.isReturning) {
          state.clawY += 10;
          // Improved 2D Collision: Check for emojis
          for (const toy of state.toys) {
            if (!toy.collected && Math.abs(state.clawX - toy.x) < 45 && Math.abs(state.clawY - toy.y) < 35) {
              state.grabbedToy = toy;
              state.isLowering = false;
              state.isReturning = true;
              break;
            }
          }
          if (state.clawY > 580) {
            state.isLowering = false;
            state.isReturning = true;
          }
        } else if (state.isReturning) {
          if (state.clawY > 100) {
            state.clawY -= 6;
            if (state.grabbedToy) state.grabbedToy.y = state.clawY + 30;
          } else {
            // Horizontal move to sink at X=80
            if (state.clawX > 100) {
              state.clawX -= 10;
              if (state.grabbedToy) state.grabbedToy.x = state.clawX;
            } else {
              // DROP and Reset
              if (state.grabbedToy) {
                state.grabbedToy.collected = true;
                onWin(state.grabbedToy);
              } else {
                onDrop();
                onGameStateChange("FAIL");
              }
              state.isReturning = false;
              state.grabbedToy = null;
            }
          }
        }
      }

      // --- RENDER ---
      // Premium Dark Background
      const bgGrade = ctx.createLinearGradient(0, 0, 0, H);
      bgGrade.addColorStop(0, "#09090b");
      bgGrade.addColorStop(1, "#18181b");
      ctx.fillStyle = bgGrade;
      ctx.fillRect(0, 0, W, H);
      
      // Sink Pit Overlay
      ctx.fillStyle = "#000";
      ctx.beginPath(); ctx.roundRect(50, H - 150, 100, 100, 20); ctx.fill();
      ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 2; ctx.stroke();

      // Draw Toys with Glow
      state.toys.forEach(toy => {
        if (!toy.collected) {
           ctx.shadowBlur = 15;
           ctx.shadowColor = toy.value > 50 ? "rgba(251, 191, 36, 0.4)" : "rgba(99, 102, 241, 0.4)";
           ctx.font = "50px serif";
           ctx.textAlign = "center";
           ctx.fillText(toy.emoji, toy.x, toy.y);
           ctx.shadowBlur = 0;
        }
      });

      // Machine Frame Elements
      ctx.strokeStyle = "rgba(255,255,255,0.1)";
      ctx.lineWidth = 1;
      for(let i=0; i<W; i+=50) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, H); ctx.stroke(); }

      // Claw Line (Chain)
      ctx.strokeStyle = "#444";
      ctx.lineWidth = 3;
      ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.moveTo(state.clawX, 0); ctx.lineTo(state.clawX, state.clawY); ctx.stroke();
      ctx.setLineDash([]);

      // Premium Claw Head
      ctx.save();
      ctx.translate(state.clawX, state.clawY);
      
      // GLOW Effect
      ctx.shadowBlur = 20;
      ctx.shadowColor = "#6366f1";

      // Base Handle
      ctx.fillStyle = "#27272a";
      ctx.beginPath(); ctx.roundRect(-30, -15, 60, 30, 10); ctx.fill();
      
      const isOpen = !state.isLowering && !state.isReturning && !state.grabbedToy;
      const angle = isOpen ? Math.PI/4 : 0.1;

      // Arms
      ctx.strokeStyle = "#52525b";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      
      // Left Arm
      ctx.save();
      ctx.rotate(-angle);
      ctx.beginPath(); ctx.moveTo(-20, 10); ctx.lineTo(-20, 70); ctx.stroke();
      ctx.restore();
      
      // Right Arm
      ctx.save();
      ctx.rotate(angle);
      ctx.beginPath(); ctx.moveTo(20, 10); ctx.lineTo(20, 70); ctx.stroke();
      ctx.restore();
      
      ctx.restore();

      frame = requestAnimationFrame(draw);
    };

    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [isGameActive, onWin, onDrop, onGameStateChange]);

  return (
    <div className="w-full h-full bg-zinc-950 flex items-center justify-center pointer-events-none overflow-hidden">
      <canvas 
        ref={canvasRef} 
        width={800} 
        height={700} 
        className="w-full h-full object-contain" 
      />
    </div>
  );
}
