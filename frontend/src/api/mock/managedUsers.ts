import { ApiError, type ManagedUser, type Role, type UserActivity } from "../types";
import { store } from "./store";

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

export const mockUsers = {
  async list(): Promise<ManagedUser[]> {
    await wait(140);
    return store.snapshot().users;
  },

  async update(id: string, patch: Partial<Pick<ManagedUser, "displayName" | "email" | "role" | "status">>): Promise<ManagedUser> {
    await wait(180);
    const users = store.snapshot().users;
    const index = users.findIndex((u) => u.id === id);
    if (index === -1) throw new ApiError("User not found.", "not_found");
    if (patch.email != null) {
      const taken = users.some((u) => u.id !== id && u.email === patch.email!.trim().toLowerCase());
      if (taken) throw new ApiError("That email is already in use.", "validation");
    }
    users[index] = {
      ...users[index]!,
      ...patch,
      email: patch.email != null ? patch.email.trim().toLowerCase() : users[index]!.email,
    };
    store.setUsers(users);
    return users[index]!;
  },

  async remove(id: string): Promise<void> {
    await wait(160);
    const users = store.snapshot().users;
    if (!users.some((u) => u.id === id)) throw new ApiError("User not found.", "not_found");
    store.setUsers(users.filter((u) => u.id !== id));
  },

  async activities(userId: string): Promise<UserActivity[]> {
    await wait(100);
    return store.snapshot().activities.filter((a) => a.userId === userId);
  },

  async create(input: { displayName: string; email: string; role: Role }): Promise<ManagedUser> {
    await wait(180);
    const email = input.email.trim().toLowerCase();
    if (!input.displayName.trim() || !email) throw new ApiError("Name and email are required.", "validation");
    const users = store.snapshot().users;
    if (users.some((u) => u.email === email)) throw new ApiError("That email is already in use.", "validation");
    const user: ManagedUser = {
      id: `u-${Date.now()}`,
      displayName: input.displayName.trim(),
      email,
      role: input.role,
      status: "active",
    };
    store.setUsers([user, ...users]);
    return user;
  },
};
