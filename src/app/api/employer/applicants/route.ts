import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { auth, db } from "@/lib/auth";
import { normalizeRole } from "@/lib/role-routes";

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });

    if (!session?.user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 },
      );
    }

    if (normalizeRole(session.user.role) !== "employer") {
      return NextResponse.json(
        { success: false, message: "Forbidden: Employer access required" },
        { status: 403 },
      );
    }

    const body = (await request.json()) as { applicantIds?: unknown };
    const rawIds = Array.isArray(body?.applicantIds)
      ? body.applicantIds
          .filter((id): id is string => typeof id === "string" && id.trim() !== "")
          .slice(0, 100)
      : [];

    if (rawIds.length === 0) {
      return NextResponse.json({ success: true, applicants: {} });
    }

    const objectIds = rawIds
      .filter((id) => ObjectId.isValid(id))
      .map((id) => new ObjectId(id));

    const rawUsers = await db
      .collection("user")
      .find(
        {
          $and: [
            {
              $or: [
                { id: { $in: rawIds } },
                ...(objectIds.length > 0 ? [{ _id: { $in: objectIds } }] : []),
              ],
            },
            {
              $or: [{ role: "jobseeker" }, { role: { $exists: false } }],
            },
          ],
        },
        {
          projection: {
            _id: 1,
            id: 1,
            name: 1,
            email: 1,
            phone: 1,
            image: 1,
            createdAt: 1,
          },
        },
      )
      .toArray();

    const applicants: Record<
      string,
      {
        id: string;
        name: string;
        email: string;
        phone: string | null;
        image: string | null;
        createdAt?: string;
      }
    > = {};

    for (const user of rawUsers) {
      const stringId =
        typeof user.id === "string" && user.id ? user.id : String(user._id);
      const profile = {
        id: stringId,
        name: typeof user.name === "string" ? user.name : "Jobseeker",
        email: typeof user.email === "string" ? user.email : "",
        phone: typeof user.phone === "string" ? user.phone : null,
        image: typeof user.image === "string" ? user.image : null,
        createdAt:
          user.createdAt instanceof Date
            ? user.createdAt.toISOString()
            : typeof user.createdAt === "string"
              ? user.createdAt
              : undefined,
      };
      applicants[stringId] = profile;
      applicants[String(user._id)] = profile;
    }

    return NextResponse.json({ success: true, applicants });
  } catch (err) {
    console.error("Failed to fetch applicant profiles:", err);
    return NextResponse.json(
      { success: false, message: "Failed to load applicant profiles" },
      { status: 500 },
    );
  }
}
