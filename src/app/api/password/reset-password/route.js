import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { passwordSchema } from "../../../../../lib/validationSchema";
import { withResetRateLimit } from "../../../../../lib/securityMiddleware";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const prisma = new PrismaClient();

export const POST = withResetRateLimit(async (req) => {
  try {
     const { email, newPassword, token }=await req.json();

    // Verify JWT
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
      if (decoded.email != email) {
        console.log("JWT email mismatch:", { email, tokenEmail: decoded.email });
        return NextResponse.json(
          { error: "Invalid token" },
          { status: 400 }
        );
      }
    } catch (error) {
      console.log("Invalid JWT:", { email, error: error.message });
      return NextResponse.json(
        { error: "Invalid or expired token" },
        { status: 400 }
      );
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update Admin password using Prisma
    const adminUser = await prisma.admin.update({
      where: { email },
      data: {
        password: hashedPassword,
        forcePasswordChange: false,
      },
      select: { id: true },
    });

    if (adminUser) {
      console.log("Admin password reset:", { email });
      return NextResponse.json({ message: "Password reset successfully" }, { status: 200 });
    }

    // Update Vendor password using Prisma
    const vendorUser = await prisma.vendor.update({
      where: { email },
      data: {
        password: hashedPassword,
        forcePasswordChange: false,
      },
      select: { id: true },
    });

    if (vendorUser) {
      console.log("Vendor password reset:", { email });
      return NextResponse.json({ message: "Password reset successfully" }, { status: 200 });
    }

    console.log("User not found:", { email });
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  } catch (error) {
    console.error("Reset Password Error:", error);
    if (error.code === "P2025") { // Prisma record not found
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    return NextResponse.json(
      { error: "Internal Server Error", details: error.message },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
});