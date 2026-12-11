import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import db from "@/lib/db";
import { signupSchema } from "@/validators/signup";

const duplicateEmail = "An account with this email already exists. Please sign in.";

export async function registerFaculty(input: unknown) {
  const parsed = signupSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false as const, error: parsed.error.issues[0].message };
  }

  const { name, email, password, departmentId, designation } = parsed.data;
  try {
    const existing = await db.user.findFirst({
      where: { email: { equals: email, mode: "insensitive" } },
      select: { id: true },
    });
    if (existing) return { success: false as const, error: duplicateEmail };

    const passwordHash = await bcrypt.hash(password, 12);
    return await db.$transaction(async (tx) => {
      const department = await tx.department.findFirst({
        where: { id: departmentId, isActive: true },
        select: { id: true },
      });
      if (!department) {
        return { success: false as const, error: "Select an active department." };
      }

      const user = await tx.user.create({
        data: { name, email, passwordHash, departmentId, designation, role: "USER", status: "ACTIVE" },
        select: { id: true },
      });
      await tx.auditLog.create({
        data: {
          userId: user.id,
          action: "USER_CREATE",
          entityType: "User",
          entityId: user.id,
          details: { source: "faculty_signup", departmentId, designation },
        },
      });
      return { success: true as const };
    });
  } catch (error) {
    // The unique constraint also handles two simultaneous requests for one email.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { success: false as const, error: duplicateEmail };
    }
    console.error("Faculty signup failed", error);
    return { success: false as const, error: "Unable to create your account right now. Please try again." };
  }
}
