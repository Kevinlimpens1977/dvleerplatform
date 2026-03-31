export type UserRole = "student" | "admin";

export interface AppUser {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  locale: string;
  classIds: string[];
  createdAt: string;
}
