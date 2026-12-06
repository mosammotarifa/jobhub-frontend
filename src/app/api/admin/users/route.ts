import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/auth";
import { requireAdminSession } from "@/lib/admin-auth";

export async function GET(request: NextRequest) {
  try {
    const { error } = await requireAdminSession(request.headers);
    if (error) return error;

    const rawUsers = await db
      .collection("user")
      .find(
        {},
        {
          projection: {
            _id: 1,
            id: 1,
            name: 1,
            email: 1,
            role: 1,
            phone: 1,
            image: 1,
            emailVerified: 1,
            createdAt: 1,
          },
        },
      )
      .sort({ createdAt: -1 })
      .toArray();

    const users = rawUsers.map((user) => ({
      id:
        typeof user.id === "string" && user.id
          ? user.id
          : String(user._id),
      name: typeof user.name === "string" ? user.name : "Unnamed User",
      email: typeof user.email === "string" ? user.email : "",
      role:
        user.role === "admin" || user.role === "employer"
          ? user.role
          : "jobseeker",
      phone: typeof user.phone === "string" ? user.phone : null,
      image: typeof user.image === "string" ? user.image : null,
      emailVerified: Boolean(user.emailVerified),
      createdAt:
        user.createdAt instanceof Date
          ? user.createdAt.toISOString()
          : typeof user.createdAt === "string"
            ? user.createdAt
            : undefined,
    }));

    return NextResponse.json({ success: true, users });
  } catch (err) {
    console.error("Failed to fetch admin users:", err);
    return NextResponse.json(
      { success: false, message: "Failed to load users" },
      { status: 500 },
    );
  }
}
