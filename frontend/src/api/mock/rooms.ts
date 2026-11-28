import { ApiError, type OfficialSession, type Room, type RoomSearchFilters, type RoomWithAvailability } from "../types";
import { OFFICIAL_SESSIONS } from "./catalog";
import { overlaps, store } from "./store";

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

function weekdayOf(date: string): number {
  return new Date(date + "T12:00:00").getDay();
}

function liveStatus(room: Room, date?: string, startTime?: string, endTime?: string): RoomWithAvailability["status"] {
  if (!room.active) return "occupied";
  if (!date || !startTime || !endTime) {
    const today = new Date().toISOString().slice(0, 10);
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    const current = `${hh}:${mm}`;
    const probe = { date: today, roomId: room.id, startTime: current, endTime: current, status: "confirmed" as const };
    const official = OFFICIAL_SESSIONS.some(
      (s) => s.roomId === room.id && s.dayOfWeek === weekdayOf(today) && s.startTime <= current && current < s.endTime,
    );
    if (official) return "occupied";
    const booked = store.snapshot().bookings.some((b) => overlaps(b, probe));
    return booked ? "booked" : "available";
  }
  const probe = { date, roomId: room.id, startTime, endTime, status: "confirmed" as const };
  const official = OFFICIAL_SESSIONS.some(
    (s) => s.roomId === room.id && s.dayOfWeek === weekdayOf(date) && s.startTime < endTime && startTime < s.endTime,
  );
  if (official) return "occupied";
  const booked = store.snapshot().bookings.some((b) => overlaps(b, probe));
  return booked ? "booked" : "available";
}

export const mockRooms = {
  async list(filters: RoomSearchFilters = {}): Promise<RoomWithAvailability[]> {
    await wait(180);
    let rooms = store.snapshot().rooms.filter((r) => r.active);
    const q = filters.query?.trim().toLowerCase();
    if (q) {
      rooms = rooms.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.building.toLowerCase().includes(q) ||
          r.equipment.some((e) => e.toLowerCase().includes(q)),
      );
    }
    if (filters.capacity) rooms = rooms.filter((r) => r.capacity >= filters.capacity!);
    if (filters.building) rooms = rooms.filter((r) => r.building === filters.building);
    if (filters.equipment?.length) {
      rooms = rooms.filter((r) => filters.equipment!.every((e) => r.equipment.includes(e)));
    }
    return rooms.map((room) => ({
      ...room,
      status: liveStatus(room, filters.date, filters.startTime, filters.endTime),
    }));
  },

  async get(id: string): Promise<Room> {
    await wait(80);
    const room = store.snapshot().rooms.find((r) => r.id === id);
    if (!room) throw new ApiError("Room not found.", "not_found");
    return room;
  },

  async update(id: string, patch: Partial<Pick<Room, "name" | "capacity" | "equipment" | "active" | "building" | "floor">>): Promise<Room> {
    await wait(160);
    const rooms = store.snapshot().rooms;
    const index = rooms.findIndex((r) => r.id === id);
    if (index === -1) throw new ApiError("Room not found.", "not_found");
    rooms[index] = { ...rooms[index]!, ...patch };
    store.setRooms(rooms);
    return rooms[index]!;
  },

  async buildings(): Promise<string[]> {
    await wait(40);
    return [...new Set(store.snapshot().rooms.map((r) => r.building))];
  },

  async equipment(): Promise<string[]> {
    await wait(40);
    return [...new Set(store.snapshot().rooms.flatMap((r) => r.equipment))].sort();
  },

  async officialSessions(): Promise<OfficialSession[]> {
    await wait(80);
    return OFFICIAL_SESSIONS;
  },
};
