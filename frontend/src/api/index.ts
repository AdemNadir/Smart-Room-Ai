import { ApiError, type Booking, type Room, type RoomWithAvailability, type OverviewStats, type TimeSeriesPoint, type RoomUtilization, type OfficialSession } from "./types";
import { mockAuth } from "./mock/auth";
import { mockAi } from "./mock/ai";
import { mockBookings } from "./mock/bookings";
import { mockUsers } from "./mock/managedUsers";
import { mockRooms } from "./mock/rooms";
import { mockStats } from "./mock/stats";
import { realRoomsApi, realBookingsApi, realStatsApi, realAiApi } from "./realApi";

/**
 * The only door between the UI and the server.
 * Screens import `api` and never know whether data is mocked or real.
 *
 * In development (`IS_DEMO = false`), every method forwards to the real FastAPI
 * backend through the Vite proxy (`/api` → http://127.0.0.1:8000 — vite.config.ts).
 * Set `IS_DEMO = true` to fall back to browser-only synthetic data (no backend needed).
 */
export const IS_DEMO = false;

// ---- Type conversion helpers ----

function backendRoomToFrontend(b: any): RoomWithAvailability {
  return {
    id: b.room_id || b.id,
    name: b.room_name || b.name,
    building: b.building || "",
    capacity: b.capacity || 0,
    equipment: b.equipment || [],
    floor: 1, // backend doesn't store floor; default
    active: b.active !== false,
    status: b.status || "available",
    room_type: b.room_type || "",
  };
}


function backendBookingToFrontend(b: any): Booking {
  return {
    id: b.id || b.booking_id || "",
    userId: b.userId || b.user_id || b.professor_id || "",
    roomId: b.roomId || b.room_id || "",
    roomName: b.roomName || b.room_name || "",
    building: b.building || "",
    date: b.date || b.session_date || "",
    startTime: b.startTime || b.start_time || "",
    endTime: b.endTime || b.end_time || "",
    title: b.title || b.course || "",
    description: b.description || "",
    status: b.status || "confirmed",
    createdAt: b.createdAt || b.created_at || new Date().toISOString(),
  };
}

function frontendBookingToBackend(b: Omit<Booking, "id" | "roomName" | "building" | "status" | "createdAt"> & { status?: Booking["status"] }): any {
  return {
    room_id: b.roomId,
    professor_id: b.userId,
    session_date: b.date,
    start_time: b.startTime,
    end_time: b.endTime,
    course: b.title,
    group_code: "",
    student_count: 1, // default
    status: b.status || "confirmed",
  };
}

function backendStatsToFrontend(s: any): OverviewStats {
  return {
    totalRooms: s.totalRooms ?? s.total_rooms ?? 0,
    activeRooms: s.activeRooms ?? s.active_rooms ?? 0,
    totalUsers: s.totalUsers ?? s.total_users ?? 0,
    totalProfessors: s.totalProfessors ?? s.total_professors ?? 0,
    totalAdmins: s.totalAdmins ?? s.total_admins ?? 0,
    totalBookings: s.totalBookings ?? s.total_bookings ?? 0,
    upcomingBookings: s.upcomingBookings ?? s.upcoming_bookings ?? 0,
    cancelledBookings: s.cancelledBookings ?? s.cancelled_bookings ?? 0,
    avgUtilization: s.avgUtilization ?? s.avg_utilization ?? 0,
    totalHours: s.totalHours ?? s.total_hours ?? 0,
  };
}

// ---- API methods (real or mock depending on IS_DEMO) ----

const realAuth = mockAuth; // backend has no auth endpoint yet

const realRooms = {
  async list(filters: {
    query?: string;
    capacity?: number;
    equipment?: string[];
    building?: string;
    date?: string;
    startTime?: string;
    endTime?: string;
    preferred_room_type?: string;
  } = {}): Promise<RoomWithAvailability[]> {
    if (IS_DEMO) return mockRooms.list(filters);
    const res = await realRoomsApi.list(filters);
    return (res.rooms || []).map(backendRoomToFrontend);
  },

  async get(id: string): Promise<Room> {
    if (IS_DEMO) return mockRooms.get(id);
    const res = await realRoomsApi.get(id);
    return backendRoomToFrontend(res.room || res);
  },

  async update(id: string, patch: Partial<Pick<Room, "name" | "capacity" | "equipment" | "active" | "building" | "floor">>): Promise<Room> {
    if (IS_DEMO) return mockRooms.update(id, patch);
    throw new Error("Update not implemented for real API");
  },

  async buildings(): Promise<string[]> {
    if (IS_DEMO) return mockRooms.buildings();
    const res = await realRoomsApi.buildings();
    return res.buildings || [];
  },

  async equipment(): Promise<string[]> {
    if (IS_DEMO) return mockRooms.equipment();
    const res = await realRoomsApi.equipment();
    return res.equipment || [];
  },

  async officialSessions(): Promise<OfficialSession[]> {
    if (IS_DEMO) return mockRooms.officialSessions();
    const res = await fetch(`${REAL_BASE}/rooms/sessions`).then((r) => r.json());
    return res.sessions || [];
  },
};

const REAL_BASE = "/api";

const realBookings = {
  async list(userId?: string): Promise<Booking[]> {
    if (IS_DEMO) return mockBookings.list(userId);
    const res = await realBookingsApi.list(userId);
    return (res.bookings || []).map(backendBookingToFrontend);
  },

  async create(input: Omit<Booking, "id" | "createdAt" | "roomName" | "building" | "status"> & { status?: Booking["status"] }): Promise<Booking> {
    if (IS_DEMO) return mockBookings.create(input);
    const res = await realBookingsApi.create(frontendBookingToBackend(input));
    return backendBookingToFrontend(res);
  },

  async update(id: string, patch: Partial<Pick<Booking, "title" | "description" | "date" | "startTime" | "endTime" | "roomId">>): Promise<Booking> {
    if (IS_DEMO) return mockBookings.update(id, patch);
    throw new Error("Update not implemented for real API");
  },

  async cancel(id: string): Promise<Booking> {
    if (IS_DEMO) return mockBookings.cancel(id);
    // Backend cancel takes (booking_id, professor_id), but we only have booking id
    // The user is not available here, so this is a simplified call
    await realBookingsApi.cancel(id, "");
    return { id, status: "cancelled" } as Booking;
  },
};

const realStats = {
  async overview(): Promise<OverviewStats> {
    if (IS_DEMO) return mockStats.overview();
    const res = await realStatsApi.overview();
    return backendStatsToFrontend(res);
  },

  async series(days: number): Promise<TimeSeriesPoint[]> {
    if (IS_DEMO) return mockStats.series(days);
    return [];
  },

  async roomUtilization(): Promise<RoomUtilization[]> {
    if (IS_DEMO) return mockStats.roomUtilization();
    return [];
  },
};

const realAi = {
  async analyze(prompt: string): Promise<{ content: string; confidence: number }> {
    if (IS_DEMO) return mockAi.analyze(prompt);
    const res = await realAiApi.search(prompt);
    const text = res.available_rooms.length
      ? `Found ${res.available_rooms.length} rooms:\n` + res.available_rooms.map((r: any) => `• ${r.room_name || r.name} (cap: ${r.capacity})`).join("\n")
      : "No rooms available.";
    return { content: text, confidence: 0.9 };
  },
};

export const api = {
  auth: realAuth,
  rooms: realRooms,
  bookings: realBookings,
  stats: realStats,
  ai: realAi,
  users: mockUsers,
};

export { ApiError };
export type {
  Booking,
  BookingStatus,
  ManagedUser,
  OfficialSession,
  OverviewStats,
  Role,
  Room,
  RoomLiveStatus,
  RoomWithAvailability,
  TimeSeriesPoint,
  User,
  UserActivity,
  UserStatus,
} from "./types";

export { realAiApi };