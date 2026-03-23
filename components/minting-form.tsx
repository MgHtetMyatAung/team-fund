"use client";

import { useState, useTransition } from "react";
import { mintCoins } from "@/actions/wallet";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Select, Label } from "@/components/ui/input";
import { Sparkles, Loader2 } from "lucide-react";
import confetti from "canvas-confetti";

interface User {
  id: string;
  name: string;
  role: string;
}

interface MintingFormProps {
  adminId: string;
  members: User[];
}

export function MintingForm({ adminId, members }: MintingFormProps) {
  const [targetId, setTargetId] = useState("");
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!targetId || !amount) {
      setError("Please fill in all fields");
      return;
    }

    startTransition(async () => {
      try {
        const result = await mintCoins(adminId, targetId, parseFloat(amount));
        setMessage(result.message);
        setAmount("");
        setTargetId("");

        // 🎉 Confetti celebration
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ["#10b981", "#14b8a6", "#34d399", "#6ee7b7", "#fbbf24"],
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Minting failed");
      }
    });
  };

  return (
    <Card className="border-emerald-500/10 hover:border-emerald-500/20 transition-colors">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Sparkles className="h-5 w-5 text-emerald-400" />
          Mint Coins
        </CardTitle>
        <p className="text-xs text-zinc-500">
          Admin only — Create new coins for team members
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="mint-target">Target Member</Label>
            <Select
              id="mint-target"
              value={targetId}
              onChange={(e) => setTargetId(e.target.value)}
            >
              <option value="" className="bg-zinc-900">
                Select member...
              </option>
              {members.map((user) => (
                <option key={user.id} value={user.id} className="bg-zinc-900">
                  {user.name}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="mint-amount">Amount</Label>
            <Input
              id="mint-amount"
              type="number"
              min="1"
              step="0.01"
              placeholder="Enter amount to mint..."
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
              ✨ {message}
            </div>
          )}

          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Minting...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Mint Coins
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
