"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { User, Mail, Shield, Calendar, Award, Coins, Loader2 } from "lucide-react";
import { updateProfile } from "@/actions/settings";
import { cn } from "@/lib/utils";

interface SettingsClientProps {
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    balance: number;
    joinedAt: Date;
  };
  stats: {
    contributionsCount: number;
    spinsCount: number;
  };
}

export function SettingsClient({ user, stats }: SettingsClientProps) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    if (!name.trim() || !email.trim()) {
      setMessage({ text: "Name and email cannot be empty", type: "error" });
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      await updateProfile(user.id, name, email);
      setMessage({ text: "Profile updated successfully!", type: "success" });
    } catch (err: any) {
      setMessage({ text: err.message || "Failed to update profile", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Left Column: Basic Details / Editing */}
      <div className="lg:col-span-2 space-y-6">
        <div className="rounded-2xl border border-zinc-800/50 bg-zinc-900/50 p-6 md:p-8">
          <h3 className="text-xl font-semibold text-white mb-6">Profile Details</h3>
          
          <form onSubmit={handleUpdate} className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-300 flex items-center gap-2">
                  <User className="h-4 w-4 text-emerald-500" /> Full Name
                </label>
                <Input
                  className="bg-zinc-900 border-zinc-800 focus-visible:ring-emerald-500/50 text-white"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Name"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-300 flex items-center gap-2">
                  <Mail className="h-4 w-4 text-emerald-500" /> Email Address
                </label>
                <Input
                  type="email"
                  className="bg-zinc-900 border-zinc-800 focus-visible:ring-emerald-500/50 text-white"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>
            </div>

            {message && (
              <div
                className={cn(
                  "px-4 py-3 rounded-xl text-sm font-medium flex items-center gap-2",
                  message.type === "success" 
                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                    : "bg-red-500/10 text-red-400 border border-red-500/20"
                )}
              >
                {message.text}
              </div>
            )}

            <div className="flex justify-end pt-4 border-t border-zinc-800/50">
              <Button
                type="submit"
                disabled={loading || (name === user.name && email === user.email)}
                className="bg-emerald-500 hover:bg-emerald-600 text-white min-w-[140px]"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </div>
          </form>
        </div>
      </div>

      {/* Right Column: Account Stats / Info */}
      <div className="space-y-6">
        <div className="rounded-2xl border border-zinc-800/50 bg-zinc-900/50 p-6">
           <h3 className="text-lg font-semibold text-white mb-6">Account Info</h3>
           
           <div className="space-y-4">
             <div className="flex items-center gap-4">
               <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
                 <Shield className="h-5 w-5" />
               </div>
               <div>
                  <p className="text-xs text-zinc-500 font-medium">System Role</p>
                  <p className="text-sm text-zinc-200 font-semibold">{user.role}</p>
               </div>
             </div>

             <div className="flex items-center gap-4">
               <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
                 <Calendar className="h-5 w-5" />
               </div>
               <div>
                  <p className="text-xs text-zinc-500 font-medium">Joined On</p>
                  <p className="text-sm text-zinc-200 font-semibold">{new Date(user.joinedAt).toLocaleDateString()}</p>
               </div>
             </div>

             <div className="flex items-center gap-4">
               <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400">
                 <Coins className="h-5 w-5" />
               </div>
               <div>
                  <p className="text-xs text-zinc-500 font-medium">Personal Balance</p>
                  <p className="text-sm text-zinc-200 font-semibold">{user.balance.toFixed(2)} coins</p>
               </div>
             </div>
           </div>
        </div>

        <div className="rounded-2xl border border-zinc-800/50 bg-zinc-900/50 p-6">
           <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
             <Award className="h-5 w-5 text-emerald-500" /> Fast Stats
           </h3>
           
           <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4 text-center">
                 <p className="text-2xl font-bold text-white">{stats.contributionsCount}</p>
                 <p className="text-[10px] text-zinc-500 uppercase tracking-wider mt-1">Contributions</p>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4 text-center">
                 <p className="text-2xl font-bold text-white">{stats.spinsCount}</p>
                 <p className="text-[10px] text-zinc-500 uppercase tracking-wider mt-1">Wheel Spins</p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
