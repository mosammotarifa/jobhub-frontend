"use client";

import { useState, type FormEvent } from "react";
import { X, UserRound, Phone, Image as ImageIcon } from "lucide-react";
import { authClient, useSession } from "@/lib/auth-client";

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (message: string) => void;
}

const EditProfileModal = ({
  isOpen,
  onClose,
  onSuccess,
}: EditProfileModalProps) => {
  const { data: session, isPending, refetch } = useSession();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!session?.user) return;

    const formData = new FormData(e.currentTarget);

    const name = String(formData.get("name") || "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const image = String(formData.get("image") || "").trim();

    if (!name) {
      setError("Name is required.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const updates: {
        name: string;
        phone?: string;
        image?: string | null;
      } = { name };

      if (phone !== (session.user.phone || "")) {
        updates.phone = phone;
      }

      if (image !== (session.user.image || "")) {
        updates.image = image || null;
      }

      const { error } = await authClient.updateUser(updates);

      if (error) {
        setError(error.message || "Unable to update profile.");
        return;
      }

      await refetch();
      onSuccess?.("Profile updated successfully!");
      onClose();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-4 py-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-profile-title"
        className="w-full max-w-lg rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
          <div>
            <h2
              id="edit-profile-title"
              className="text-xl font-bold text-gray-900"
            >
              Edit Profile
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Update your personal information.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close modal"
            className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </div>

        {isPending ? (
          <div className="p-8 text-center text-sm text-gray-500">
            Loading profile information...
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5 p-6">
            <div>
              <label
               
                className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700"
              >
                <UserRound size={16} />
                Full Name
              </label>
              <input
                type="text"
                name="name"
                defaultValue={session?.user?.name || ""}
                maxLength={100}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                placeholder="Enter your full name"
              />
            </div>

            <div>
              <label
 
                className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700"
              >
                <Phone size={16} />
                Phone Number
              </label>
              <input
                type="tel"
                name="phone"
                defaultValue={session?.user?.phone || ""}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                placeholder="Enter your phone number"
              />
            </div>

            <div>
              <label
         
                className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700"
              >
                <ImageIcon size={16} />
                Profile Image URL
              </label>
              <input
                type="url"
                name="image"
                defaultValue={session?.user?.image || ""}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                placeholder="https://example.com/image.jpg"
              />
            </div>

            {error && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {error}
              </p>
            )}

            <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={loading || isPending}
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default EditProfileModal;
