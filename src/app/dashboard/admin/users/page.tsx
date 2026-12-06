"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Search,
  Shield,
  Trash2,
  UserCheck,
  Users,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";
import {
  deleteAdminUser,
  getAdminUsers,
  updateAdminUserRole,
  type AdminUser,
  type AdminUserRole,
} from "@/lib/admin.service";
import ConfirmDeleteModal from "@/components/shared/ConfirmDeleteModal";
import { TableSkeleton } from "@/components/skeletons/PageSkeletons";

const roleBadgeClasses: Record<AdminUserRole, string> = {
  admin: "bg-purple-50 text-purple-700",
  employer: "bg-emerald-50 text-emerald-700",
  jobseeker: "bg-blue-50 text-blue-700",
};

export default function AdminUsersPage() {
  const { data: session } = useSession();

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | AdminUserRole>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminUser | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const loadUsers = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await getAdminUsers();
        setUsers(response.users ?? []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load users.");
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return users.filter((user) => {
      const matchesRole = roleFilter === "all" || user.role === roleFilter;
      const matchesQuery =
        !query ||
        user.name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query);
      return matchesRole && matchesQuery;
    });
  }, [users, search, roleFilter]);

  const handleRoleChange = async (user: AdminUser, nextRole: AdminUserRole) => {
    if (user.role === nextRole) return;

    try {
      setUpdatingId(user.id);
      setError("");
      setActionMessage("");
      await updateAdminUserRole(user.id, nextRole);
      setUsers((prev) =>
        prev.map((item) =>
          item.id === user.id ? { ...item, role: nextRole } : item,
        ),
      );
      setActionMessage(`Updated ${user.name}'s role to ${nextRole}.`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update user role.",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;

    try {
      setDeleting(true);
      setError("");
      setActionMessage("");
      await deleteAdminUser(deleteTarget.id);
      setUsers((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      setActionMessage(`Removed account for ${deleteTarget.email}.`);
      setDeleteTarget(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete user.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:p-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            Admin Workspace
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Manage Users
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Review registered accounts, assign roles, and manage platform
            access.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-2xl bg-slate-50 px-5 py-3">
          <Users size={20} className="text-blue-600" />
          <div className="text-sm">
            <span className="font-bold text-slate-900">{users.length}</span>{" "}
            <span className="text-slate-500">registered accounts</span>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            size={18}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {(["all", "jobseeker", "employer", "admin"] as const).map((role) => (
            <button
              key={role}
              type="button"
              onClick={() => setRoleFilter(role)}
              className={`rounded-xl px-4 py-2.5 text-xs font-semibold capitalize transition ${
                roleFilter === role
                  ? "bg-blue-600 text-white"
                  : "border border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {role}
            </button>
          ))}
        </div>
      </section>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {actionMessage && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {actionMessage}
        </div>
      )}

      {/* Users Table */}
      {loading ? (
        <TableSkeleton rows={6} />
      ) : filteredUsers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <UserCheck size={36} className="mx-auto text-slate-400" />
          <h2 className="mt-4 text-lg font-bold text-slate-900">
            No matching users found
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Try adjusting your search or role filter.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Verification</th>
                  <th className="px-6 py-4">Joined</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((user) => {
                  const isSelf = session?.user?.id === user.id;
                  return (
                    <tr
                      key={user.id}
                      className="transition hover:bg-slate-50/60"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-blue-50 font-bold text-blue-600">
                            {user.name.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="flex items-center gap-2 font-semibold text-slate-900">
                              <span className="truncate">{user.name}</span>
                              {isSelf && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                                  <Shield size={10} />
                                  You
                                </span>
                              )}
                            </p>
                            <p className="truncate text-xs text-slate-500">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                            roleBadgeClasses[user.role]
                          }`}
                        >
                          {user.role}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        {user.emailVerified ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                            <CheckCircle2 size={14} />
                            Verified
                          </span>
                        ) : (
                          <span className="text-xs font-medium text-slate-400">
                            Unverified
                          </span>
                        )}
                      </td>

                      <td className="px-6 py-4 text-xs text-slate-500">
                        {user.createdAt
                          ? new Date(user.createdAt).toLocaleDateString()
                          : "—"}
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <select
                            aria-label={`Change role for ${user.name}`}
                            value={user.role}
                            disabled={isSelf || updatingId === user.id}
                            onChange={(e) =>
                              handleRoleChange(
                                user,
                                e.target.value as AdminUserRole,
                              )
                            }
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 outline-none transition focus:border-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <option value="jobseeker">jobseeker</option>
                            <option value="employer">employer</option>
                            <option value="admin">admin</option>
                          </select>

                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() => setDeleteTarget(user)}
                            title={
                              isSelf
                                ? "Cannot delete your own account"
                                : "Delete user"
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Trash2 size={13} />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        title={deleteTarget ? `Delete user ${deleteTarget.name}?` : "Delete user?"}
        description={
          deleteTarget
            ? `This action cannot be undone. The account for ${deleteTarget.email} will be permanently deleted.`
            : "This action cannot be undone. This user account will be permanently deleted."
        }
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
