export type UserRole = "jobseeker" | "employer";

export interface SignUpFormValues {
  name: string;
  email: string;
  phone: string;
  profileImage: File | null;
  password: string;
  confirmPassword: string;
  role: UserRole;
}

export interface RegisterPayload {
  name: string;
  email: string;
  phone: string;
  profileImage: string;
  password: string;
  role: UserRole;
}