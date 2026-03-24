"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { createPocket } from "@/actions/pocket";
import { Coins, Users } from "lucide-react";

interface CreatePocketModalProps {
  isOpen: boolean;
  onClose: () => void;
  adminId: string;
}

export function CreatePocketModal({ isOpen, onClose, adminId }: CreatePocketModalProps) {
  const [title, setTitle] = useState("");
  const [totalAmount, setTotalAmount] = useState("");
  const [totalMembers, setTotalMembers] = useState("3");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    if (!title || !totalAmount || !totalMembers) {
      setError("Please fill in all required fields.");
      return;
    }

    const amt = parseFloat(totalAmount);
    const members = parseInt(totalMembers, 10);

    if (isNaN(amt) || amt <= 0) {
      setError("Amount must be greater than 0");
      return;
    }
    if (isNaN(members) || members < 1) {
      setError("Number of members must be at least 1");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await createPocket(adminId, title, amt, members);
      onClose();
      setTitle("");
      setTotalAmount("");
      setTotalMembers("3");
    } catch (err: any) {
      setError(err.message || "Failed to create pocket coin");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-amber-500">
            <Coins className="h-5 w-5" /> Create Pocket Coin
          </DialogTitle>
          <DialogDescription className="text-zinc-500">
            Drop random coin giveaways for your team members.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-300">Title / Occasion</label>
            <Input
              placeholder="e.g. Weekly Bonus!"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300 flex items-center gap-1">
                <Coins className="h-3 w-3 text-amber-500" /> Total Amount
              </label>
              <Input
                type="number"
                min="0.01"
                step="0.01"
                placeholder="100.00"
                value={totalAmount}
                onChange={(e) => setTotalAmount(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300 flex items-center gap-1">
                <Users className="h-3 w-3 text-blue-500" /> Claimants
              </label>
              <Input
                type="number"
                min="1"
                step="1"
                placeholder="3"
                value={totalMembers}
                onChange={(e) => setTotalMembers(e.target.value)}
                required
              />
            </div>
          </div>

          <p className="text-xs text-zinc-500 mt-2 leading-relaxed">
            The system will randomly split {totalAmount || '0'} coins among the first {totalMembers || '0'} members to claim it.
          </p>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <div className="flex justify-end gap-3 pt-4 border-t border-zinc-800/50 mt-6">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={loading}
              className="border-zinc-800 text-zinc-400 hover:text-white"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={loading}
              className="bg-amber-500 hover:bg-amber-600 text-amber-950 font-semibold"
            >
              {loading ? "Creating..." : "Create Pocket"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
