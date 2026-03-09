import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET() {
    try {
        const adminCount = await prisma.admin.count();
        const isEmpty = adminCount === 0;
        return NextResponse.json({ isEmpty, adminCount }, { status: 200 });
    } catch (error) {
        console.error("❌ Error:", error.message);
        return NextResponse.json({ message: "Something went wrong", error: error.message }, { status: 500 });
    }
}