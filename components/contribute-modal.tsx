"use client";

import { useState, useTransition } from "react";
import { contributeToEvent } from "@/actions/wallet";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Loader2 } from "lucide-react";

interface ContributeModalProps {
  memberId: string;
  eventId: string;
  eventTitle: string;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ContributeModal({
  memberId,
  eventId,
  eventTitle,
  isOpen,
  onOpenChange,
}: ContributeModalProps) {
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!amount) {
      setError("Please input an amount");
      return;
    }

    startTransition(async () => {
      try {
        const result = await contributeToEvent(
          memberId,
          eventId,
          parseFloat(amount)
        );
        setMessage(result.message);
        setAmount("");
        setTimeout(() => onOpenChange(false), 1500);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Contribution failed"
        );
      }
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Contribute Coins</DialogTitle>
          <DialogDescription>
            Contribute to "{eventTitle}"
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div className="space-y-2">
            <Label htmlFor="contribute-amount">Amount</Label>
            <Input
              id="contribute-amount"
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
                Processing...
              </>
            ) : (
              "Contribute"
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
