/**
 * Real API client — calls the FastAPI backend via Vite proxy (/api → http://127.0.0.1:8000).
 *
 * The Vite dev server configures: proxy: { "/api": "http://127.0.0.1:8000" }
 * So all /api/... fetches resolve to the running backend without CORS issues.
 *
 * Every function mirrors the mock API shape exactly. UI code imports from "@/api"
 * and stays unchanged — the `api` barrel re-exports real methods when IS_DEMO=false.
 *
 * NOTE: Functions return shapes that match the mock API exactly, with type
 * conversion happening in the `api` barrel re-export.
 */

// Real API base is derived from the Vite proxy: /api → http://127.0.0.1:8000
const REAL_BASE = "/api";

// ---- Rooms ----

export const realRoomsApi = {
  async list(filters: {
    query?: string;
    capacity?: number;
    equipment?: string[];
    building?: string;
    date?: string;
    startTime?: string;
    endTime?: string;
    preferred_room_type?: string;
  } = {}): Promise<{ rooms: any[]; total: number }> {
    const params = new URLSearchParams();
    if (filters.query) params.append("query", filters.query || "");
    if (filters.capacity !== undefined)
      params.append("capacity", String(filters.capacity));
    if (filters.equipment?.length) params.append("equipment", filters.equipment.join(","));
    if (filters.building) params.append("building", filters.building);
    if (filters.date) params.append("date", filters.date);
    if (filters.startTime) params.append("startTime", filters.startTime);
    if (filters.endTime) params.append("endTime", filters.endTime);
    if (filters.preferred_room_type) params.append("preferred_room_type", filters.preferred_room_type);

    const res = await fetch(`${REAL_BASE}/rooms?${params.toString()}`);
    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      throw new Error(`Rooms API ${res.status}: ${txt}`);
    }
    return res.json();
  },

  async get(id: string): Promise<{ room: any }> {
    const res = await fetch(`${REAL_BASE}/rooms/${id}`);
    if (!res.ok) throw new Error("Room not found");
    return res.json();
  },

  async buildings(): Promise<{ buildings: string[] }> {
    const res = await fetch(`${REAL_BASE}/rooms/buildings/`);
    if (!res.ok) throw new Error("Failed to fetch buildings");
    return res.json();
  },

  async equipment(): Promise<{ equipment: string[] }> {
    const res = await fetch(`${REAL_BASE}/rooms/equipment/`);
    if (!res.ok) throw new Error("Failed to fetch equipment");
    return res.json();
  },
};

// ---- Bookings ----

export const realBookingsApi = {
  async list(professorId?: string): Promise<{ bookings: any[] }> {
    const res = await fetch(`${REAL_BASE}/bookings/my?professor_id=${professorId || ""}`);
    if (!res.ok) throw new Error("Failed to fetch bookings");
    return res.json();
  },

  async create(input: {
    room_id: string;
    professor_id: string;
    session_date: string;
    start_time: string;
    end_time: string;
    course: string;
    group_code?: string;
    student_count: number;
    status?: "confirmed" | "pending" | "cancelled";
  }): Promise<{ booking_id: string; status: string }> {
    const res = await fetch(`${REAL_BASE}/bookings/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || "Failed to create booking");
    }
    return res.json();
  },

  async cancel(booking_id: string, professor_id: string): Promise<{ status: string }> {
    const res = await fetch(`${REAL_BASE}/bookings/`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ booking_id, professor_id }),
    });
    if (!res.ok) throw new Error("Failed to cancel booking");
    return res.json();
  },
};

// ---- Stats ----

export const realStatsApi = {
  async overview(): Promise<{
    total_rooms: number;
    active_rooms: number;
    total_users: number;
    total_professors: number;
    total_admins: number;
    total_bookings: number;
    upcoming_bookings: number;
    cancelled_bookings: number;
    avg_utilization: number;
    total_hours: number;
  }> {
    const res = await fetch(`${REAL_BASE}/admin/metrics`);
    if (!res.ok) throw new Error("Failed to fetch metrics");
    const data = await res.json();
    return data.metrics;
  },
};

// ---- AI ----

export const realAiApi = {
  async parse(text: string): Promise<{ extracted: any; ready: boolean }> {
    const res = await fetch(`${REAL_BASE}/rooms/ai-parse`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      throw new Error(`AI parse ${res.status}: ${txt}`);
    }
    return res.json();
  },

  async search(text: string): Promise<{ criteria: any; available_rooms: any[] }> {
    const res = await fetch(`${REAL_BASE}/rooms/ai-search`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      throw new Error(`AI search ${res.status}: ${txt}`);
    }
    return res.json();
  },

  async adminChat(text: string): Promise<{ response: string; grounded: boolean; facts_used: string[]; method: string }> {
    const res = await fetch(`${REAL_BASE}/admin/ai-chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      throw new Error(`Admin AI chat ${res.status}: ${txt}`);
    }
    return res.json();
  },
};