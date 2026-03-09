import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { withRateLimit } from "../../../../../lib/securityMiddleware";
import { z } from "zod";

const prisma = new PrismaClient();

const postSchema = z.object({
  panNumber: z.string().min(1, "PAN Number is required"),
  email: z.string().email("Invalid email"),
});

export const POST = withRateLimit(async (req) => {
  try {
    const body = await req.json();
    const parsed = postSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { message: "Invalid input", details: parsed.error.errors },
        { status: 400 }
      );
    }

    const { panNumber, email } = parsed.data;

    const existingUser = await prisma.vendor.findFirst({
      where: { panNumber },
      select: { email: true },
    });

    if (existingUser) {
      return NextResponse.json(
        {
          message: "PAN Number already registered",
          details: `Registered with ${existingUser.email}`,
          isUnique: false,
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      message: "PAN Number is valid and available",
      panNumber,
      isUnique: true,
    });
  } catch (error) {
    console.error("PAN Verification Error:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
});