export type AdminUserRole = "jobseeker" | "employer" | "admin";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminUserRole;
  phone?: string | null;
  image?: string | null;
  emailVerified: boolean;
  createdAt?: string;
}

export interface AdminUsersResponse {
  success: boolean;
  users: AdminUser[];
}

async function requestLocalApi<T>(
  url: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(url, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data as T;
}

export const getAdminUsers = (): Promise<AdminUsersResponse> => {
  return requestLocalApi<AdminUsersResponse>("/api/admin/users");
};

export const updateAdminUserRole = (
  userId: string,
  role: AdminUserRole,
): Promise<{ success: boolean; message: string }> => {
  return requestLocalApi<{ success: boolean; message: string }>(
    `/api/admin/users/${userId}`,
    {
      method: "PATCH",
      body: JSON.stringify({ role }),
    },
  );
};

export const deleteAdminUser = (
  userId: string,
): Promise<{ success: boolean; message: string }> => {
  return requestLocalApi<{ success: boolean; message: string }>(
    `/api/admin/users/${userId}`,
    {
      method: "DELETE",
    },
  );
};
