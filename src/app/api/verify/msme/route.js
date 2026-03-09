import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { withRateLimit } from "../../../../../lib/securityMiddleware";
import { z } from "zod";

const prisma = new PrismaClient();

const postSchema = z.object({
  msmeNumber: z.string().min(1, "MSME Number is required"),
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

    const { msmeNumber, email } = parsed.data;

    const existingMSME = await prisma.bankDetails.findFirst({
      where: { msmeNumber },
      include: {
        vendor: {
          select: { email: true },
        },
      },
    });
    if (existingMSME) {
      return NextResponse.json(
        {
          message: "MSME Number already registered",
          details: `Registered with ${existingMSME.email}`,
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      message: "MSME verification successful",
      msmeNumber,
      isUnique: true,
    });
  } catch (error) {
    console.error("MSME Verification Error:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
});