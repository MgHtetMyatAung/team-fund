"use client";

import { useState, useTransition } from "react";
import { createEvent } from "@/actions/wallet";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Plus, Loader2 } from "lucide-react";

interface CreateEventModalProps {
  adminId: string;
}

export function CreateEventModal({ adminId }: CreateEventModalProps) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!title || !description || !targetAmount) {
      setError("Please fill in all fields");
      return;
    }

    startTransition(async () => {
      try {
        const result = await createEvent(
          adminId,
          title,
          description,
          parseFloat(targetAmount)
        );
        setMessage(result.message);
        setTitle("");
        setDescription("");
        setTargetAmount("");
        setTimeout(() => setOpen(false), 1500);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Creating event failed");
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Create Event
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New Event</DialogTitle>
          <DialogDescription>
            Start a new team fundraising or project pool.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div className="space-y-2">
            <Label htmlFor="event-title">Title</Label>
            <Input
              id="event-title"
              type="text"
              placeholder="e.g. Office Dinner"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="event-desc">Description</Label>
            <Input
              id="event-desc"
              type="text"
              placeholder="e.g. For next Friday's celebration"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="event-target">Target Amount (in Coins)</Label>
            <Input
              id="event-target"
              type="number"
              min="1"
              step="0.01"
              placeholder="e.g. 500"
              value={targetAmount}
              onChange={(e) => setTargetAmount(e.target.value)}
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
                Creating...
              </>
            ) : (
              "Create Event"
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
