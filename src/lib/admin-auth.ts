import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { auth } from "@/lib/auth";

export async function requireAdminSession(headers: Headers) {
  const session = await auth.api.getSession({ headers });

  if (!session?.user) {
    return {
      error: NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 },
      ),
      session: null,
    };
  }

  if (session.user.role !== "admin") {
    return {
      error: NextResponse.json(
        { success: false, message: "Forbidden: Admin access required" },
        { status: 403 },
      ),
      session: null,
    };
  }

  return { error: null, session };
}

export function buildUserIdFilter(userId: string) {
  const conditions: Record<string, unknown>[] = [{ id: userId }, { _id: userId }];
  if (ObjectId.isValid(userId)) {
    conditions.push({ _id: new ObjectId(userId) });
  }
  return { $or: conditions };
}
