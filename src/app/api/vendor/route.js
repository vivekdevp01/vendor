import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { withAuth, withRateLimit } from "../../../../lib/securityMiddleware";
import { vendorSchema, vendorQuerySchema } from "../../../../lib/validationSchema";

const prisma = new PrismaClient();

export const PUT = withAuth(async (req, session) => {
  try {
    // Validate request body
    const rawData = await req.json();
    const validation = vendorSchema.safeParse(rawData);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid data", details: validation.error.errors },
        { status: 400 }
      );
    }

    const {
      id,
      // BankDetails fields
      msmeNumber,
      bankName,
      accountNumber,
      ifscCode,
      bankHolderName,
      msmeFileUrl,
      canceledChequeFileUrl,
      bankState,
      bankAddress,
      bankBranch,
      micrCode,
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
      // Vendor fields
      ...vendorData
    } = validation.data;

    // Ensure the user is admin or owns the vendor record
    if (!session.user.isAdmin) {
      const vendor = await prisma.vendor.findUnique({
        where: { id },
        select: { email: true },
      });

      if (vendor?.email !== session.user.email) {
        return NextResponse.json(
          { error: "Unauthorized to update this vendor" },
          { status: 403 }
        );
      }
    }

    // Exclude certain fields from Vendor update
    const { approvals, createdAt, updatedAt, ...updateData } = vendorData;

    // Update Vendor fields
    const updatedVendor = await prisma.vendor.update({
      where: { id },
      data: updateData,
    });

    // Update or create BankDetails
    if (
      msmeNumber ||
      bankName ||
      accountNumber ||
      ifscCode ||
      bankHolderName ||
      msmeFileUrl ||
      canceledChequeFileUrl ||
      bankState ||
      bankAddress ||
      bankBranch ||
      micrCode
    ) {
      await prisma.bankDetails.upsert({
        where: { vendorId: id },
        update: {
          msmeNumber: msmeNumber || undefined,
          bankName: bankName || undefined,
          accountNumber: accountNumber || undefined,
          ifscCode: ifscCode || undefined,
          bankHolderName: bankHolderName || undefined,
          msmeFileUrl: msmeFileUrl || undefined,
          canceledChequeFileUrl: canceledChequeFileUrl || undefined,
          bankState: bankState || undefined,
          bankAddress: bankAddress || undefined,
          bankBranch: bankBranch || undefined,
          micrCode: micrCode || undefined,
        },
        create: {
          vendorId: id,
          msmeNumber,
          bankName,
          accountNumber,
          ifscCode,
          bankHolderName,
          msmeFileUrl,
          canceledChequeFileUrl,
          bankState,
          bankAddress,
          bankBranch,
          micrCode,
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
          email: companyEmail || undefined,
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
          email: companyEmail,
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
          msmeNumber: businessMsmeNumber || undefined,
        },
        create: {
          vendorId: id,
          companyFoundedYear,
          directorName,
          nameOfBusiness,
          businessType,
          otherGroupCompanies,
          msmeType,
          msmeNumber: businessMsmeNumber,
        },
      });
    }

    return NextResponse.json(updatedVendor);
  } catch (error) {
    console.error("Vendor Update Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
});

export const GET = withRateLimit(async (req) => {
  try {
    const { searchParams } = new URL(req.url);
    const queryParams = Object.fromEntries(searchParams.entries());
    const validation = vendorQuerySchema.safeParse(queryParams);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid query parameters", details: validation.error.errors },
        { status: 400 }
      );
    }

    const { id } = validation.data;

    const vendor = await prisma.vendor.findUnique({
      where: { id },
      include: {
        bankDetails: {
          select: {
            msmeNumber: true,
            bankName: true,
            accountNumber: true,
            ifscCode: true,
            bankHolderName: true,
            msmeFileUrl: true,
            canceledChequeFileUrl: true,
            bankState: true,
            bankAddress: true,
            bankBranch: true,
            micrCode: true,
          },
        },
        companyDetails: {
          select: {
            streetAddress: true,
            address1: true,
            address2: true,
            address3: true,
            country: true,
            stateAndCity: true,
            zipCode: true,
            phoneNumber: true,
            website: true,
            paymentMethods: true,
            cinNumber: true,
            email: true,
          },
        },
        businessDetails: {
          select: {
            companyFoundedYear: true,
            directorName: true,
            nameOfBusiness: true,
            businessType: true,
            otherGroupCompanies: true,
            msmeType: true,
            msmeNumber: true,
          },
        },
      },
    });

    if (!vendor) {
      return NextResponse.json({ error: "Vendor not found" }, { status: 404 });
    }

    // Flatten all details into the response
    const response = {
      id: vendor.id,
      name: vendor.name,
      email: vendor.email,
      mobileNumber: vendor.mobileNumber,
      orgName: vendor.orgName,
      designation: vendor.designation,
      gstNumber: vendor.gstNumber,
      panNumber: vendor.panNumber,
      gstFileUrl: vendor.gstFileUrl,
      panFileUrl: vendor.panFileUrl,
      status: vendor.status,
      blocklisted: vendor.blocklisted,
      createdAt: vendor.createdAt,
      currentLevel: vendor.currentLevel,
      // BankDetails fields
      msmeNumber: vendor.bankDetails?.msmeNumber || null,
      bankName: vendor.bankDetails?.bankName || null,
      accountNumber: vendor.bankDetails?.accountNumber || null,
      ifscCode: vendor.bankDetails?.ifscCode || null,
      bankHolderName: vendor.bankDetails?.bankHolderName || null,
      msmeFileUrl: vendor.bankDetails?.msmeFileUrl || null,
      canceledChequeFileUrl: vendor.bankDetails?.canceledChequeFileUrl || null,
      bankState: vendor.bankDetails?.bankState || null,
      bankAddress: vendor.bankDetails?.bankAddress || null,
      bankBranch: vendor.bankDetails?.bankBranch || null,
      micrCode: vendor.bankDetails?.micrCode || null,
      // CompanyDetails fields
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
      companyEmail: vendor.companyDetails?.email || null,
      // BusinessDetails fields
      companyFoundedYear: vendor.businessDetails?.companyFoundedYear || null,
      directorName: vendor.businessDetails?.directorName || null,
      nameOfBusiness: vendor.businessDetails?.nameOfBusiness || null,
      businessType: vendor.businessDetails?.businessType || null,
      otherGroupCompanies: vendor.businessDetails?.otherGroupCompanies || null,
      msmeType: vendor.businessDetails?.msmeType || null,
      businessMsmeNumber: vendor.businessDetails?.msmeNumber || null,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    console.error("❌ Vendor Fetch Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
});
