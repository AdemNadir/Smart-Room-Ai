import { ApiError, type Booking } from "../types";
import { overlaps, store } from "./store";

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

function roomMeta(roomId: string) {
  const room = store.snapshot().rooms.find((r) => r.id === roomId);
  if (!room) throw new ApiError("Room not found.", "not_found");
  return room;
}

function assertNoConflict(candidate: Booking, ignoreId?: string) {
  const clash = store.snapshot().bookings.find((b) => b.id !== ignoreId && overlaps(b, candidate));
  if (clash) {
    throw new ApiError("This room is already booked for that time.", "conflict");
  }
}

export const mockBookings = {
  async list(userId?: string): Promise<Booking[]> {
    await wait(160);
    const list = store.snapshot().bookings;
    const filtered = userId ? list.filter((b) => b.userId === userId) : list;
    return filtered.sort((a, b) => `${b.date}T${b.startTime}`.localeCompare(`${a.date}T${a.startTime}`));
  },

  async create(input: Omit<Booking, "id" | "createdAt" | "roomName" | "building" | "status"> & { status?: Booking["status"] }): Promise<Booking> {
    await wait(220);
    if (!input.roomId) throw new ApiError("Room is required.", "validation");
    if (!input.title.trim()) throw new ApiError("Title is required.", "validation");
    if (input.endTime <= input.startTime) throw new ApiError("End time must be after start time.", "validation");
    const room = roomMeta(input.roomId);
    const booking: Booking = {
      ...input,
      id: `b-${Date.now()}`,
      roomName: room.name,
      building: room.building,
      status: input.status ?? "confirmed",
      createdAt: new Date().toISOString(),
    };
    assertNoConflict(booking);
    const bookings = store.snapshot().bookings;
    bookings.unshift(booking);
    store.setBookings(bookings);
    store.addActivity({
      id: `act-${Date.now()}`,
      userId: booking.userId,
      type: "booked_room",
      description: `Booked ${booking.roomName} on ${booking.date} ${booking.startTime}–${booking.endTime}`,
      date: new Date().toISOString(),
    });
    return booking;
  },

  async update(id: string, patch: Partial<Pick<Booking, "title" | "description" | "date" | "startTime" | "endTime" | "roomId">>): Promise<Booking> {
    await wait(200);
    const bookings = store.snapshot().bookings;
    const index = bookings.findIndex((b) => b.id === id);
    if (index === -1) throw new ApiError("Booking not found.", "not_found");
    const current = bookings[index]!;
    let next = { ...current, ...patch };
    if (patch.roomId) {
      const room = roomMeta(patch.roomId);
      next = { ...next, roomName: room.name, building: room.building };
    }
    if (next.endTime <= next.startTime) throw new ApiError("End time must be after start time.", "validation");
    assertNoConflict(next, id);
    bookings[index] = next;
    store.setBookings(bookings);
    return next;
  },

  async cancel(id: string): Promise<Booking> {
    await wait(160);
    const bookings = store.snapshot().bookings;
    const index = bookings.findIndex((b) => b.id === id);
    if (index === -1) throw new ApiError("Booking not found.", "not_found");
    bookings[index] = { ...bookings[index]!, status: "cancelled" };
    store.setBookings(bookings);
    const booking = bookings[index]!;
    store.addActivity({
      id: `act-${Date.now()}`,
      userId: booking.userId,
      type: "cancelled_booking",
      description: `Cancelled ${booking.title} in ${booking.roomName}`,
      date: new Date().toISOString(),
    });
    return booking;
  },
};
