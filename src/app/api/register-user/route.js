import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { sendEmail } from "../../../../lib/sendEmail";
import { supabase } from "../../../../lib/supabaseClient";
import { ApprovalStatus } from "@prisma/client";

const prisma = new PrismaClient();

async function uploadFileToSupabase(folder, file, email) {
    if (!file) return null;
    
    const filePath = `${folder}/${Date.now()}_${email.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`;
    let fileBuffer;
    
    if (typeof file === 'string') {
        const base64Data = file.replace(/^data:application\/pdf;base64,/, '');
        fileBuffer = Buffer.from(base64Data, 'base64');
    } else if (file instanceof Uint8Array || file instanceof ArrayBuffer) {
        fileBuffer = file;
    } else if (typeof file === 'object' && file.data) {
        fileBuffer = file.data;
    } else {
        throw new Error("Invalid file format. Must be base64 or binary data.");
    }
    
    const { error } = await supabase.storage.from(`${folder}-files`).upload(filePath, fileBuffer, {
        cacheControl: "3600",
        upsert: false, 
        contentType: "application/pdf",
    });
    
    if (error) throw new Error(`File upload failed for ${folder}: ${error.message}`);
    
    const { data: publicUrlData } = supabase.storage.from(`${folder}-files`).getPublicUrl(filePath);
    return publicUrlData.publicUrl;
}

export async function POST(req) {
    let newVendor = null;
    try {
        const body = await req.json();
        const {
            email,
            gstNumber,
            gstFile,
            panNumber,
            panFile,
            gstAddress,
            name,
            orgName,
            designation,
            mobileNumber,
            // Bank Details
            accountNumber,
            ifscCode,
            bankName,
            bankHolderName,
            bankState,
            bankAddress,
            bankBranch,
            micrCode,
            canceledChequeFile,
            msmeNumber,
            msmeFile,
            // Company Details
            streetAddress,
            address1,
            address2,
            address3,
            country,
            stateAndCity,
            zipCode,
            website,
            paymentMethods,
            cinNumber,
            // Business Details
            companyFoundedYear,
            directorName,
            nameOfBusiness,
            businessType,
            otherGroupCompanies,
            msmeType,
        } = body;

        if (!email) return NextResponse.json({ message: "Email is required" }, { status: 400 });
        if (!gstNumber) return NextResponse.json({ message: "GST Number is required" }, { status: 400 });

        // Check if email already exists as vendor or admin
        const existingVendor = await prisma.vendor.findUnique({ where: { email } });
        const existingAdmin = await prisma.admin.findUnique({ where: { email } });
        if (existingVendor || existingAdmin) {
            return NextResponse.json({ message: "User already exists" }, { status: 400 });
        }

        // Check if there are any admins
        const adminCount = await prisma.admin.count();
        if (adminCount === 0) {
            return NextResponse.json({ message: "No admins found. Please contact system administrator to initialize the system." }, { status: 403 });
        }

        // Check if there are any level 1 approvers
        const level1ApproverCount = await prisma.approver.count({
            where: { level: 1 }
        });
        if (level1ApproverCount === 0) {
            return NextResponse.json({ message: "No level 1 approvers found. Vendor registration cannot proceed." }, { status: 403 });
        }

        const randomPassword = crypto.randomBytes(8).toString("hex");
        const hashedPassword = await bcrypt.hash(randomPassword, 10);

        // Upload files
        const gstFileUrl = await uploadFileToSupabase("gst", gstFile, email);
        const panFileUrl = await uploadFileToSupabase("pan", panFile, email);
        const msmeFileUrl = await uploadFileToSupabase("msme", msmeFile, email);
        const canceledChequeFileUrl = await uploadFileToSupabase("canceledcheque", canceledChequeFile, email);

        // Create vendor and related details in a transaction
        newVendor = await prisma.vendor.create({
            data: {
                email,
                password: hashedPassword,
                gstNumber,
                gstFileUrl,
                panNumber,
                panFileUrl,
                gstAddress,
                name,
                orgName,
                designation,
                mobileNumber,
                currentLevel: 1,
                status: ApprovalStatus.PENDING,
                bankDetails: {
                    create: {
                        accountNumber,
                        ifscCode,
                        bankName,
                        bankHolderName,
                        bankState,
                        bankAddress,
                        bankBranch,
                        micrCode,
                        canceledChequeFileUrl,
                        msmeNumber,
                        msmeFileUrl,
                    },
                },
                companyDetails: {
                    create: {
                        streetAddress,
                        address1,
                        address2,
                        address3,
                        country,
                        stateAndCity,
                        zipCode,
                        phoneNumber: mobileNumber, // Mirror Vendor.mobileNumber
                        website,
                        paymentMethods,
                        cinNumber,
                        email, // Mirror Vendor.email
                    },
                },
                businessDetails: {
                    create: {
                        companyFoundedYear,
                        directorName,
                        nameOfBusiness,
                        businessType,
                        otherGroupCompanies,
                        msmeType,
                        msmeNumber, // Reference BankDetails.msmeNumber
                    },
                },
            },
        });

        // Create GST record
        const { error: gstError } = await supabase.from("GST").insert([{
            gstNumber,
            vendorId: newVendor.id
        }]);

        if (gstError) {
            console.error("❌ Supabase Insert Error:", gstError);
            await prisma.vendor.delete({ where: { id: newVendor.id } });
            return NextResponse.json({ message: "Failed to save GST in table", error: gstError.message }, { status: 500 });
        }

        const vendorHtml = `<!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Your Account Password</title>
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
                    <div class="logo">Vendor Login</div>
                    <h1>Your Account Password</h1>
                </div>
                
                <div class="content">
                    <div class="greeting">Welcome to the VendorBook</div>
                    
                    <div class="message">
                        Your account has been created. Here is your temporary password:
                    </div>
                    
                    <div class="password-container">
                        <div class="password-label">TEMPORARY PASSWORD</div>
                        <div class="password">${randomPassword}</div>
                    </div>
                    
                    <div class="warning">⚠️ Please change this password upon your first login</div>
                    
                    <a href="${process.env.NEXT_PUBLIC_BASE_URL}/auth/login" class="button"; style="color: #FFFFFF";>Login to VendorBook</a>
                    
                    <div class="instructions">
                        <h2>Getting Started:</h2>
                        <ol>
                            <li>Visit the login page and enter your email and the temporary password above</li>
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

        await sendEmail(email, "Your Temporary Password", `Your temporary password is: ${randomPassword}. Please change it upon first login.`, vendorHtml);

        // Find level 1 approver
        const level1Approver = await prisma.approver.findFirst({
            where: { level: 1 }
        });

        // Send approval emails to all level 1 approvers
        if (level1Approver) {
            const approveLink = `${process.env.NEXT_PUBLIC_BASE_URL}/api/approve?vendorId=${newVendor.id}&approverId=${level1Approver.id}&level=1&action=approve`;
            const rejectLink = `${process.env.NEXT_PUBLIC_BASE_URL}/api/approve?vendorId=${newVendor.id}&approverId=${level1Approver.id}&level=1&action=reject`;
            const approvalEmailContent = `
                <div style="font-family: 'Segoe UI', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 900px; width: 100%; margin: 0 auto; padding: 15px; background-color: #f8f9fa; box-sizing: border-box; text-align: center;">
                    <div style="background-color: white; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.08); padding: 25px; border: 1px solid #e0e0e0; box-sizing: border-box; margin: 0 auto; max-width: 100%;">
                        <div style="text-align: center; margin-bottom: 20px;">
                            <h1 style="color: #2c3e50; font-size: 24px; margin: 0 0 5px 0; font-weight: 600;">User Registration Review</h1>
                            <p style="color: #7f8c8d; font-size: 14px; margin: 8px 0 0 0;">A new user has submitted their registration details</p>
                            <div style="width: 120px; height: 4px; background: linear-gradient(90deg, #3498db, #2980b9); margin: 15px auto; border-radius: 2px;"></div>
                        </div>
                        <div style="background: #f9f9f9; padding: 15px; border-radius: 8px; border-left: 5px solid #3498db; margin-bottom: 15px; text-align: left;">
                            <h2 style="font-size: 16px; color: #2c3e50; margin-bottom: 10px; text-align: center;">User Details</h2>
                            <table role="presentation" style="width: 100%; border-collapse: collapse; font-size: 14px; margin: 0 auto;">
                                <tr>
                                    <td style="padding: 8px; font-weight: bold; vertical-align: top; width: 20%;">Name:</td>
                                    <td style="padding: 8px; vertical-align: top; width: 30%;">${name || "N/A"}</td>
                                    <td style="padding: 8px; font-weight: bold; vertical-align: top; width: 20%;">Email:</td>
                                    <td style="padding: 8px; vertical-align: top; width: 30%;">${email}</td>
                                </tr>
                                <tr>
                                    <td style="padding: 8px; font-weight: bold; vertical-align: top;">Mobile Number:</td>
                                    <td style="padding: 8px; vertical-align: top;">${mobileNumber || "N/A"}</td>
                                    <td style="padding: 8px; font-weight: bold; vertical-align: top;">Organization:</td>
                                    <td style="padding: 8px; vertical-align: top;">${orgName || "N/A"}</td>
                                </tr>
                                <tr>
                                    <td style="padding: 8px; font-weight: bold; vertical-align: top;">Designation:</td>
                                    <td style="padding: 8px; vertical-align: top;">${designation || "N/A"}</td>
                                    <td style="padding: 8px; font-weight: bold; vertical-align: top;">GST Number:</td>
                                    <td style="padding: 8px; vertical-align: top;">${gstNumber || "N/A"}</td>
                                </tr>
                                <tr>
                                    <td style="padding: 8px; font-weight: bold; vertical-align: top;">PAN Number:</td>
                                    <td style="padding: 8px; vertical-align: top;">${panNumber || "N/A"}</td>
                                    <td style="padding: 8px; font-weight: bold; vertical-align: top;">MSME Number:</td>
                                    <td style="padding: 8px; vertical-align: top;">${msmeNumber || "N/A"}</td>
                                </tr>
                            </table>
                        </div>
                        <div style="background: #f9f9f9; padding: 15px; border-radius: 8px; border-left: 5px solid #3498db; margin-bottom: 15px; text-align: left;">
                            <h2 style="font-size: 16px; color: #2c3e50; margin-bottom: 10px; text-align: center;">Bank Details</h2>
                            <table role="presentation" style="width: 100%; border-collapse: collapse; font-size: 14px; margin: 0 auto;">
                                <tr>
                                    <td style="padding: 8px; font-weight: bold; vertical-align: top; width: 20%;">Bank Name:</td>
                                    <td style="padding: 8px; vertical-align: top; width: 30%;">${bankName || "N/A"}</td>
                                    <td style="padding: 8px; font-weight: bold; vertical-align: top; width: 20%;">Account Number:</td>
                                    <td style="padding: 8px; vertical-align: top; width: 30%;">${accountNumber || "N/A"}</td>
                                </tr>
                                <tr>
                                    <td style="padding: 8px; font-weight: bold; vertical-align: top;">IFSC Code:</td>
                                    <td style="padding: 8px; vertical-align: top;">${ifscCode || "N/A"}</td>
                                    <td style="padding: 8px;"></td>
                                    <td style="padding: 8px;"></td>
                                </tr>
                            </table>
                        </div>
                        <div style="text-align: center; margin-top: 20px;">
                            <a href="${approveLink}" style="background: #28a745; color: white; text-decoration: none; padding: 10px 20px; border-radius: 6px; display: inline-block; font-size: 14px; font-weight: 600; transition: 0.3s ease; box-shadow: 0 3px 6px rgba(0, 0, 0, 0.2); margin: 5px;" aria-label="Approve vendor registration">Approve</a>
                            <a href="${rejectLink}" style="background: #dc3545; color: white; text-decoration: none; padding: 10px 20px; border-radius: 6px; display: inline-block; font-size: 14px; font-weight: 600; transition: 0.3s ease; box-shadow: 0 3px 6px rgba(0, 0, 0, 0.2); margin: 5px;" aria-label="Reject vendor registration">Reject</a>
                        </div>
                    </div>
                </div>
                <style>
                    /* Ensure compatibility with Outlook and prevent text scaling */
                    body { -webkit-text-size-adjust: none; mso-line-height-rule: exactly; margin: 0; padding: 0; }
                    table { margin: 0 auto; }
                    /* Responsive styles for mobile */
                    @media only screen and (max-width: 600px) {
                        div[style*="max-width: 900px"] {
                            padding: 10px !important;
                        }
                        div[style*="padding: 25px"] {
                            padding: 15px !important;
                        }
                        h1[style*="font-size: 24px"] {
                            font-size: 20px !important;
                        }
                        p[style*="font-size: 14px"] {
                            font-size: 12px !important;
                        }
                        div[style*="width: 120px"] {
                            width: 100px !important;
                        }
                        h2[style*="font-size: 16px"] {
                            font-size: 14px !important;
                        }
                        table {
                            font-size: 12px !important;
                        }
                        tr {
                            display: flex !important;
                            flex-direction: column !important;
                        }
                        td[style*="padding: 8px"] {
                            padding: 6px !important;
                            display: block !important;
                            width: 100% !important;
                            box-sizing: border-box !important;
                        }
                        td[style*="width: 20%"], td[style*="width: 30%"] {
                            width: 100% !important;
                        }
                        a[style*="padding: 10px 20px"] {
                            padding: 8px 16px !important;
                            font-size: 12px !important;
                            display: block !important;
                            margin: 10px auto !important;
                            max-width: 200px !important;
                        }
                    }
                    /* Further adjustments for very small screens */
                    @media only screen and (max-width: 400px) {
                        table {
                            font-size: 11px !important;
                        }
                        td[style*="padding: 6px"] {
                            padding: 4px !important;
                        }
                        h1[style*="font-size: 20px"] {
                            font-size: 18px !important;
                        }
                        h2[style*="font-size: 14px"] {
                            font-size: 13px !important;
                        }
                    }
                </style>
            `;

            await sendEmail(
                level1Approver.email,
                "Vendor Approval Request",
                "Please review the vendor details",
                approvalEmailContent
            );
        }

        return NextResponse.json({ message: "User registered successfully, check email for password. Awaiting approval." }, { status: 201 });

    } catch (error) {
        console.error("❌ Error:", error.message);
        
        if (newVendor) {
            await prisma.vendor.delete({ where: { id: newVendor.id } });
            console.log("🔄 Rolled back user creation.");
        }

        return NextResponse.json({ message: "Something went wrong", error: error.message }, { status: 500 });
    } finally {
        await prisma.$disconnect();
    }
}