"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Target, Users } from "lucide-react";

interface EventCardProps {
  id: string;
  title: string;
  description: string;
  targetAmount: number;
  currentPool: number;
  status: string;
  contributionCount: number;
  delay?: number;
  onContribute?: (eventId: string) => void;
  onSettle?: (eventId: string) => void;
}

export function EventCard({
  id,
  title,
  description,
  targetAmount,
  currentPool,
  status,
  contributionCount,
  delay = 0,
  onContribute,
  onSettle,
}: EventCardProps) {
  const progress = Math.min((currentPool / targetAmount) * 100, 100);
  const isOverfunded = currentPool >= targetAmount;
  const isClosed = status === "CLOSED";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: "easeOut" }}
    >
      <Card
        className={cn(
          "group hover:border-zinc-700/50 transition-all duration-300",
          isClosed && "opacity-60"
        )}
      >
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="space-y-1 flex-1 min-w-0">
              <CardTitle className="text-base truncate">{title}</CardTitle>
              <p className="text-xs text-zinc-500 line-clamp-1">{description}</p>
            </div>
            <span
              className={cn(
                "ml-3 shrink-0 inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                isClosed
                  ? "bg-zinc-800 text-zinc-400"
                  : isOverfunded
                  ? "bg-amber-500/10 text-amber-400 ring-1 ring-amber-500/20"
                  : "bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20"
              )}
            >
              {isClosed ? "Closed" : isOverfunded ? "Overfunded" : "Open"}
            </span>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Progress bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-400 flex items-center gap-1">
                <Target className="h-3 w-3" />
                {formatCurrency(currentPool)} / {formatCurrency(targetAmount)}
              </span>
              <span
                className={cn(
                  "font-semibold",
                  isOverfunded ? "text-amber-400" : "text-emerald-400"
                )}
              >
                {Math.round(progress)}%
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-zinc-800/80 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 1, delay: delay + 0.3, ease: "easeOut" }}
                className={cn(
                  "h-full rounded-full transition-colors",
                  isOverfunded
                    ? "bg-gradient-to-r from-amber-500 to-yellow-400 shadow-sm shadow-amber-500/30"
                    : "bg-gradient-to-r from-emerald-500 to-teal-400 shadow-sm shadow-emerald-500/30"
                )}
              />
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs text-zinc-500">
              <Users className="h-3.5 w-3.5" />
              <span>
                {contributionCount} contributor{contributionCount !== 1 && "s"}
              </span>
            </div>
            <div className="flex gap-2">
              {!isClosed && onSettle && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => onSettle(id)}
                  className="text-xs"
                >
                  Settle
                </Button>
              )}
              {!isClosed && onContribute && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onContribute(id)}
                  className="text-xs"
                >
                  Contribute
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
