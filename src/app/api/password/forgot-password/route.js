import { NextResponse } from "next/server";
import { sendMail } from "../../../../../lib/mailer";
import { PrismaClient } from "@prisma/client";
import { emailSchema } from "../../../../../lib/validationSchema";
import { withResetRateLimit } from "../../../../../lib/securityMiddleware";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const prisma = new PrismaClient();

export const POST = withResetRateLimit(async (req) => {
  try {
    const { email } = await req.json();
    const parsedEmail = emailSchema.safeParse(email);
    if (!parsedEmail.success) {
      console.log("Validation Errors:", parsedEmail.error.errors);
      return NextResponse.json(
        { error: "Invalid email", details: parsedEmail.error.errors },
        { status: 400 }
      );
    }

    const validatedEmail = parsedEmail.data.toLowerCase();

    // Check for existing Admin or Vendor using Prisma
    const adminUser = await prisma.admin.findUnique({
      where: { email: validatedEmail },
      select: { email: true },
    });

    const vendorUser = !adminUser
      ? await prisma.vendor.findUnique({
          where: { email: validatedEmail },
          select: { email: true },
        })
      : null;

    if (!adminUser && !vendorUser) {
      console.log("User not found:", validatedEmail);
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Generate OTP and hash it
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const hashedOtp = await bcrypt.hash(otp, 10);

    // Cleanup expired OTPs and existing OTPs for this email
    await cleanupExpiredOTPs(validatedEmail);
    await prisma.oTP.deleteMany({
      where: { email: validatedEmail },
    });

    // Store OTP using Prisma
    await prisma.oTP.create({
      data: {
        email: validatedEmail,
        code: hashedOtp,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
      },
    });

    // Generate JWT
    const token = jwt.sign({ email: validatedEmail }, process.env.JWT_SECRET, {
      expiresIn: "1m", // Matches OTP expiry
    });

    // Send OTP email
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
                <h1>Password Reset OTP</h1>
            </div>
            <div class="content">
                <div class="message">
                    Use the following OTP to reset your password:
                </div>
                <div class="otp-container">
                    <div class="otp-label">ONE TIME PASSWORD</div>
                    <div class="otp">${otp}</div>
                </div>
                <div class="note">⚠️ This code will expire in 10 minutes. If you didn't request this, ignore the email.</div>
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

    await sendMail(validatedEmail, otpHtml, {
      subject: "VendorBook Password Reset OTP",
      from: `"VendorBook" <${process.env.SMTP_FROM}>`,
    });

    console.log(`Password reset OTP sent to ${validatedEmail}`);

    return NextResponse.json(
      { message: "Password reset OTP sent successfully", token },
      { status: 200 }
    );
  } catch (error) {
    console.error("Forgot Password Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error", details: error.message },
      { status: 500 }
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