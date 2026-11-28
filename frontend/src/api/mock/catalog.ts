import type { Booking, ManagedUser, OfficialSession, Room, UserActivity } from "../types";

export const ROOMS: Room[] = [
  { id: "r1", name: "Room 101", building: "Building A", capacity: 30, equipment: ["Projector", "Whiteboard", "AC"], floor: 1, active: true },
  { id: "r2", name: "Room 102", building: "Building A", capacity: 45, equipment: ["Projector", "Whiteboard", "AC", "Smart Board"], floor: 1, active: true },
  { id: "r3", name: "Room 201", building: "Building B", capacity: 60, equipment: ["Projector", "Whiteboard", "AC", "Video Conferencing"], floor: 2, active: true },
  { id: "r4", name: "Room 202", building: "Building B", capacity: 35, equipment: ["Projector", "Whiteboard", "AC"], floor: 2, active: true },
  { id: "r5", name: "Lab 1", building: "Building C", capacity: 25, equipment: ["Computers", "Projector", "AC", "Whiteboard"], floor: 1, active: true },
  { id: "r6", name: "Lab 2", building: "Building C", capacity: 25, equipment: ["Computers", "Projector", "AC", "Whiteboard"], floor: 1, active: true },
  { id: "r7", name: "Auditorium", building: "Building D", capacity: 150, equipment: ["Projector", "Sound System", "AC", "Stage", "Video Conferencing"], floor: 1, active: true },
  { id: "r8", name: "Seminar Room A", building: "Building A", capacity: 20, equipment: ["Whiteboard", "AC", "Video Conferencing"], floor: 2, active: true },
  { id: "r9", name: "Seminar Room B", building: "Building A", capacity: 20, equipment: ["Whiteboard", "AC"], floor: 2, active: true },
  { id: "r10", name: "Conference Hall", building: "Building D", capacity: 80, equipment: ["Projector", "Sound System", "AC", "Video Conferencing", "Stage"], floor: 1, active: true },
];

export const MANAGED_USERS: ManagedUser[] = [
  { id: "u-prof-a", displayName: "Prof. A", email: "prof.a@univ.test", role: "professor", status: "active" },
  { id: "u-prof-b", displayName: "Prof. B", email: "prof.b@univ.test", role: "professor", status: "active" },
  { id: "u-admin", displayName: "Admin", email: "admin@univ.test", role: "admin", status: "active" },
  { id: "u-prof-c", displayName: "Prof. C", email: "prof.c@univ.test", role: "professor", status: "inactive" },
  { id: "u-prof-d", displayName: "Prof. D", email: "prof.d@univ.test", role: "professor", status: "active" },
  { id: "u-prof-e", displayName: "Prof. E", email: "prof.e@univ.test", role: "professor", status: "active" },
  { id: "u-prof-f", displayName: "Prof. F", email: "prof.f@univ.test", role: "professor", status: "inactive" },
  { id: "u-prof-g", displayName: "Prof. G", email: "prof.g@univ.test", role: "professor", status: "active" },
  { id: "u-admin-2", displayName: "Admin 2", email: "admin2@univ.test", role: "admin", status: "active" },
];

export const OFFICIAL_SESSIONS: OfficialSession[] = [
  { id: "os1", roomId: "r1", professorId: "u-prof-a", promotion: "L3 CS", module: "Algorithms", dayOfWeek: 1, startTime: "08:00", endTime: "09:30" },
  { id: "os2", roomId: "r2", professorId: "u-prof-a", promotion: "L3 CS", module: "Databases", dayOfWeek: 2, startTime: "09:45", endTime: "11:15" },
  { id: "os3", roomId: "r5", professorId: "u-prof-b", promotion: "M1 CS", module: "Networks Lab", dayOfWeek: 3, startTime: "11:30", endTime: "13:00" },
  { id: "os4", roomId: "r7", professorId: "u-prof-b", promotion: "L2 CS", module: "Intro to CS", dayOfWeek: 4, startTime: "08:00", endTime: "09:30" },
  { id: "os5", roomId: "r3", professorId: "u-prof-a", promotion: "M1 CS", module: "Software Architecture", dayOfWeek: 5, startTime: "13:15", endTime: "14:45" },
];

const TITLES = ["Lecture", "Seminar", "Workshop", "Lab Session", "Exam Review", "Group Project"] as const;

function isoDate(offsetDays: number): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

/** Deterministic seed so the demo is stable across reloads. */
export function seedBookings(): Booking[] {
  const slots = [
    { start: "08:00", end: "09:30" },
    { start: "09:45", end: "11:15" },
    { start: "13:15", end: "14:45" },
    { start: "15:00", end: "16:30" },
  ];
  const rows: Booking[] = [];
  const professors = ["u-prof-a", "u-prof-b"] as const;

  for (let day = -8; day <= 14; day += 1) {
    const date = isoDate(day);
    const room = ROOMS[(day + 20) % ROOMS.length]!;
    const slot = slots[Math.abs(day) % slots.length]!;
    const userId = professors[Math.abs(day) % professors.length]!;
    const past = day < 0;
    const status: Booking["status"] = past ? (day % 3 === 0 ? "cancelled" : "confirmed") : day % 5 === 0 ? "pending" : "confirmed";
    rows.push({
      id: `b-${date}-${room.id}-${slot.start}-${userId}`,
      userId,
      roomId: room.id,
      roomName: room.name,
      building: room.building,
      date,
      startTime: slot.start,
      endTime: slot.end,
      title: TITLES[Math.abs(day) % TITLES.length]!,
      description: "Additional session for course module",
      status,
      createdAt: new Date(Date.now() - Math.abs(day) * 36e5).toISOString(),
    });
  }
  return rows;
}

export function seedActivities(): UserActivity[] {
  return [
    { id: "a1", userId: "u-prof-a", type: "created_session", description: "Created additional session for Module CS101 in Room 101", date: isoDate(-4) + "T10:30:00Z" },
    { id: "a2", userId: "u-prof-a", type: "booked_room", description: "Booked Room 201 for an exam review", date: isoDate(-2) + "T09:15:00Z" },
    { id: "a3", userId: "u-prof-b", type: "booked_room", description: "Booked Lab 1 for a networks workshop", date: isoDate(-1) + "T16:45:00Z" },
    { id: "a4", userId: "u-admin", type: "created_session", description: "Published official timetable update for L3 CS", date: isoDate(-6) + "T11:00:00Z" },
  ];
}
