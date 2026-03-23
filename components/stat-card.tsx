"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: number;
  icon: LucideIcon;
  prefix?: string;
  gradient: string;
  iconBg: string;
  delay?: number;
}

export function StatCard({
  title,
  value,
  icon: Icon,
  prefix = "🪙",
  gradient,
  iconBg,
  delay = 0,
}: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: "easeOut" }}
      className={cn(
        "relative overflow-hidden rounded-2xl border border-zinc-800/50 p-6",
        "bg-zinc-900/80 backdrop-blur-xl shadow-xl shadow-black/20"
      )}
    >
      {/* Gradient glow */}
      <div
        className={cn(
          "absolute -top-12 -right-12 h-32 w-32 rounded-full opacity-20 blur-3xl",
          gradient
        )}
      />

      <div className="relative flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium text-zinc-400">{title}</p>
          <div className="flex items-baseline gap-1.5">
            <span className="text-sm">{prefix}</span>
            <motion.span
              className="text-3xl font-bold text-zinc-100 tracking-tight"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: delay + 0.2 }}
            >
              {formatCurrency(value)}
            </motion.span>
          </div>
        </div>
        <div
          className={cn(
            "flex h-12 w-12 items-center justify-center rounded-xl",
            iconBg
          )}
        >
          <Icon className="h-6 w-6 text-white" />
        </div>
      </div>
    </motion.div>
  );
}
