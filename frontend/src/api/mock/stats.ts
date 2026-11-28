import type { OverviewStats, RoomUtilization, TimeSeriesPoint } from "../types";
import { store } from "./store";

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

function hoursBetween(start: string, end: string): number {
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  return Math.max(0, (eh! * 60 + em! - (sh! * 60 + sm!)) / 60);
}

function isoDaysAgo(n: number): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

export const mockStats = {
  async overview(): Promise<OverviewStats> {
    await wait(120);
    const { rooms, users, bookings } = store.snapshot();
    const now = new Date();
    const activeBookings = bookings.filter((b) => b.status !== "cancelled");
    const upcoming = activeBookings.filter((b) => new Date(`${b.date}T${b.endTime}`) >= now);
    const totalHours = activeBookings.reduce((sum, b) => sum + hoursBetween(b.startTime, b.endTime), 0);
    const roomHours = rooms.length * 8 * 7;
    const avgUtilization = roomHours === 0 ? 0 : Math.round((totalHours / roomHours) * 100);
    return {
      totalRooms: rooms.length,
      activeRooms: rooms.filter((r) => r.active).length,
      totalUsers: users.length,
      totalProfessors: users.filter((u) => u.role === "professor").length,
      totalAdmins: users.filter((u) => u.role === "admin").length,
      totalBookings: bookings.length,
      upcomingBookings: upcoming.length,
      cancelledBookings: bookings.filter((b) => b.status === "cancelled").length,
      avgUtilization,
      totalHours: Math.round(totalHours),
    };
  },

  async series(days: number): Promise<TimeSeriesPoint[]> {
    await wait(140);
    const { bookings } = store.snapshot();
    const points: TimeSeriesPoint[] = [];
    for (let i = days - 1; i >= 0; i -= 1) {
      const date = isoDaysAgo(i);
      const dayBookings = bookings.filter((b) => b.date === date && b.status !== "cancelled");
      points.push({
        date,
        bookings: dayBookings.length,
        hours: Math.round(dayBookings.reduce((sum, b) => sum + hoursBetween(b.startTime, b.endTime), 0) * 10) / 10,
        uniqueRooms: new Set(dayBookings.map((b) => b.roomId)).size,
        uniqueProfessors: new Set(dayBookings.map((b) => b.userId)).size,
      });
    }
    return points;
  },

  async roomUtilization(): Promise<RoomUtilization[]> {
    await wait(140);
    const { rooms, bookings } = store.snapshot();
    const totalHours = 8 * 7;
    return rooms
      .map((room) => {
        const roomBookings = bookings.filter((b) => b.roomId === room.id && b.status !== "cancelled");
        const bookedHours = roomBookings.reduce((sum, b) => sum + hoursBetween(b.startTime, b.endTime), 0);
        return {
          roomId: room.id,
          roomName: room.name,
          building: room.building,
          capacity: room.capacity,
          totalHours,
          bookedHours: Math.round(bookedHours * 10) / 10,
          utilization: Math.min(100, Math.round((bookedHours / totalHours) * 100)),
          bookingsCount: roomBookings.length,
        };
      })
      .sort((a, b) => b.utilization - a.utilization);
  },
};
