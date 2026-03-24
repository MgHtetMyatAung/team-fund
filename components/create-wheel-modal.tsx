"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { createSpinWheel } from "@/actions/spin";

interface CreateWheelModalProps {
  isOpen: boolean;
  onClose: () => void;
  adminId: string;
}

export function CreateWheelModal({ isOpen, onClose, adminId }: CreateWheelModalProps) {
  const [title, setTitle] = useState("");
  const [prizes, setPrizes] = useState<string[]>([""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addPrize = () => {
    setPrizes([...prizes, ""]);
  };

  const removePrize = (idx: number) => {
    setPrizes(prizes.filter((_, i) => i !== idx));
  };

  const updatePrize = (idx: number, value: string) => {
    const newPrizes = [...prizes];
    newPrizes[idx] = value;
    setPrizes(newPrizes);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    const validPrizes = prizes.filter((p) => p.trim() !== "");
    if (validPrizes.length < 2) {
      setError("Please add at least 2 prizes to the wheel.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await createSpinWheel(adminId, title, validPrizes);
      onClose();
      setTitle("");
      setPrizes([""]);
    } catch (err: any) {
      setError(err.message || "Failed to create spin wheel");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Create Spin Wheel</DialogTitle>
          <DialogDescription className="text-zinc-500">
            Customize the prizes and title of your new spin wheel game.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-300">
              Wheel Title
            </label>
            <Input
              placeholder="e.g. Free Coffee Roulette"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-300 flex justify-between items-center">
              Prizes
              <Button type="button" variant="outline" size="sm" onClick={addPrize} className="h-7 px-2">
                <Plus className="h-4 w-4 mr-1" /> Add
              </Button>
            </label>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {prizes.map((prize, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <Input
                    placeholder={`Prize ${idx + 1}`}
                    value={prize}
                    onChange={(e) => updatePrize(idx, e.target.value)}
                    required
                  />
                  {prizes.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removePrize(idx)}
                      className="text-red-400 hover:text-red-300 hover:bg-red-950/30"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create Wheel"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
