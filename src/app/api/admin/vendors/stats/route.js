import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { withAuth } from "../../../../../../lib/securityMiddleware";

const prisma = new PrismaClient();

export const GET = withAuth(async (req, session) => {
  try {
    if (!session.user.isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const [totalVendors, approvedVendors, pendingVendors, rejectedVendors] = await Promise.all([
      prisma.vendor.count(),
      prisma.vendor.count({ where: { status: "APPROVED" } }),
      prisma.vendor.count({ where: { status: "PENDING" } }),
      prisma.vendor.count({ where: { status: "REJECTED" } }),
    ]);

    return NextResponse.json({
      totalVendors,
      approvedVendors,
      pendingVendors,
      rejectedVendors,
    });
  } catch (error) {
    console.error("Vendor Stats Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}, true);