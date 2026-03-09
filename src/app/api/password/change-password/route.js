import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { withAuth, withResetRateLimit } from "../../../../../lib/securityMiddleware";

const prisma = new PrismaClient();

const postSchema = z.object({
  email: z.string().email("Invalid email"),
  newPassword: z.string().min(6, "Password must be at least 8 characters"),
});


const handler = async (req) => {
  try {
    const body = await req.json();
    const parsed = postSchema.safeParse(body);

    if (!parsed.success) {
      console.log("Validation Errors:", parsed.error.errors);
      return NextResponse.json(
        { message: "Invalid input", details: parsed.error.errors },
        { status: 400 }
      );
    }

    const { email, newPassword } = parsed.data;

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update Admin password using Prisma
    try {
      const adminUser = await prisma.admin.update({
        where: { email },
        data: {
          password: hashedPassword,
          forcePasswordChange: false,
        },
        select: { id: true },
      });

      if (adminUser) {
        console.log("Admin password changed:", { email });
        return NextResponse.json(
          { message: "Password changed successfully" },
          { status: 200 }
        );
      }
    } catch (error) {
      if (error.code !== "P2025") { // Not a "record not found" error
        console.error("Admin update error:", error);
        return NextResponse.json(
          { message: "Internal Server Error" },
          { status: 500 }
        );
      }
    }

    // Update Vendor password using Prisma
    try {
      const vendorUser = await prisma.vendor.update({
        where: { email },
        data: {
          password: hashedPassword,
          forcePasswordChange: false,
        },
        select: { id: true },
      });

      if (vendorUser) {
        console.log("Vendor password changed:", { email });
        return NextResponse.json(
          { message: "Password changed successfully" },
          { status: 200 }
        );
      }
    } catch (error) {
      if (error.code !== "P2025") { // Not a "record not found" error
        console.error("Vendor update error:", error);
        return NextResponse.json(
          { message: "Internal Server Error" },
          { status: 500 }
        );
      }
    }

    console.log("User not found:", { email });
    return NextResponse.json(
      { message: "User not found" },
      { status: 404 }
    );
  } catch (error) {
    console.error("Change Password Error:", error);
    return NextResponse.json(
      { message: "Internal Server Error", details: error.message },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
};
export const POST = withAuth(withResetRateLimit(handler), false);