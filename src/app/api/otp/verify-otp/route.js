import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { withOtpRateLimit } from "../../../../../lib/securityMiddleware";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const prisma = new PrismaClient();

export const POST = withOtpRateLimit(async (req) => {
  try {
    const { email, otp, token } = await req.json();
    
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

    const otpRecord = await prisma.oTP.findFirst({
      where: { email },
    });

    if (!otpRecord || otpRecord.expiresAt < new Date()) {
      console.log("Invalid or expired OTP:", { email });
      return NextResponse.json(
        { error: "Invalid or expired OTP" },
        { status: 400 }
      );
    }

    const isValid = await bcrypt.compare(otp, otpRecord.code);
    if (!isValid) {
      console.log("Invalid OTP submitted:", { email });
      return NextResponse.json(
        { error: "Invalid OTP" },
        { status: 400 }
      );
    }

    await prisma.oTP.deleteMany({ where: { email } });

    const authToken = jwt.sign({ email }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    console.log("OTP verified successfully:", { email });

    const response = NextResponse.json(
      { message: "OTP verified successfully", token: authToken },
      { status: 200 }
    );

    console.log(
      `OTP Verify Response Headers: Limit=${req.rateLimitHeaders?.get("x-ratelimit-limit")}, ` +
      `Remaining=${req.rateLimitHeaders?.get("x-ratelimit-remaining")}, ` +
      `Reset=${req.rateLimitHeaders?.get("x-ratelimit-reset")}`
    );

    return response;
  } catch (error) {
    console.error("OTP Verify Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error", details: error.message },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
});