import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { sendEmail } from "../../../../lib/sendEmail";

const prisma = new PrismaClient();

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const vendorId = searchParams.get("vendorId");
  const approverId = searchParams.get("approverId");
  const level = parseInt(searchParams.get("level"));
  const action = searchParams.get("action");

  if (!vendorId || !approverId || !level || !action) {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_BASE_URL}/approval-result?status=error&message=Missing parameters`
    );
  }

  try {
    // Check if approval already exists for this vendor and level
    const existingApproval = await prisma.approval.findFirst({
      where: {
        vendorId,
        level,
      },
    });

    const approvalStatus = action === "approve" ? "APPROVED" : "REJECTED";

    // If approval exists, update it; otherwise, create it
    if (existingApproval) {
      if (existingApproval.status !== "PENDING") {
        return NextResponse.redirect(
          `${process.env.NEXT_PUBLIC_BASE_URL}/approval-result?status=info&message=Decision already submitted`
        );
      }

      await prisma.approval.update({
        where: { id: existingApproval.id },
        data: {
          approverId,
          status: approvalStatus,
          updatedAt: new Date(),
        },
      });
    } else {
      await prisma.approval.create({
        data: {
          vendorId,
          approverId,
          level,
          status: approvalStatus,
        },
      });
    }

    // Get vendor details with related data
    const vendor = await prisma.vendor.findUnique({
      where: { id: vendorId },
      include: {
        approvals: true,
        gst: true,
        bankDetails: true, // Include BankDetails
      },
    });

    if (!vendor) {
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_BASE_URL}/approval-result?status=error&message=Vendor not found`
      );
    }

    // Handle rejection
    if (action === "reject") {
      await prisma.vendor.update({
        where: { id: vendorId },
        data: {
          status: "REJECTED",
          currentLevel: level,
        },
      });

      await sendEmail(
        vendor.email,
        "Registration Rejected",
        `Your registration has been rejected at level ${level}.`
      );

      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_BASE_URL}/approval-result?status=success&action=reject`
      );
    }

    // Check if all approvers at current level approved
    const levelApprovers = await prisma.approver.findMany({ where: { level } });
    const levelApprovals = (vendor.approvals || []).filter(
      (a) => a.level === level && a.status === "APPROVED"
    );

    if (levelApprovals.length === levelApprovers.length) {
      const nextLevel = level + 1;
      const nextLevelApprovers = await prisma.approver.findMany({
        where: { level: nextLevel },
      });

      if (nextLevelApprovers.length > 0) {
        await prisma.vendor.update({
          where: { id: vendorId },
          data: { currentLevel: nextLevel },
        });

        for (const approver of nextLevelApprovers) {
          const approveLink = `${process.env.NEXT_PUBLIC_BASE_URL}/api/approve?vendorId=${vendorId}&approverId=${approver.id}&level=${nextLevel}&action=approve`;
          const rejectLink = `${process.env.NEXT_PUBLIC_BASE_URL}/api/approve?vendorId=${vendorId}&approverId=${approver.id}&level=${nextLevel}&action=reject`;

          // Define variables for email template
          const vendorName = vendor.name || "N/A";
          const vendorEmail = vendor.email || "N/A";
          const mobileNumber = vendor.mobileNumber || "N/A";
          const orgName = vendor.orgName || "N/A";
          const designation = vendor.designation || "N/A";
          const gstNumber = vendor.gstNumber || "N/A";
          const panNumber = vendor.panNumber || "N/A";
          const msmeNumber = vendor.bankDetails?.msmeNumber || vendor.msmeNumber || "N/A";
          const bankName = vendor.bankDetails?.bankName || "N/A";
          const accountNumber = vendor.bankDetails?.accountNumber || "N/A";
          const ifscCode = vendor.bankDetails?.ifscCode || "N/A";

          // Responsive email template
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
                      <td style="padding: 8px; vertical-align: top; width: 30%;">${vendorName}</td>
                      <td style="padding: 8px; font-weight: bold; vertical-align: top; width: 20%;">Email:</td>
                      <td style="padding: 8px; vertical-align: top; width: 30%;">${vendorEmail}</td>
                    </tr>
                    <tr>
                      <td style="padding: 8px; font-weight: bold; vertical-align: top;">Mobile Number:</td>
                      <td style="padding: 8px; vertical-align: top;">${mobileNumber}</td>
                      <td style="padding: 8px; font-weight: bold; vertical-align: top;">Organization:</td>
                      <td style="padding: 8px; vertical-align: top;">${orgName}</td>
                    </tr>
                    <tr>
                      <td style="padding: 8px; font-weight: bold; vertical-align: top;">Designation:</td>
                      <td style="padding: 8px; vertical-align: top;">${designation}</td>
                      <td style="padding: 8px; font-weight: bold; vertical-align: top;">GST Number:</td>
                      <td style="padding: 8px; vertical-align: top;">${gstNumber}</td>
                    </tr>
                    <tr>
                      <td style="padding: 8px; font-weight: bold; vertical-align: top;">PAN Number:</td>
                      <td style="padding: 8px; vertical-align: top;">${panNumber}</td>
                      <td style="padding: 8px; font-weight: bold; vertical-align: top;">MSME Number:</td>
                      <td style="padding: 8px; vertical-align: top;">${msmeNumber}</td>
                    </tr>
                  </table>
                </div>
                <div style="background: #f9f9f9; padding: 15px; border-radius: 8px; border-left: 5px solid #3498db; margin-bottom: 15px; text-align: left;">
                  <h2 style="font-size: 16px; color: #2c3e50; margin-bottom: 10px; text-align: center;">Bank Details</h2>
                  <table role="presentation" style="width: 100%; border-collapse: collapse; font-size: 14px; margin: 0 auto;">
                    <tr>
                      <td style="padding: 8px; font-weight: bold; vertical-align: top; width: 20%;">Bank Name:</td>
                      <td style="padding: 8px; vertical-align: top; width: 30%;">${bankName}</td>
                      <td style="padding: 8px; font-weight: bold; vertical-align: top; width: 20%;">Account Number:</td>
                      <td style="padding: 8px; vertical-align: top; width: 30%;">${accountNumber}</td>
                    </tr>
                    <tr>
                      <td style="padding: 8px; font-weight: bold; vertical-align: top;">IFSC Code:</td>
                      <td style="padding: 8px; vertical-align: top;">${ifscCode}</td>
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
              body { -webkit-text-size-adjust: none; mso-line-height-rule: exactly; margin: 0; padding: 0; }
              table { margin: 0 auto; }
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
            approver.email,
            `Vendor Approval Required (Level ${nextLevel})`,
            "Please review the vendor details",
            approvalEmailContent
          );
        }
      } else {
        // Final approval
        await prisma.vendor.update({
          where: { id: vendorId },
          data: {
            status: "APPROVED",
            currentLevel: 0,
          },
        });

        await sendEmail(
          vendor.email,
          "Registration Approved",
          "Your vendor registration has been fully approved."
        );
      }
    }

    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_BASE_URL}/approval-result?status=success&action=approve`
    );
  } catch (error) {
    console.error("Approval error:", error);
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_BASE_URL}/approval-result?status=error&message=${encodeURIComponent(
        error.message
      )}`
    );
  } finally {
    await prisma.$disconnect();
  }
}