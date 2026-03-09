import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { withAuth } from "../../../../../lib/securityMiddleware";
import { z } from "zod";

const prisma = new PrismaClient();

// Validation schemas
const postSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email"),
  phoneNumber: z.string().optional(),
  level: z.number().int().min(1, "Level must be at least 1"),
});

const deleteSchema = z.object({
  id: z.string().uuid("Invalid ID"),
});

export const GET = withAuth(async () => {
  try {
    const approvers = await prisma.approver.findMany({
      orderBy: { level: "asc" },
      select: {
        id: true,
        name: true,
        email: true,
        phoneNumber: true,
        level: true,
        approvals: {
          select: { id: true, status: true },
        },
      },
    });

    const approversWithStats = approvers.map((approver) => ({
      id: approver.id,
      name: approver.name,
      email: approver.email,
      phoneNumber: approver.phoneNumber,
      level: approver.level,
      totalApprovals: approver.approvals.length,
      approvedCount: approver.approvals.filter((a) => a.status === "APPROVED").length,
    }));

    return NextResponse.json(approversWithStats);
  } catch (error) {
    console.error("Approvers Fetch Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}, true);

export const POST = withAuth(async (req) => {
  try {
    const body = await req.json();
    const parsed = postSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.errors },
        { status: 400 }
      );
    }

    const { name, email, phoneNumber, level } = parsed.data;

    const existingApprover = await prisma.approver.findFirst({
      where: { level },
      select: { id: true },
    });

    if (existingApprover) {
      return NextResponse.json(
        { error: `Level ${level} already has an approver` },
        { status: 400 }
      );
    }

    const newApprover = await prisma.approver.create({
      data: { name, email, phoneNumber, level },
      select: { id: true, name: true, email: true, phoneNumber: true, level: true },
    });

    return NextResponse.json(newApprover);
  } catch (error) {
    console.error("Approver Create Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}, true);

export const DELETE = withAuth(async (req) => {
  try {
    const { searchParams } = new URL(req.url);
    const parsed = deleteSchema.safeParse({ id: searchParams.get("id") });

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid ID", details: parsed.error.errors },
        { status: 400 }
      );
    }

    const { id } = parsed.data;

    await prisma.approver.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Approver Delete Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}, true);