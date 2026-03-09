import { z } from "zod";

export const emailSchema = z.string().email().max(255);
export const nameSchema = z.string().max(100).optional();
export const phoneSchema = z.string().regex(/^\+?\d{10,15}$/).optional();
export const uuidSchema = z.string().uuid();
export const paginationSchema = z.object({
  page: z.string().regex(/^\d+$/).transform(Number).default("1"),
  limit: z.string().regex(/^\d+$/).transform(Number).default("10").refine((v) => v <= 100, {
    message: "Limit must be 100 or less",
  }),
});

export const vendorQuerySchema = paginationSchema.extend({
  id: uuidSchema.optional(),
  status: z.enum(["PENDING", "APPROVED", "REJECTED", ""]).optional(),
  name: z.string().max(100).optional(),
  blocklisted: z.enum(["true", "false", ""]).optional(),
});

export const adminSchema = z.object({
  id: uuidSchema.optional(),
  name: nameSchema,
  email: emailSchema,
  phoneNumber: phoneSchema,
  designation: z.string().max(100).optional(),
});

export const vendorSchema = z.object({
  id: z.string().uuid("Invalid ID"),
  // Vendor fields
  name: z.string().optional(),
  email: z.string().email("Invalid email").optional(),
  mobileNumber: z.string().optional(),
  orgName: z.string().optional(),
  designation: z.string().optional(),
  gstNumber: z.string().optional(),
  panNumber: z.string().optional(),
  gstFileUrl: z.string().optional(),
  panFileUrl: z.string().optional(),
  status: z.enum(["PENDING", "APPROVED", "REJECTED"]).optional(),
  blocklisted: z.boolean().optional(),
  currentLevel: z.number().optional(),
  // BankDetails fields
  msmeNumber: z.string().optional(),
  bankName: z.string().optional(),
  accountNumber: z.string().optional(),
  ifscCode: z.string().optional(),
  bankHolderName: z.string().optional(),
  msmeFileUrl: z.string().optional(),
  canceledChequeFileUrl: z.string().optional(),
  bankState: z.string().optional(),
  bankAddress: z.string().optional(),
  bankBranch: z.string().optional(),
  micrCode: z.string().optional(),
  // CompanyDetails fields
  streetAddress: z.string().optional(),
  address1: z.string().optional(),
  address2: z.string().optional(),
  address3: z.string().optional(),
  country: z.string().optional(),
  stateAndCity: z.string().optional(),
  zipCode: z.string().optional(),
  phoneNumber: z.string().optional(),
  website: z.string().optional(),
  paymentMethods: z.string().optional(),
  cinNumber: z.string().optional(),
  companyEmail: z.string().email("Invalid company email").optional(),
  // BusinessDetails fields
  companyFoundedYear: z.string().optional(),
  directorName: z.string().optional(),
  nameOfBusiness: z.string().optional(),
  businessType: z.string().optional(),
  otherGroupCompanies: z.string().optional(),
  msmeType: z.string().optional(),
  businessMsmeNumber: z.string().optional(),
});
export const approverSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  phoneNumber: phoneSchema,
  level: z.number().int().positive(),
});

export const approvalQuerySchema = z.object({
  take: z.string().regex(/^\d+$/).transform(Number).default("5").refine((v) => v <= 100),
});

export const approveSchema = z.object({
  vendorId: uuidSchema,
  approverId: uuidSchema,
  level: z.string().regex(/^\d+$/).transform(Number),
  action: z.enum(["approve", "reject"]),
});

export const otpSchema = z.object({
  email: emailSchema,
  otp: z.string().regex(/^\d{6}$/),
});

export const passwordSchema = z.object({
  email: emailSchema,
  newPassword: z.string().min(6)
});

export const registerSchema = z.object({
  email: emailSchema,
  gstNumber: z.string().length(15),
  gstFile: z.any().optional(),
  panNumber: z.string().length(10),
  panFile: z.any().optional(),
  gstAddress: z.string().max(255).optional(),
  name: nameSchema,
  designation: z.string().max(100).optional(),
  orgName: z.string().max(100).optional(),
  mobileNumber: phoneSchema,
  msmeNumber: z.string().max(20).optional(),
  msmeFile: z.any().optional(),
  accountNumber: z.string().max(20).optional(),
  ifscCode: z.string().length(11).optional(),
  bankName: z.string().max(100).optional(),
  bankHolderName: z.string().max(100).optional(),
  bankState: z.string().max(100).optional(),
  bankAddress: z.string().max(255).optional(),
  bankBranch: z.string().max(100).optional(),
  micrCode: z.string().max(9).optional(),
  canceledChequeFile: z.any().optional(),
});

export const verifySchema = z.object({
  number: z.string().min(1),
  email: emailSchema,
});