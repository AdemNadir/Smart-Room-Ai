import type { Booking, ManagedUser, Room, UserActivity } from "../types";
import { MANAGED_USERS, ROOMS, seedActivities, seedBookings } from "./catalog";

const STORAGE_KEY = "smart-room.demo-store.v1";

type StoreState = {
  rooms: Room[];
  users: ManagedUser[];
  bookings: Booking[];
  activities: UserActivity[];
};

function clone<T>(value: T): T {
  return structuredClone(value);
}

function defaultState(): StoreState {
  return {
    rooms: clone(ROOMS),
    users: clone(MANAGED_USERS),
    bookings: seedBookings(),
    activities: seedActivities(),
  };
}

function read(): StoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw) as StoreState;
    if (!parsed?.rooms?.length || !parsed?.users?.length || !Array.isArray(parsed.bookings)) {
      return defaultState();
    }
    return parsed;
  } catch {
    return defaultState();
  }
}

let state = read();

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* quota / private mode: keep in-memory only */
  }
}

export const store = {
  snapshot(): StoreState {
    return clone(state);
  },
  setRooms(rooms: Room[]) {
    state = { ...state, rooms: clone(rooms) };
    persist();
  },
  setUsers(users: ManagedUser[]) {
    state = { ...state, users: clone(users) };
    persist();
  },
  setBookings(bookings: Booking[]) {
    state = { ...state, bookings: clone(bookings) };
    persist();
  },
  addActivity(activity: UserActivity) {
    state = { ...state, activities: [activity, ...state.activities] };
    persist();
  },
  reset() {
    state = defaultState();
    persist();
  },
};

export function overlaps(a: Pick<Booking, "date" | "roomId" | "startTime" | "endTime" | "status">, b: Pick<Booking, "date" | "roomId" | "startTime" | "endTime" | "status">) {
  if (a.status === "cancelled" || b.status === "cancelled") return false;
  if (a.date !== b.date || a.roomId !== b.roomId) return false;
  return a.startTime < b.endTime && b.startTime < a.endTime;
}
