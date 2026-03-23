"use client";

import { useState, useTransition } from "react";
import { EventCard } from "@/components/event-card";
import { CreateEventModal } from "@/components/create-event-modal";
import { ContributeModal } from "@/components/contribute-modal";
import { settleEvent } from "@/actions/wallet";
import { CalendarDays, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

interface EventsClientProps {
  currentUser: {
    id: string;
    name: string;
    role: string;
  };
  events: {
    id: string;
    title: string;
    description: string;
    targetAmount: number;
    currentPool: number;
    status: string;
    contributionCount: number;
  }[];
}

export function EventsClient({ currentUser, events }: EventsClientProps) {
  const [contributeEventId, setContributeEventId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleContribute = (eventId: string) => {
    setContributeEventId(eventId);
  };

  const handleSettle = (eventId: string) => {
    if (confirm("Are you sure you want to settle this event?")) {
      startTransition(async () => {
        try {
          const result = await settleEvent(currentUser.id, eventId);
          alert(result.message);
        } catch (err) {
          alert(err instanceof Error ? err.message : "Settle failed");
        }
      });
    }
  };

  const selectedEvent = events.find((e) => e.id === contributeEventId);

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-bold text-zinc-100 tracking-tight">
            Team Events
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            Manage funding campaigns and community pools.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {currentUser.role === "ADMIN" && (
            <CreateEventModal adminId={currentUser.id} />
          )}
        </div>
      </motion.div>

      {/* Events List */}
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {events.length === 0 ? (
          <div className="col-span-full rounded-2xl border border-zinc-800/50 bg-zinc-900/50 p-12 text-center">
            <CalendarDays className="mx-auto h-10 w-10 text-zinc-700 mb-3" />
            <p className="text-sm text-zinc-500">No events found.</p>
          </div>
        ) : (
          events.map((event, i) => (
            <EventCard
              key={event.id}
              {...event}
              delay={i * 0.1}
              onContribute={
                currentUser.role === "MEMBER" ? handleContribute : undefined
              }
              onSettle={
                currentUser.role === "ADMIN" ? handleSettle : undefined
              }
            />
          ))
        )}
      </div>

      {/* Contribute Modal */}
      {selectedEvent && (
        <ContributeModal
          memberId={currentUser.id}
          eventId={selectedEvent.id}
          eventTitle={selectedEvent.title}
          isOpen={!!contributeEventId}
          onOpenChange={(open) => {
            if (!open) setContributeEventId(null);
          }}
        />
      )}
    </div>
  );
}
