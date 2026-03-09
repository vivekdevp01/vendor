import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { withAuth } from "../../../../../../lib/securityMiddleware";
import { z } from "zod";

const prisma = new PrismaClient();

const recentApprovalQuerySchema = z
  .object({
    take: z
      .string()
      .optional()
      .transform((val) => {
        if (!val) return 10;
        const num = parseInt(val, 10);
        return isNaN(num) ? 10 : num;
      })
      .refine((val) => val > 0 && val <= 50, {
        message: "Take must be between 1 and 50",
      }),
  })
  .catch({ take: 10 });

export const GET = withAuth(async (req, session) => {
  try {
    if (!session.user.isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const rawParams = Object.fromEntries(searchParams);
    console.log("Raw Query Params:", rawParams); // Keep for debugging

    const parsedQuery = recentApprovalQuerySchema.safeParse(rawParams);
    if (!parsedQuery.success) {
      console.log("Validation Errors:", parsedQuery.error.errors);
      return NextResponse.json(
        { error: "Invalid query parameters", details: parsedQuery.error.errors },
        { status: 400 }
      );
    }

    const { take } = parsedQuery.data;

    // Optimized query: select only needed fields
    const approvals = await prisma.approval.findMany({
      take,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        status: true,
        level: true,
        createdAt: true,
        vendor: {
          select: { name: true },
        },
      },
    });

    // Format in a single pass
    const formattedApprovals = approvals.map((approval) => ({
      id: approval.id,
      status: approval.status,
      level: approval.level,
      vendorName: approval.vendor.name,
      createdAt: approval.createdAt,
    }));

    return NextResponse.json(formattedApprovals);
  } catch (error) {
    console.error("Recent Approvals Fetch Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}, true);