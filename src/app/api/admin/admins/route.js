import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { sendEmail } from "../../../../../lib/sendEmail";
import { withAuth } from "../../../../../lib/securityMiddleware";
import { adminSchema } from "../../../../../lib/validationSchema";
import sanitizeHtml from "sanitize-html";

const prisma = new PrismaClient();

export const GET = withAuth(async (req, session) => {
  try {
    if (!session.user.isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (id) {
      if (!adminSchema.shape.id.safeParse(id).success) {
        return NextResponse.json({ error: "Invalid admin ID" }, { status: 400 });
      }
      const admin = await prisma.admin.findUnique({
        where: { id },
        select: {
          id: true,
          name: true,
          email: true,
          phoneNumber: true,
          designation: true,
          createdAt: true,
        },
      });
      if (!admin) {
        return NextResponse.json({ error: "Admin not found" }, { status: 404 });
      }
      return NextResponse.json(admin);
    }

    const admins = await prisma.admin.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        phoneNumber: true,
        designation: true,
        createdAt: true,
      },
    });
    return NextResponse.json(admins);
  } catch (error) {
    console.error("Admin Fetch Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}, true);

export const POST = withAuth(async (req, session) => {
  try {
    if (!session.user.isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const data = await req.json();
    const parsedData = adminSchema.omit({ id: true }).safeParse(data);
    if (!parsedData.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsedData.error.errors },
        { status: 400 }
      );
    }

    const { name, email, phoneNumber, designation } = parsedData.data;

    const existingAdmin = await prisma.admin.findUnique({ where: { email } });
    if (existingAdmin) {
      return NextResponse.json(
        { error: "Admin with this email already exists" },
        { status: 400 }
      );
    }

    const randomPassword = crypto.randomBytes(8).toString("hex");
    const hashedPassword = await bcrypt.hash(randomPassword, 10);

    const newAdmin = await prisma.admin.create({
      data: {
        name: sanitizeHtml(name || ""),
        email,
        phoneNumber: phoneNumber || "",
        designation: sanitizeHtml(designation || ""),
        password: hashedPassword,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phoneNumber: true,
        designation: true,
        createdAt: true,
      },
    });

    const adminPasswordHTML = `
                <!DOCTYPE html>
                <html lang="en">
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>Your Admin Account Password</title>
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
                            padding: 0;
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
                        .greeting {
                            font-size: 18px;
                            font-weight: 500;
                            margin-bottom: 24px;
                            color: #111827;
                        }
                        .message {
                            font-size: 16px;
                            margin-bottom: 32px;
                            color: #4b5563;
                        }
                        .password-container {
                            margin: 0 auto 32px;
                            padding: 16px;
                            background-color: #f0f9ff;
                            border-radius: 8px;
                            display: inline-block;
                            border: 1px dashed #93c5fd;
                        }
                        .password-label {
                            font-size: 14px;
                            font-weight: 600;
                            color: #3b82f6;
                            margin-bottom: 8px;
                        }
                        .password {
                            font-size: 24px;
                            font-weight: 700;
                            color: #1e40af;
                            padding: 8px 16px;
                            font-family: 'Courier New', monospace;
                            background-color: #e0f2fe;
                            border-radius: 4px;
                            letter-spacing: 1px;
                        }
                        .warning {
                            margin-top: 24px;
                            color: #b91c1c;
                            font-size: 14px;
                            font-weight: 500;
                        }
                        .instructions {
                            margin-top: 32px;
                            padding: 16px;
                            background-color: #f9fafb;
                            border-radius: 8px;
                            text-align: left;
                        }
                        .instructions h2 {
                            margin-top: 0;
                            font-size: 16px;
                            color: #111827;
                        }
                        .instructions ol {
                            margin: 16px 0 0;
                            padding-left: 24px;
                            color: #4b5563;
                        }
                        .instructions li {
                            margin-bottom: 8px;
                        }
                        .button {
                            display: inline-block;
                            margin: 24px 0;
                            padding: 12px 24px;
                            background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%);
                            color: white;
                            text-decoration: none;
                            border-radius: 6px;
                            font-weight: 600;
                            box-shadow: 0 4px 6px rgba(37, 99, 235, 0.15);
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
                            <div class="logo">Admin Portal</div>
                            <h1>Your Account Password</h1>
                        </div>
                        
                        <div class="content">
                            <div class="greeting">Welcome to the Admin Panel</div>
                            
                            <div class="message">
                                Your admin account has been created. Here is your temporary password:
                            </div>
                            
                            <div class="password-container">
                                <div class="password-label">TEMPORARY PASSWORD</div>
                                <div class="password">${randomPassword}</div>
                            </div>
                            
                            <div class="warning">⚠️ Please change this password upon your first login</div>
                            
                            <a href=${process.env.NEXT_PUBLIC_BASE_URL/auth/login} class="button">Login to Admin Panel</a>
                            
                            <div class="instructions">
                                <h2>Getting Started:</h2>
                                <ol>
                                    <li>Visit the admin portal and enter your email and the temporary password above</li>
                                    <li>You will be prompted to create a new password</li>
                                    <li>Choose a strong password that includes uppercase letters, numbers, and special characters</li>
                                </ol>
                            </div>
                        </div>
                        
                        <div class="footer">
                            <p>This is a system-generated email. Please do not reply directly to this message.</p>
                            
                            <div class="address">
                                <p>© ${new Date().getFullYear()} VendorBook. All rights reserved.</p>
                            </div>
                        </div>
                    </div>
                </body>
                </html>
                `;

                // Now use the HTML template in your function call
                await sendEmail(
                email, 
                "Your Admin Account Password", 
                `Your admin password is: ${randomPassword}. Please change it upon first login.`,
                adminPasswordHTML
                );

    return NextResponse.json(newAdmin);
  } catch (error) {
    console.error("Admin Create Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}, true);

export const DELETE = withAuth(async (req, session) => {
  try {
    if (!session.user.isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!adminSchema.shape.id.safeParse(id).success) {
      return NextResponse.json({ error: "Invalid admin ID" }, { status: 400 });
    }

    if (id === session.user.id) {
      return NextResponse.json(
        { error: "You cannot delete your own account" },
        { status: 400 }
      );
    }

    await prisma.admin.delete({ where: { id } });
    return NextResponse.json({ message: "Admin deleted successfully" });
  } catch (error) {
    console.error("Admin Delete Error:", error);
    if (error.code === "P2025") {
      return NextResponse.json({ error: "Admin not found" }, { status: 404 });
    }
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}, true);

export const PUT = withAuth(async (req, session) => {
  try {
    if (!session.user.isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const data = await req.json();
    const parsedData = adminSchema.safeParse(data);
    if (!parsedData.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsedData.error.errors },
        { status: 400 }
      );
    }

    const { id, name, email, phoneNumber, designation } = parsedData.data;

    const existingAdmin = await prisma.admin.findFirst({
      where: { email, NOT: { id } },
    });
    if (existingAdmin) {
      return NextResponse.json(
        { error: "Email is already in use by another admin" },
        { status: 400 }
      );
    }

    const updatedAdmin = await prisma.admin.update({
      where: { id },
      data: {
        name: sanitizeHtml(name || ""),
        email,
        phoneNumber: phoneNumber || "",
        designation: sanitizeHtml(designation || ""),
      },
      select: {
        id: true,
        name: true,
        email: true,
        phoneNumber: true,
        designation: true,
        createdAt: true,
      },
    });

    return NextResponse.json(updatedAdmin);
  } catch (error) {
    console.error("Admin Update Error:", error);
    if (error.code === "P2025") {
      return NextResponse.json({ error: "Admin not found" }, { status: 404 });
    }
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}, true);