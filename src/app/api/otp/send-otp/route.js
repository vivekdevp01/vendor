import { NextResponse } from "next/server";
import { sendMail } from "../../../../../lib/mailer";
import { PrismaClient } from "@prisma/client";
import { emailSchema } from "../../../../../lib/validationSchema";
import { withOtpRateLimit } from "../../../../../lib/securityMiddleware";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const prisma = new PrismaClient();

export const POST = withOtpRateLimit(async (req) => {
  try {
    const body = await req.json();
    const parsedBody = emailSchema.safeParse(body.email);
    if (!parsedBody.success) {
      console.log("Validation Errors:", parsedBody.error.errors);
      return NextResponse.json(
        { message: "Invalid email", details: parsedBody.error.errors },
        { status: 400 },
      );
    }

    const validatedEmail = parsedBody.data.toLowerCase();

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const hashedOtp = await bcrypt.hash(otp, 10);
    await cleanupExpiredOTPs(validatedEmail);

    console.log(`Generated OTP for ${validatedEmail}`);

    const existingUser = await prisma.vendor.findUnique({
      where: { email: validatedEmail },
      select: { email: true },
    });

    if (existingUser) {
      return NextResponse.json(
        { message: "User already exists" },
        { status: 409 },
      );
    }

    // Delete existing OTPs for this email to mimic upsert behavior
    await prisma.oTP.deleteMany({
      where: { email: validatedEmail },
    });

    // Create new OTP record
    await prisma.oTP.create({
      data: {
        email: validatedEmail,
        code: hashedOtp,
        expiresAt: new Date(Date.now() + 60 * 1000),
      },
    });

    const token = jwt.sign({ email: validatedEmail }, process.env.JWT_SECRET, {
      expiresIn: "1m", // Matches OTP expiry
    });

    const otpHtml = `<!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>OTP Verification</title>
        <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
            body {
                font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
                line-height: 1.6;
                color: #374151;
                margin: 0;
                padding: 0;
                background-color: #f3f4f6;
            }
            .container {
                max-width: 600px;
                margin: 20px auto;
                background-color: #ffffff;
                border-radius: 12px;
                box-shadow: 0 4px 24px rgba(0, 0, 0, 0.08);
                overflow: hidden;
            }
            .header {
                padding: 30px 20px;
                background: linear-gradient(135deg, #0f172a 0%, #1e40af 100%);
                color: white;
                text-align: center;
            }
            .logo {
                font-size: 24px;
                font-weight: 700;
                margin-bottom: 8px;
            }
            .header h1 {
                margin: 0;
                font-size: 22px;
                font-weight: 600;
            }
            .content {
                padding: 40px 30px;
                text-align: center;
            }
            .message {
                font-size: 16px;
                margin-bottom: 32px;
                color: #4b5563;
            }
            .otp-container {
                margin: 0 auto 32px;
                padding: 16px;
                background-color: #f0f9ff;
                border-radius: 8px;
                display: inline-block;
                border: 1px dashed #93c5fd;
            }
            .otp-label {
                font-size: 14px;
                font-weight: 600;
                color: #3b82f6;
                margin-bottom: 8px;
            }
            .otp {
                font-size: 28px;
                font-weight: 700;
                color: #1e40af;
                padding: 8px 16px;
                font-family: 'Courier New', monospace;
                background-color: #e0f2fe;
                border-radius: 4px;
                letter-spacing: 4px;
            }
            .note {
                margin-top: 16px;
                color: #b91c1c;
                font-size: 14px;
                font-weight: 500;
            }
            .footer {
                text-align: center;
                padding: 24px;
                color: #9ca3af;
                font-size: 12px;
                border-top: 1px solid #e5e7eb;
                background-color: #f9fafb;
            }
            .address {
                margin-top: 16px;
                font-size: 11px;
                line-height: 1.4;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <div class="logo">VendorBook</div>
                <h1>OTP Verification</h1>
            </div>
            <div class="content">
                <div class="message">
                    Use the following OTP to verify your identity:
                </div>
                <div class="otp-container">
                    <div class="otp-label">ONE TIME PASSWORD</div>
                    <div class="otp">${otp}</div>
                </div>
                <div class="note">⚠️ This code will expire in 1 minute. If you didn't request this, ignore the email.</div>
            </div>
            <div class="footer">
                <p>This is a system-generated email. Please do not reply directly to this message.</p>
                <div class="address">
                    <p>© ${new Date().getFullYear()} VendorBook. All rights reserved.</p>
                </div>
            </div>
        </div>
    </body>
    </html>`;

    // await sendMail(validatedEmail, otpHtml, {
    //   subject: "VendorBook OTP Verification",
    //   from: `"VendorBook" <${process.env.SMTP_FROM}>`,
    // });
    await sendMail(validatedEmail, otpHtml);

    const response = NextResponse.json(
      { message: "OTP sent successfully", token },
      { status: 200 },
    );

    console.log(
      `OTP Response Headers: Limit=${req.rateLimitHeaders?.get("x-ratelimit-limit")}, ` +
        `Remaining=${req.rateLimitHeaders?.get("x-ratelimit-remaining")}, ` +
        `Reset=${req.rateLimitHeaders?.get("x-ratelimit-reset")}`,
    );

    return response;
  } catch (error) {
    console.error("OTP Error:", error);
    return NextResponse.json(
      { message: "Internal Server Error", details: error.message },
      { status: 500 },
    );
  } finally {
    await prisma.$disconnect();
  }
});

async function cleanupExpiredOTPs(email) {
  try {
    const currentTime = new Date();
    await prisma.oTP.deleteMany({
      where: {
        email,
        expiresAt: {
          lte: currentTime,
        },
      },
    });
  } catch (error) {
    console.error("OTP Cleanup Error:", error);
  }
}
