
import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const client = new MongoClient(process.env.MONGODB_URI!);
export const db = client.db("jobhub");

const ALLOWED_SIGNUP_ROLES = new Set(["jobseeker", "employer"]);

const baseURL = (
  process.env.BETTER_AUTH_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "")
).replace(/\/+$/, "");

const trustedOrigins = Array.from(
  new Set(
    [
      baseURL,
      process.env.NEXT_PUBLIC_BETTER_AUTH_URL?.replace(/\/+$/, ""),
      process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
      process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : undefined,
    ].filter((origin): origin is string => Boolean(origin)),
  ),
);

export const auth = betterAuth({
  baseURL: baseURL || undefined,
  trustedOrigins,

  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/sign-up/email" && ctx.body && typeof ctx.body === "object") {
        const body = ctx.body as Record<string, unknown>;
        if (
          body.role !== undefined &&
          (typeof body.role !== "string" || !ALLOWED_SIGNUP_ROLES.has(body.role))
        ) {
          throw new APIError("FORBIDDEN", {
            message: "Invalid account role selected.",
          });
        }
      }

      if (ctx.path === "/update-user" && ctx.body && typeof ctx.body === "object") {
        const body = ctx.body as Record<string, unknown>;
        if ("role" in body) {
          throw new APIError("FORBIDDEN", {
            message: "You cannot change your own role.",
          });
        }
      }
    }),
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const safeRole =
            user.role === "employer" ? "employer" : "jobseeker";
          return {
            data: {
              ...user,
              role: safeRole,
            },
          };
        },
      },
      update: {
        before: async (user, context) => {
          if (context?.path === "/update-user" && "role" in user) {
            const safeUser = { ...user };
            delete safeUser.role;
            return { data: safeUser };
          }
          return { data: user };
        },
      },
    },
  },

  socialProviders: {
    github: {
      clientId: process.env.GITHUB_CLIENT_ID as string,
      clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
      redirectURI: `${baseURL}/api/auth/callback/github`,
    },

    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
      redirectURI: `${baseURL}/api/auth/callback/google`,
    },
  },

  account: {
    accountLinking: {
      trustedProviders: ["google", "github"],
      requireLocalEmailVerified: false,
    },
  },

  user: {
    additionalFields: {
      phone: {
        type: "string",
        required: false,
        input: true,
      },
      role: {
        type: "string",
        required: false,
        defaultValue: "jobseeker",
        input: true,
      },
    },
  },

  emailAndPassword: {
    enabled: true,
  },

  database: mongodbAdapter(db, {
    client,
  }),
});
