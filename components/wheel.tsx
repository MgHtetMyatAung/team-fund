"use client";

import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import confetti from "canvas-confetti";

interface WheelProps {
  prizes: string[];
  onFinish?: (prize: string) => void;
  disabled?: boolean;
}

const COLORS = [
  "#10b981", // emerald-500
  "#3b82f6", // blue-500
  "#f59e0b", // amber-500
  "#ef4444", // red-500
  "#8b5cf6", // violet-500
  "#ec4899", // pink-500
  "#06b6d4", // cyan-500
  "#eab308", // yellow-500
];

export function Wheel({ prizes, onFinish, disabled = false }: WheelProps) {
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);

  const handleSpin = () => {
    if (spinning || disabled || prizes.length === 0) return;
    setSpinning(true);

    const spinDuration = 4000;
    const extraSpins = 5 * 360;
    const randomAngle = Math.floor(Math.random() * 360);
    const newRotation = rotation + extraSpins + randomAngle;

    setRotation(newRotation);

    setTimeout(() => {
      setSpinning(false);
      const degrees = newRotation % 360;
      const anglePerSlice = 360 / prizes.length;
      
      // The pointer is at the top (270 degrees in SVG context, or we can just say 0 points up based on our rotation)
      // Actually, if we rotate the whole SVG, the top is 0 degrees of the unrotated SVG.
      // So the winner slice is determined by reversing the rotation angle:
      // Since it spins clockwise, the slice that lands at the top (0 degrees) would be:
      const sliceIndex = Math.floor((360 - degrees + anglePerSlice / 2) % 360 / anglePerSlice);
      // Wait, let's keep it simple. Let's find the correct slice based on the exact offset
      const normalizedAngle = (360 - (newRotation % 360)) % 360;
      const winnerIndex = Math.floor((normalizedAngle / 360) * prizes.length);
      
      const prize = prizes[winnerIndex];
      if (onFinish) onFinish(prize);
      
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    }, spinDuration);
  };

  const getPieSlicePaths = (numSlices: number) => {
    const paths = [];
    let startAngle = -90; // Start at top
    const anglePerSlice = 360 / numSlices;

    for (let i = 0; i < numSlices; i++) {
      const endAngle = startAngle + anglePerSlice;
      let path = "";

      // Convert angles from degrees to radians
      const startRad = (startAngle * Math.PI) / 180;
      const endRad = (endAngle * Math.PI) / 180;

      const x1 = 50 + 50 * Math.cos(startRad);
      const y1 = 50 + 50 * Math.sin(startRad);

      const x2 = 50 + 50 * Math.cos(endRad);
      const y2 = 50 + 50 * Math.sin(endRad);

      const largeArcFlag = anglePerSlice > 180 ? 1 : 0;

      if (numSlices === 1) {
        path = "M 50,50 m -50,0 a 50,50 0 1,0 100,0 a 50,50 0 1,0 -100,0";
      } else {
        path = `M 50 50 L ${x1} ${y1} A 50 50 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;
      }

      paths.push(path);
      startAngle += anglePerSlice;
    }

    return paths;
  };

  const paths = getPieSlicePaths(Math.max(1, prizes.length));

  return (
    <div className="relative w-64 h-64 mx-auto drop-shadow-2xl">
      {/* Pointer */}
      <div className="absolute top-[-10px] left-1/2 -translate-x-1/2 z-10 text-white drop-shadow-md">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 21l-12-18h24z" />
        </svg>
      </div>

      {/* Wheel SVG */}
      <motion.div
        className="w-full h-full rounded-full overflow-hidden border-4 border-zinc-800 bg-zinc-900 shadow-[0_0_20px_rgba(0,0,0,0.5)] cursor-pointer"
        animate={{ rotate: rotation }}
        transition={{ duration: 4, ease: "circOut" }}
        onClick={handleSpin}
        title={disabled ? "You have already spun!" : "Click to spin!"}
      >
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {prizes.length === 0 ? (
            <circle cx="50" cy="50" r="50" fill={COLORS[0]} />
          ) : (
            paths.map((path, i) => {
               // Calculate center angle for text
               const anglePerSlice = 360 / prizes.length;
               const textAngle = -90 + (i * anglePerSlice) + (anglePerSlice / 2);
               // the text position
               const textRad = (textAngle * Math.PI) / 180;
               const tx = 50 + 30 * Math.cos(textRad);
               const ty = 50 + 30 * Math.sin(textRad);

               return (
                <g key={i}>
                  <path d={path} fill={COLORS[i % COLORS.length]} stroke="currentColor" strokeWidth="0.5" className="text-zinc-900/50" />
                  <text
                    x={tx}
                    y={ty}
                    fill="white"
                    fontSize={prizes.length > 8 ? "4" : "6"}
                    fontWeight="bold"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    transform={`rotate(${textAngle + 90}, ${tx}, ${ty})`}
                    className="drop-shadow-sm truncate select-none text-shadow-sm"
                  >
                    {prizes[i].length > 10 ? prizes[i].slice(0,8) + '...' : prizes[i]}
                  </text>
                </g>
               )
            })
          )}
        </svg>
      </motion.div>
      
      {/* Center Pin */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white shadow-md border-2 border-zinc-300 pointer-events-none" />
    </div>
  );
}
