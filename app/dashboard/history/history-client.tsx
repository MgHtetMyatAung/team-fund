"use client";

import { motion } from "framer-motion";
import { 
  History, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Coins, 
  CalendarDays, 
  Gift, 
  Disc3,
  Receipt
} from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface HistoryItem {
  id: string;
  type: string;
  amount: number;
  description: string;
  senderId: string | null;
  receiverId: string | null;
  createdAt: Date;
}

export function HistoryClient({ history }: { history: HistoryItem[] }) {
  const getIcon = (type: string) => {
    switch (type) {
      case "MINT": return <Coins className="h-4 w-4" />;
      case "TRANSFER": return <ArrowUpRight className="h-4 w-4" />;
      case "CONTRIBUTION": return <CalendarDays className="h-4 w-4" />;
      case "SETTLEMENT": return <Gift className="h-4 w-4" />;
      case "BILL": return <Receipt className="h-4 w-4" />;
      case "POCKET_CLAIM": return <History className="h-4 w-4" />;
      case "SPIN_WIN": return <Disc3 className="h-4 w-4" />;
      default: return <History className="h-4 w-4" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "MINT": return "text-emerald-400 bg-emerald-400/10";
      case "TRANSFER": return "text-blue-400 bg-blue-400/10";
      case "CONTRIBUTION": return "text-amber-400 bg-amber-400/10";
      case "SETTLEMENT": return "text-violet-400 bg-violet-400/10";
      case "BILL": return "text-red-400 bg-red-400/10";
      case "POCKET_CLAIM": return "text-indigo-400 bg-indigo-400/10";
      case "SPIN_WIN": return "text-pink-400 bg-pink-400/10";
      default: return "text-zinc-400 bg-zinc-400/10";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-white tracking-tight">Audit History</h1>
        <p className="text-sm text-zinc-500">A detailed ledger of all treasury and wallet activities.</p>
      </div>

      <div className="rounded-2xl border border-zinc-800/50 bg-zinc-950/50 overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-800/50 bg-zinc-900/30 text-[11px] uppercase tracking-widest text-zinc-500 font-black">
               <th className="px-6 py-5">Activity</th>
               <th className="px-6 py-5 text-center">Type</th>
               <th className="px-6 py-5 text-right">Amount</th>
               <th className="px-6 py-5 text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/30">
              {history.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-20 text-center text-zinc-600 italic">No events recorded in history yet.</td>
                </tr>
              ) : (
                history.map((item, i) => (
                  <motion.tr 
                    key={item.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="group hover:bg-zinc-900/40 transition-colors"
                  >
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                         <div className={cn("p-2 rounded-xl border border-white/5", getTypeColor(item.type))}>
                            {getIcon(item.type)}
                         </div>
                         <p className="text-sm font-semibold text-zinc-200 group-hover:text-white transition-colors">
                           {item.description}
                         </p>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-center">
                       <span className={cn("px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-tighter", getTypeColor(item.type))}>
                         {item.type}
                       </span>
                    </td>
                    <td className="px-6 py-5 text-right">
                       <p className={cn("text-sm font-bold tracking-tight", 
                         item.amount > 0 ? "text-emerald-400" : item.amount < 0 ? "text-red-400" : "text-zinc-500"
                       )}>
                         {item.amount !== 0 ? `${item.amount > 0 ? '+' : ''}${item.amount.toFixed(2)}` : '—'}
                       </p>
                    </td>
                    <td className="px-6 py-5 text-right">
                       <p className="text-xs font-medium text-zinc-500">
                         {format(item.createdAt, "MMM d, HH:mm")}
                       </p>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
