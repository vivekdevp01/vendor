import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { withRateLimit } from "../../../../../lib/securityMiddleware";
import { z } from "zod";

const prisma = new PrismaClient();

const postSchema = z.object({
  gstNumber: z.string().min(1, "GST Number is required"),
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

    const { gstNumber, email } = parsed.data;

    const existingGST = await prisma.vendor.findFirst({
      where: { gstNumber },
      select: { email: true },
    });

    if (existingGST) {
      return NextResponse.json(
        {
          message: "GST Number already registered",
          details: `Registered with ${existingGST.email}`,
        },
        { status: 400 }
      );
    }

    // Add GST API validation here when available
    // const res = await fetch(`https://api.example.com/check/${gstNumber}`);
    // if (!res.ok) throw new Error("GST API failed");
    // const data = await res.json();
    // if (!data.valid) return NextResponse.json({ message: "Invalid GST Number" }, { status: 400 });

    return NextResponse.json({
      message: "GST Number is valid and available",
      gstNumber,
      isUnique: true,
    });
  } catch (error) {
    console.error("GST Verification Error:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
});