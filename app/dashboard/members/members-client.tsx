"use client";

import { useState } from "react";
import { Plus, MoreVertical, Shield, User as UserIcon, Trash2, Coins } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AddMemberModal } from "@/components/add-member-modal";
import { updateMemberRole, deleteMember } from "@/actions/members";
import { cn } from "@/lib/utils";

type MemberData = {
  id: string;
  name: string;
  email: string;
  role: string;
  balance: number;
  joinedAt: Date;
};

interface MembersClientProps {
  currentUser: { id: string; name: string; role: string };
  users: MemberData[];
}

export function MembersClient({ currentUser, users }: MembersClientProps) {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);

  const handleToggleRole = async (member: MemberData) => {
    if (loadingId) return;
    if (member.id === currentUser.id && member.role === "ADMIN") {
      alert("You cannot remove your own admin role.");
      return;
    }
    setLoadingId(member.id);
    const newRole = member.role === "ADMIN" ? "MEMBER" : "ADMIN";
    try {
      await updateMemberRole(currentUser.id, member.id, newRole);
    } catch (err: any) {
      alert(err.message || "Failed to update role");
    } finally {
      setLoadingId(null);
      setOpenDropdownId(null);
    }
  };

  const handleDelete = async (member: MemberData) => {
    if (loadingId) return;
    if (member.id === currentUser.id) {
      alert("You cannot delete yourself.");
      return;
    }
    if (!confirm(`Are you sure you want to delete ${member.name}? This cannot be undone.`)) {
      setOpenDropdownId(null);
      return;
    }
    setLoadingId(member.id);
    try {
      await deleteMember(currentUser.id, member.id);
    } catch (err: any) {
      alert(err.message || "Failed to delete member");
    } finally {
      setLoadingId(null);
      setOpenDropdownId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mt-4">
        <h2 className="text-xl font-semibold text-white">All Members</h2>
        {currentUser.role === "ADMIN" && (
          <Button
            onClick={() => setIsAddModalOpen(true)}
            className="bg-emerald-500 hover:bg-emerald-600 text-white"
          >
            <Plus className="mr-2 h-4 w-4" /> Add Member
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {users.map((user) => (
          <div
            key={user.id}
            className="relative flex flex-col rounded-2xl border border-zinc-800/50 bg-zinc-900/50 p-5 transition-all hover:bg-zinc-800/30 group"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-800 text-zinc-300">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-semibold text-zinc-100 flex items-center gap-2">
                    {user.name}
                    {user.role === "ADMIN" && (
                      <Shield className="h-3.5 w-3.5 text-emerald-400" />
                    )}
                  </h3>
                  <p className="text-xs text-zinc-400">{user.email}</p>
                </div>
              </div>

              {currentUser.role === "ADMIN" && (
                <div className="relative">
                  <button
                    onClick={() => setOpenDropdownId(openDropdownId === user.id ? null : user.id)}
                    className="p-1.5 rounded-md text-zinc-500 hover:text-white hover:bg-zinc-800 transition-colors"
                  >
                    <MoreVertical className="h-4 w-4" />
                  </button>

                  {openDropdownId === user.id && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setOpenDropdownId(null)} />
                      <div className="absolute right-0 top-full mt-2 w-40 z-20 rounded-xl border border-zinc-800 bg-zinc-900 shadow-xl overflow-hidden py-1">
                        <button
                          onClick={() => handleToggleRole(user)}
                          disabled={loadingId === user.id}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-800 transition-colors hover:text-white disabled:opacity-50"
                        >
                          {user.role === "ADMIN" ? (
                             <><UserIcon className="h-4 w-4" /> Make Member</>
                          ) : (
                             <><Shield className="h-4 w-4 text-emerald-400" /> Make Admin</>
                          )}
                        </button>
                        <button
                          onClick={() => handleDelete(user)}
                          disabled={loadingId === user.id}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors disabled:opacity-50"
                        >
                          <Trash2 className="h-4 w-4" /> Delete User
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between mt-auto pt-4 border-t border-zinc-800/50">
              <div className="flex items-center gap-1.5 font-medium text-zinc-300">
                <Coins className="h-4 w-4 text-emerald-500" />
                {user.balance.toFixed(2)}
              </div>
              <p className="text-[10px] text-zinc-500 font-medium">
                Joined {new Date(user.joinedAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        ))}
      </div>

      <AddMemberModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        adminId={currentUser.id}
      />
    </div>
  );
}
