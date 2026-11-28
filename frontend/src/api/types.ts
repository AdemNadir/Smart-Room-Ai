/** Domain types shared by the UI. They mirror the data model in the project specification. */

export type Role = "professor" | "admin";
export type UserStatus = "active" | "inactive";
export type BookingStatus = "confirmed" | "pending" | "cancelled";
export type RoomLiveStatus = "available" | "occupied" | "booked";

export type User = {
  id: string;
  displayName: string;
  email: string;
  role: Role;
};

export type ManagedUser = User & {
  status: UserStatus;
};

export type Room = {
  id: string;
  name: string;
  building: string;
  capacity: number;
  equipment: string[];
  floor: number;
  active: boolean;
};

export type Booking = {
  id: string;
  userId: string;
  roomId: string;
  roomName: string;
  building: string;
  date: string;
  startTime: string;
  endTime: string;
  title: string;
  description?: string;
  status: BookingStatus;
  createdAt: string;
};

export type OfficialSession = {
  id: string;
  roomId: string;
  professorId: string;
  promotion: string;
  module: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
};

export type UserActivity = {
  id: string;
  userId: string;
  type: "created_session" | "booked_room" | "cancelled_booking";
  description: string;
  date: string;
};

export type RoomSearchFilters = {
  query?: string;
  capacity?: number;
  equipment?: string[];
  building?: string;
  date?: string;
  startTime?: string;
  endTime?: string;
};

export type RoomWithAvailability = Room & {
  status: RoomLiveStatus;
  room_type?: string;
};

export type OverviewStats = {
  totalRooms: number;
  activeRooms: number;
  totalUsers: number;
  totalProfessors: number;
  totalAdmins: number;
  totalBookings: number;
  upcomingBookings: number;
  cancelledBookings: number;
  avgUtilization: number;
  totalHours: number;
};

export type TimeSeriesPoint = {
  date: string;
  bookings: number;
  hours: number;
  uniqueRooms: number;
  uniqueProfessors: number;
};

export type RoomUtilization = {
  roomId: string;
  roomName: string;
  building: string;
  capacity: number;
  totalHours: number;
  bookedHours: number;
  utilization: number;
  bookingsCount: number;
};

/** An error with a message that is safe to show to the person using the app. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly code: "invalid_credentials" | "network" | "unknown" | "conflict" | "validation" | "not_found" = "unknown",
  ) {
    super(message);
    this.name = "ApiError";
  }
}
