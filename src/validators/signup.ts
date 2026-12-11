import { z } from "zod";
import { FacultyDesignation } from "@prisma/client";

export const signupSchema = z.object({
  name: z.string().trim().min(2, "Full name must be at least 2 characters.").max(100),
  email: z.string().trim().toLowerCase().email("Enter a valid email address.").max(254),
  // bcrypt only uses the first 72 bytes of a password.
  password: z.string().min(8, "Password must be at least 8 characters.")
    .refine((value) => new TextEncoder().encode(value).length <= 72, "Password must be at most 72 bytes."),
  confirmPassword: z.string(),
  departmentId: z.string().trim().min(1, "Select your department."),
  designation: z.nativeEnum(FacultyDesignation),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match.",
  path: ["confirmPassword"],
});

export type SignupInput = z.infer<typeof signupSchema>;
