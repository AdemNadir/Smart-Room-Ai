import { store } from "./store";

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

function buildFromStore(prompt: string): string {
  const { rooms, users, bookings } = store.snapshot();
  const active = bookings.filter((b) => b.status !== "cancelled");
  const cancelled = bookings.filter((b) => b.status === "cancelled").length;
  const upcoming = active.filter((b) => new Date(`${b.date}T${b.endTime}`) >= new Date());
  const byRoom = new Map<string, number>();
  for (const b of active) byRoom.set(b.roomId, (byRoom.get(b.roomId) ?? 0) + 1);
  const topRooms = [...byRoom.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([id, count]) => {
      const room = rooms.find((r) => r.id === id);
      return `${room?.name ?? id} (${count})`;
    });

  return [
    `Analysis for: "${prompt.trim()}"`,
    "",
    "This assistant reads the current demo dataset (rooms, users, and bookings) stored in this browser.",
    "",
    `Rooms: ${rooms.length} · Users: ${users.length} (${users.filter((u) => u.role === "professor").length} professors)`,
    `Bookings: ${bookings.length} total · ${upcoming.length} upcoming · ${cancelled} cancelled`,
    topRooms.length ? `Most booked rooms: ${topRooms.join(", ")}` : "No bookings recorded yet.",
    "",
    "Recommendations:",
    "1. Prefer rooms that are currently marked available for the requested slot.",
    "2. Watch Friday afternoon slots — they are typically lighter and good for extra sessions.",
    "3. Keep additional bookings off official timetable hours to avoid conflicts.",
  ].join("\n");
}

export const mockAi = {
  async analyze(prompt: string): Promise<{ content: string; confidence: number }> {
    await wait(700);
    const text = prompt.trim();
    if (!text) {
      return { content: "Ask a question about rooms, bookings, or utilization.", confidence: 0.4 };
    }
    return { content: buildFromStore(text), confidence: 0.82 };
  },
};
