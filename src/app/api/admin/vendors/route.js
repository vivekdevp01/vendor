import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { withAuth } from "../../../../../lib/securityMiddleware";
import { z } from "zod";

const prisma = new PrismaClient();

const getSchema = z
  .object({
    id: z.string().uuid("Invalid ID").optional(),
    page: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val, 10) : 1))
      .catch(1)
      .refine((val) => Number.isInteger(val) && val > 0, {
        message: "Page must be a positive integer",
      }),
    limit: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val, 10) : 10))
      .catch(10)
      .refine((val) => Number.isInteger(val) && val > 0 && val <= 50, {
        message: "Limit must be an integer between 1 and 50",
      }),
    status: z.enum(["PENDING", "APPROVED", "REJECTED"]).optional().catch(undefined),
    name: z.string().optional().catch(undefined),
    blocklisted: z
      .string()
      .optional()
      .transform((val) => (val === "true" ? true : val === "false" ? false : undefined))
      .catch(undefined),
  })
  .catch({
    page: 1,
    limit: 10,
  });

const putSchema = z.object({
  id: z.string().uuid("Invalid ID"),
  // Vendor fields
  name: z.string().min(1, "Name is required").optional(),
  email: z.string().email("Invalid email").optional(),
  mobileNumber: z.string().regex(/^\+?\d{10,15}$/, "Invalid mobile number").optional(),
  orgName: z.string().optional(),
  designation: z.string().optional(),
  gstNumber: z.string().regex(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, "Invalid GST number").optional(),
  panNumber: z.string().regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, "Invalid PAN number").optional(),
  status: z.enum(["PENDING", "APPROVED", "REJECTED"]).optional(),
  blocklisted: z.boolean().optional(),
  gstFileUrl: z.string().url("Invalid URL").optional(),
  // BankDetails fields
  msmeNumber: z.string().optional(),
  bankName: z.string().optional(),
  accountNumber: z.string().optional(),
  ifscCode: z.string().regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, "Invalid IFSC code").optional(),
  bankHolderName: z.string().optional(),
  bankState: z.string().optional(),
  bankAddress: z.string().optional(),
  bankBranch: z.string().optional(),
  micrCode: z.string().regex(/^\d{9}$/, "Invalid MICR code").optional(),
  msmeFileUrl: z.string().url("Invalid URL").optional(),
  canceledChequeFileUrl: z.string().url("Invalid URL").optional(),
  // CompanyDetails fields
  streetAddress: z.string().optional(),
  address1: z.string().optional(),
  address2: z.string().optional(),
  address3: z.string().optional(),
  country: z.string().optional(),
  stateAndCity: z.string().optional(),
  zipCode: z.string().regex(/^\d{5,6}$/, "Invalid zip code").optional(),
  phoneNumber: z.string().regex(/^\+?\d{10,15}$/, "Invalid phone number").optional(),
  website: z.string().url("Invalid URL").optional(),
  paymentMethods: z.string().optional(),
  cinNumber: z.string().regex(/^[A-Z0-9]{21}$/, "Invalid CIN number").optional(),
  companyEmail: z.string().email("Invalid email").optional(),
  // BusinessDetails fields
  companyFoundedYear: z.string().regex(/^\d{4}$/, "Invalid year").optional(),
  directorName: z.string().optional(),
  nameOfBusiness: z.string().optional(),
  businessType: z.string().optional(),
  otherGroupCompanies: z.string().optional(),
  msmeType: z.string().optional(),
  businessMsmeNumber: z.string().optional(),
});

const deleteSchema = z.object({
  id: z.string().uuid("Invalid ID"),
});

export const GET = withAuth(async (req) => {
  try {
    const { searchParams } = new URL(req.url);
    const rawParams = Object.fromEntries(searchParams);
    console.log("Raw Query Params:", rawParams);

    const parsed = getSchema.safeParse(rawParams);
    if (!parsed.success) {
      console.log("Validation Errors:", parsed.error.errors);
      return NextResponse.json(
        { error: "Invalid query parameters", details: parsed.error.errors },
        { status: 400 }
      );
    }

    const { id, page, limit, status, name, blocklisted } = parsed.data;
    console.log("Parsed Params:", { id, page, limit, status, name, blocklisted });

    if (id) {
      const vendor = await prisma.vendor.findUnique({
        where: { id },
        include: {
          bankDetails: true,
          companyDetails: true,
          businessDetails: true,
          approvals:{
            include:{
              approver:true
            }
          }
        },
      });

      if (!vendor) {
        return NextResponse.json({ error: "Vendor not found" }, { status: 404 });
      }

      // Flatten response
      const response = {
        ...vendor,
        // BankDetails
        msmeNumber: vendor.bankDetails?.msmeNumber || null,
        bankName: vendor.bankDetails?.bankName || null,
        accountNumber: vendor.bankDetails?.accountNumber || null,
        ifscCode: vendor.bankDetails?.ifscCode || null,
        bankHolderName: vendor.bankDetails?.bankHolderName || null,
        bankState: vendor.bankDetails?.bankState || null,
        bankAddress: vendor.bankDetails?.bankAddress || null,
        bankBranch: vendor.bankDetails?.bankBranch || null,
        micrCode: vendor.bankDetails?.micrCode || null,
        msmeFileUrl: vendor.bankDetails?.msmeFileUrl || null,
        canceledChequeFileUrl: vendor.bankDetails?.canceledChequeFileUrl || null,
        // CompanyDetails
        streetAddress: vendor.companyDetails?.streetAddress || null,
        address1: vendor.companyDetails?.address1 || null,
        address2: vendor.companyDetails?.address2 || null,
        address3: vendor.companyDetails?.address3 || null,
        country: vendor.companyDetails?.country || null,
        stateAndCity: vendor.companyDetails?.stateAndCity || null,
        zipCode: vendor.companyDetails?.zipCode || null,
        phoneNumber: vendor.companyDetails?.phoneNumber || null,
        website: vendor.companyDetails?.website || null,
        paymentMethods: vendor.companyDetails?.paymentMethods || null,
        cinNumber: vendor.companyDetails?.cinNumber || null,
        companyEmail: vendor.companyDetails?.companyEmail || null,
        // BusinessDetails
        companyFoundedYear: vendor.businessDetails?.companyFoundedYear || null,
        directorName: vendor.businessDetails?.directorName || null,
        nameOfBusiness: vendor.businessDetails?.nameOfBusiness || null,
        businessType: vendor.businessDetails?.businessType || null,
        otherGroupCompanies: vendor.businessDetails?.otherGroupCompanies || null,
        msmeType: vendor.businessDetails?.msmeType || null,
        businessMsmeNumber: vendor.businessDetails?.businessMsmeNumber || null,
        approvals:vendor.approvals
      };
      delete response.bankDetails;
      delete response.companyDetails;
      delete response.businessDetails;

      return NextResponse.json(response);
    }

    const where = {};
    if (status) where.status = status;
    if (name) where.name = { contains: name, mode: "insensitive" };
    if (blocklisted !== undefined) where.blocklisted = blocklisted;

    const queryStart = Date.now();
    const vendors = await prisma.vendor.findMany({
      where,
      include: {
        bankDetails: true,
        companyDetails: true,
        businessDetails: true,
      },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: "desc" },
    });

    const total = await prisma.vendor.count({ where });
    console.log(`Vendors Query Time: ${Date.now() - queryStart}ms`);

    // Flatten vendors
    const flattenedVendors = vendors.map((vendor) => ({
      ...vendor,
      msmeNumber: vendor.bankDetails?.msmeNumber || null,
      bankName: vendor.bankDetails?.bankName || null,
      accountNumber: vendor.bankDetails?.accountNumber || null,
      ifscCode: vendor.bankDetails?.ifscCode || null,
      bankHolderName: vendor.bankDetails?.bankHolderName || null,
      bankState: vendor.bankDetails?.bankState || null,
      bankAddress: vendor.bankDetails?.bankAddress || null,
      bankBranch: vendor.bankDetails?.bankBranch || null,
      micrCode: vendor.bankDetails?.micrCode || null,
      msmeFileUrl: vendor.bankDetails?.msmeFileUrl || null,
      canceledChequeFileUrl: vendor.bankDetails?.canceledChequeFileUrl || null,
      streetAddress: vendor.companyDetails?.streetAddress || null,
      address1: vendor.companyDetails?.address1 || null,
      address2: vendor.companyDetails?.address2 || null,
      address3: vendor.companyDetails?.address3 || null,
      country: vendor.companyDetails?.country || null,
      stateAndCity: vendor.companyDetails?.stateAndCity || null,
      zipCode: vendor.companyDetails?.zipCode || null,
      phoneNumber: vendor.companyDetails?.phoneNumber || null,
      website: vendor.companyDetails?.website || null,
      paymentMethods: vendor.companyDetails?.paymentMethods || null,
      cinNumber: vendor.companyDetails?.cinNumber || null,
      companyEmail: vendor.companyDetails?.companyEmail || null,
      companyFoundedYear: vendor.businessDetails?.companyFoundedYear || null,
      directorName: vendor.businessDetails?.directorName || null,
      nameOfBusiness: vendor.businessDetails?.nameOfBusiness || null,
      businessType: vendor.businessDetails?.businessType || null,
      otherGroupCompanies: vendor.businessDetails?.otherGroupCompanies || null,
      msmeType: vendor.businessDetails?.msmeType || null,
      businessMsmeNumber: vendor.businessDetails?.businessMsmeNumber || null,
    })).map(({ bankDetails, companyDetails, businessDetails, ...rest }) => rest);

    return NextResponse.json({ data: flattenedVendors, total });
  } catch (error) {
    console.error("Vendors Fetch Error:", error);
    if (error.code === "P2025") {
      return NextResponse.json({ error: "Vendor not found" }, { status: 404 });
    }
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}, true);

export const PUT = withAuth(async (req) => {
  try {
    const body = await req.json();
    const parsed = putSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.errors },
        { status: 400 }
      );
    }

    const {
      id,
      // Vendor fields
      name,
      email,
      mobileNumber,
      orgName,
      designation,
      gstNumber,
      panNumber,
      status,
      blocklisted,
      gstFileUrl,
      // BankDetails fields
      msmeNumber,
      bankName,
      accountNumber,
      ifscCode,
      bankHolderName,
      bankState,
      bankAddress,
      bankBranch,
      micrCode,
      msmeFileUrl,
      canceledChequeFileUrl,
      // CompanyDetails fields
      streetAddress,
      address1,
      address2,
      address3,
      country,
      stateAndCity,
      zipCode,
      phoneNumber,
      website,
      paymentMethods,
      cinNumber,
      companyEmail,
      // BusinessDetails fields
      companyFoundedYear,
      directorName,
      nameOfBusiness,
      businessType,
      otherGroupCompanies,
      msmeType,
      businessMsmeNumber,
    } = parsed.data;

    // Check if vendor exists
    const vendorExists = await prisma.vendor.findUnique({ where: { id } });
    if (!vendorExists) {
      return NextResponse.json({ error: "Vendor not found" }, { status: 404 });
    }

    // Update Vendor fields
    const updatedVendor = await prisma.vendor.update({
      where: { id },
      data: {
        name,
        email,
        mobileNumber,
        orgName,
        designation,
        gstNumber,
        panNumber,
        status,
        blocklisted,
        gstFileUrl,
      },
    });

    // Update or create BankDetails
    if (
      msmeNumber ||
      bankName ||
      accountNumber ||
      ifscCode ||
      bankHolderName ||
      bankState ||
      bankAddress ||
      bankBranch ||
      micrCode ||
      msmeFileUrl ||
      canceledChequeFileUrl
    ) {
      await prisma.bankDetails.upsert({
        where: { vendorId: id },
        update: {
          msmeNumber: msmeNumber || undefined,
          bankName: bankName || undefined,
          accountNumber: accountNumber || undefined,
          ifscCode: ifscCode || undefined,
          bankHolderName: bankHolderName || undefined,
          bankState: bankState || undefined,
          bankAddress: bankAddress || undefined,
          bankBranch: bankBranch || undefined,
          micrCode: micrCode || undefined,
          msmeFileUrl: msmeFileUrl || undefined,
          canceledChequeFileUrl: canceledChequeFileUrl || undefined,
        },
        create: {
          vendorId: id,
          msmeNumber,
          bankName,
          accountNumber,
          ifscCode,
          bankHolderName,
          bankState,
          bankAddress,
          bankBranch,
          micrCode,
          msmeFileUrl,
          canceledChequeFileUrl,
        },
      });
    }

    // Update or create CompanyDetails
    if (
      streetAddress ||
      address1 ||
      address2 ||
      address3 ||
      country ||
      stateAndCity ||
      zipCode ||
      phoneNumber ||
      website ||
      paymentMethods ||
      cinNumber ||
      companyEmail
    ) {
      await prisma.companyDetails.upsert({
        where: { vendorId: id },
        update: {
          streetAddress: streetAddress || undefined,
          address1: address1 || undefined,
          address2: address2 || undefined,
          address3: address3 || undefined,
          country: country || undefined,
          stateAndCity: stateAndCity || undefined,
          zipCode: zipCode || undefined,
          phoneNumber: phoneNumber || undefined,
          website: website || undefined,
          paymentMethods: paymentMethods || undefined,
          cinNumber: cinNumber || undefined,
          companyEmail: companyEmail || undefined,
        },
        create: {
          vendorId: id,
          streetAddress,
          address1,
          address2,
          address3,
          country,
          stateAndCity,
          zipCode,
          phoneNumber,
          website,
          paymentMethods,
          cinNumber,
          companyEmail,
        },
      });
    }

    // Update or create BusinessDetails
    if (
      companyFoundedYear ||
      directorName ||
      nameOfBusiness ||
      businessType ||
      otherGroupCompanies ||
      msmeType ||
      businessMsmeNumber
    ) {
      await prisma.businessDetails.upsert({
        where: { vendorId: id },
        update: {
          companyFoundedYear: companyFoundedYear || undefined,
          directorName: directorName || undefined,
          nameOfBusiness: nameOfBusiness || undefined,
          businessType: businessType || undefined,
          otherGroupCompanies: otherGroupCompanies || undefined,
          msmeType: msmeType || undefined,
          businessMsmeNumber: businessMsmeNumber || undefined,
        },
        create: {
          vendorId: id,
          companyFoundedYear,
          directorName,
          nameOfBusiness,
          businessType,
          otherGroupCompanies,
          msmeType,
          businessMsmeNumber,
        },
      });
    }

    // Fetch updated vendor with all details
    const updatedData = await prisma.vendor.findUnique({
      where: { id },
      include: {
        bankDetails: true,
        companyDetails: true,
        businessDetails: true,
      },
    });

    // Flatten response
    const response = {
      ...updatedData,
      msmeNumber: updatedData.bankDetails?.msmeNumber || null,
      bankName: updatedData.bankDetails?.bankName || null,
      accountNumber: updatedData.bankDetails?.accountNumber || null,
      ifscCode: updatedData.bankDetails?.ifscCode || null,
      bankHolderName: updatedData.bankDetails?.bankHolderName || null,
      bankState: updatedData.bankDetails?.bankState || null,
      bankAddress: updatedData.bankDetails?.bankAddress || null,
      bankBranch: updatedData.bankDetails?.bankBranch || null,
      micrCode: updatedData.bankDetails?.micrCode || null,
      msmeFileUrl: updatedData.bankDetails?.msmeFileUrl || null,
      canceledChequeFileUrl: updatedData.bankDetails?.canceledChequeFileUrl || null,
      streetAddress: updatedData.companyDetails?.streetAddress || null,
      address1: updatedData.companyDetails?.address1 || null,
      address2: updatedData.companyDetails?.address2 || null,
      address3: updatedData.companyDetails?.address3 || null,
      country: updatedData.companyDetails?.country || null,
      stateAndCity: updatedData.companyDetails?.stateAndCity || null,
      zipCode: updatedData.companyDetails?.zipCode || null,
      phoneNumber: updatedData.companyDetails?.phoneNumber || null,
      website: updatedData.companyDetails?.website || null,
      paymentMethods: updatedData.companyDetails?.paymentMethods || null,
      cinNumber: updatedData.companyDetails?.cinNumber || null,
      companyEmail: updatedData.companyDetails?.companyEmail || null,
      companyFoundedYear: updatedData.businessDetails?.companyFoundedYear || null,
      directorName: updatedData.businessDetails?.directorName || null,
      nameOfBusiness: updatedData.businessDetails?.nameOfBusiness || null,
      businessType: updatedData.businessDetails?.businessType || null,
      otherGroupCompanies: updatedData.businessDetails?.otherGroupCompanies || null,
      msmeType: updatedData.businessDetails?.msmeType || null,
      businessMsmeNumber: updatedData.businessDetails?.businessMsmeNumber || null,
    };
    delete response.bankDetails;
    delete response.companyDetails;
    delete response.businessDetails;

    return NextResponse.json(response);
  } catch (error) {
    console.error("Vendor Update Error:", error);
    if (error.code === "P2025") {
      return NextResponse.json({ error: "Vendor not found" }, { status: 404 });
    }
    if (error.code === "P2002") {
      return NextResponse.json(
        { error: "Unique constraint violation", details: error.meta },
        { status: 400 }
      );
    }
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

    await prisma.vendor.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Vendor Delete Error:", error);
    if (error.code === "P2025") {
      return NextResponse.json({ error: "Vendor not found" }, { status: 404 });
    }
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}, true);