"use client";

import { useState } from "react";
import { Plus, Settings, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { createToyType, deleteToyType } from "@/actions/claw";

// Reusing same type locally
export type ToyType = {
  id: string;
  name: string;
  emoji: string;
  value: number;
  gripStrength: number;
};

interface AdminToySettingsProps {
  isOpen: boolean;
  onClose: () => void;
  adminId: string;
  toys: ToyType[];
}

export function AdminToySettings({ isOpen, onClose, adminId, toys }: AdminToySettingsProps) {
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("");
  const [value, setValue] = useState("10");
  const [grip, setGrip] = useState("0.8");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAddToy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    if (!name || !emoji || !value || !grip) {
      setError("Please fill in all fields.");
      return;
    }

    const val = parseFloat(value);
    const g = parseFloat(grip);

    if (isNaN(val) || val <= 0) {
      setError("Value must be positive.");
      return;
    }
    if (isNaN(g) || g < 0 || g > 1) {
      setError("Grip strength must be between 0.0 and 1.0.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await createToyType(adminId, name, emoji, val, g);
      setName("");
      setEmoji("");
      setValue("10");
      setGrip("0.8");
    } catch (err: any) {
      setError(err.message || "Failed to add toy");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (toyId: string) => {
    if (loading) return;
    setLoading(true);
    try {
      await deleteToyType(adminId, toyId);
    } catch (err: any) {
      alert(err.message || "Failed to delete toy");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-indigo-400">
            <Settings className="h-5 w-5" /> Toy & Machine Settings
          </DialogTitle>
          <DialogDescription className="text-zinc-500">
            Manage the toys, values, and grab difficulty of the claw machine.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6 pt-4">
          <form onSubmit={handleAddToy} className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
             <h4 className="text-sm font-semibold text-zinc-300">Add New Toy</h4>
             
             <div className="grid grid-cols-2 gap-3">
               <Input
                 placeholder="Name (e.g. Rare Bunny)"
                 value={name}
                 onChange={(e) => setName(e.target.value)}
                 required
                 className="col-span-1"
               />
               <Input
                 placeholder="Emoji (e.g. 🐰)"
                 value={emoji}
                 onChange={(e) => setEmoji(e.target.value)}
                 required
                 className="col-span-1"
               />
               <div className="relative">
                 <span className="absolute left-3 top-2.5 text-xs text-zinc-500 font-medium">Value</span>
                 <Input
                   type="number"
                   min="1"
                   step="1"
                   value={value}
                   onChange={(e) => setValue(e.target.value)}
                   required
                   className="pl-12"
                 />
               </div>
               <div className="relative">
                 <span className="absolute left-3 top-2.5 text-xs text-zinc-500 font-medium">Grip (0-1)</span>
                 <Input
                   type="number"
                   min="0.1"
                   max="1"
                   step="0.1"
                   value={grip}
                   onChange={(e) => setGrip(e.target.value)}
                   required
                   className="pl-[75px]"
                 />
               </div>
               <div className="col-span-2 flex justify-end">
                 <Button type="submit" disabled={loading} size="sm" className="bg-indigo-500 hover:bg-indigo-600 text-white">
                    <Plus className="h-4 w-4 mr-1" /> Add Toy
                 </Button>
               </div>
               {error && <p className="col-span-2 text-xs text-red-500">{error}</p>}
             </div>
          </form>

          <div className="space-y-3">
             <h4 className="text-sm font-semibold text-zinc-300">Existing Toys</h4>
             <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
                {toys.length === 0 ? (
                  <p className="text-xs text-zinc-500 text-center py-4">No toys configured. Default fallback will be used.</p>
                ) : (
                  toys.map((toy) => (
                    <div key={toy.id} className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2">
                      <div className="flex items-center gap-3">
                        <span className="text-xl">{toy.emoji}</span>
                        <div>
                          <p className="text-sm font-medium text-zinc-200">{toy.name}</p>
                          <p className="text-[10px] text-zinc-500">Value: {toy.value} | Grip: {toy.gripStrength}</p>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={loading}
                        onClick={() => handleDelete(toy.id)}
                        className="text-red-400 hover:bg-red-500/10 hover:text-red-300"
                      >
                         <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))
                )}
             </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
