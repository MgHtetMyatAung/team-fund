import { getEvents, getUsers } from "@/actions/wallet";
import { EventsClient } from "./events-client";

export default async function EventsPage() {
  const [users, events] = await Promise.all([getUsers(), getEvents()]);

  // Simulate logged-in user
  const currentUser = users.find((u) => u.role === "ADMIN")!;

  return (
    <EventsClient
      currentUser={{
        id: currentUser.id,
        name: currentUser.name,
        role: currentUser.role,
      }}
      events={events.map((e) => ({
        id: e.id,
        title: e.title,
        description: e.description,
        targetAmount: e.targetAmount,
        currentPool: e.currentPool,
        status: e.status,
        contributionCount: e.contributions.length,
      }))}
    />
  );
}
