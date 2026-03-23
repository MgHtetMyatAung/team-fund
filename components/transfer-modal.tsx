"use client";

import { useState, useTransition } from "react";
import { transferCoins } from "@/actions/wallet";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input, Select, Label } from "@/components/ui/input";
import { ArrowRightLeft, Loader2 } from "lucide-react";

interface User {
  id: string;
  name: string;
  role: string;
}

interface TransferModalProps {
  currentUserId: string;
  users: User[];
}

export function TransferModal({ currentUserId, users }: TransferModalProps) {
  const [open, setOpen] = useState(false);
  const [receiverId, setReceiverId] = useState("");
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const otherUsers = users.filter((u) => u.id !== currentUserId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!receiverId || !amount) {
      setError("Please fill in all fields");
      return;
    }

    startTransition(async () => {
      try {
        const result = await transferCoins(
          currentUserId,
          receiverId,
          parseFloat(amount)
        );
        setMessage(result.message);
        setAmount("");
        setReceiverId("");
        setTimeout(() => setOpen(false), 1500);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Transfer failed");
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <ArrowRightLeft className="h-4 w-4" />
          Transfer
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Transfer Coins</DialogTitle>
          <DialogDescription>
            Send coins to another member or the Team Wallet.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div className="space-y-2">
            <Label htmlFor="transfer-recipient">Recipient</Label>
            <Select
              id="transfer-recipient"
              value={receiverId}
              onChange={(e) => setReceiverId(e.target.value)}
            >
              <option value="" className="bg-zinc-900">
                Select recipient...
              </option>
              <option value="TEAM_WALLET" className="bg-zinc-900">
                🏦 Team Wallet
              </option>
              {otherUsers.map((user) => (
                <option key={user.id} value={user.id} className="bg-zinc-900">
                  {user.name} ({user.role})
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="transfer-amount">Amount</Label>
            <Input
              id="transfer-amount"
              type="number"
              min="1"
              step="0.01"
              placeholder="Enter amount..."
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>

          {error && (
            <div className="rounded-lg bg-red-500/10 border border-red-500/20 px-4 py-2.5 text-sm text-red-400">
              {error}
            </div>
          )}
          {message && (
            <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 px-4 py-2.5 text-sm text-emerald-400">
              {message}
            </div>
          )}

          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Transferring...
              </>
            ) : (
              "Send Coins"
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
