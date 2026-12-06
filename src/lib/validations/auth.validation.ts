
import { z } from "zod";

export const signUpSchema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters"),

    email: z.email("Enter a valid email address"),

    phone: z
      .string()
      .regex(/^01[3-9]\d{8}$/, "Enter a valid Bangladeshi phone number"),

    image: z
      .string()
      .url("Enter a valid image URL")
      .optional()
      .or(z.literal("")),

    role: z.enum(["jobseeker", "employer"]),

    password: z.string().min(8, "Password must be at least 8 characters"),

    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type SignUpValues = z.infer<typeof signUpSchema>;

export const signInSchema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
  rememberMe: z.boolean(),
});

export type SignInValues = z.infer<typeof signInSchema>;
