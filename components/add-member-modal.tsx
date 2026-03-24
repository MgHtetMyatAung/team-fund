"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { addMember } from "@/actions/members";

interface AddMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  adminId: string;
}

export function AddMemberModal({ isOpen, onClose, adminId }: AddMemberModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("MEMBER");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    if (!name || !email) {
      setError("Please fill in all required fields.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await addMember(adminId, name, email, role);
      onClose();
      setName("");
      setEmail("");
      setRole("MEMBER");
    } catch (err: any) {
      setError(err.message || "Failed to add member");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add New Member</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-300">Name</label>
            <Input
              placeholder="e.g. John Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-300">Email</label>
            <Input
              type="email"
              placeholder="e.g. john@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-300">Role</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRole("MEMBER")}
                className={`py-2 text-sm rounded-lg border transition-all ${
                  role === "MEMBER"
                    ? "border-emerald-500 bg-emerald-500/10 text-emerald-400 font-medium"
                    : "border-zinc-800 bg-zinc-900/50 text-zinc-400 hover:text-white"
                }`}
              >
                MEMBER
              </button>
              <button
                type="button"
                onClick={() => setRole("ADMIN")}
                className={`py-2 text-sm rounded-lg border transition-all ${
                  role === "ADMIN"
                    ? "border-emerald-500 bg-emerald-500/10 text-emerald-400 font-medium"
                    : "border-zinc-800 bg-zinc-900/50 text-zinc-400 hover:text-white"
                }`}
              >
                ADMIN
              </button>
            </div>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <div className="flex justify-end gap-3 pt-4 border-t border-zinc-800/50 mt-6">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Adding..." : "Add Member"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
