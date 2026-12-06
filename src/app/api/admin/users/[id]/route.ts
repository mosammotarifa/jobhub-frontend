import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/auth";
import { buildUserIdFilter, requireAdminSession } from "@/lib/admin-auth";

const ALLOWED_ROLES = new Set(["jobseeker", "employer", "admin"]);

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { error, session } = await requireAdminSession(request.headers);
    if (error || !session) return error!;

    const { id } = await context.params;
    const body = (await request.json()) as { role?: string };

    if (!body.role || !ALLOWED_ROLES.has(body.role)) {
      return NextResponse.json(
        { success: false, message: "Invalid user role" },
        { status: 400 },
      );
    }

    if (id === session.user.id && body.role !== "admin") {
      return NextResponse.json(
        {
          success: false,
          message: "You cannot remove your own admin privileges",
        },
        { status: 400 },
      );
    }

    const result = await db
      .collection("user")
      .updateOne(buildUserIdFilter(id), {
        $set: { role: body.role, updatedAt: new Date() },
      });

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "User role updated successfully",
    });
  } catch (err) {
    console.error("Failed to update user role:", err);
    return NextResponse.json(
      { success: false, message: "Failed to update user role" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { error, session } = await requireAdminSession(request.headers);
    if (error || !session) return error!;

    const { id } = await context.params;

    if (id === session.user.id) {
      return NextResponse.json(
        { success: false, message: "You cannot delete your own account" },
        { status: 400 },
      );
    }

    const result = await db
      .collection("user")
      .deleteOne(buildUserIdFilter(id));

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 },
      );
    }

    // Clean up Better Auth sessions and accounts for the deleted user
    await Promise.all([
      db.collection("session").deleteMany({ userId: id }),
      db.collection("account").deleteMany({ userId: id }),
    ]);

    return NextResponse.json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (err) {
    console.error("Failed to delete user:", err);
    return NextResponse.json(
      { success: false, message: "Failed to delete user" },
      { status: 500 },
    );
  }
}
