import { z } from "zod";

const mobileSchema = z
  .string()
  .trim()
  .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number");

const passwordSchema = z
  .string()
  .min(6, "Password must contain at least 6 characters")
  .max(72, "Password cannot exceed 72 characters");

const emailSchema = z
  .string()
  .trim()
  .email("Enter a valid email address")
  .transform((value) => value.toLowerCase());

const commonRegistrationSchema = z.object({
  fullName: z.string().trim().min(2).max(150),
  mobile: mobileSchema,
  email: emailSchema.optional(),
  password: passwordSchema,
  termsAccepted: z.literal(true, {
    error: "You must accept the terms and conditions",
  }),
});

export const studentRegistrationSchema = commonRegistrationSchema.extend({
  guardianName: z.string().trim().min(2).max(150),

 classMode: z.enum([
  "OFFLINE_HOME_TUITION",
  "ONLINE_ONE_ON_ONE",
  "BOTH_FLEXIBLE",
]),

  courseId: z.string().uuid().optional(),

  boardId: z.string().uuid().optional(),

  subjectIds: z.array(z.string().uuid()).max(3).default([]),

  specialRequirement: z.string().max(2000).optional(),

  city: z.string().max(100).optional(),

  locality: z.string().max(150).optional(),

  fullAddress: z.string().max(2000).optional(),
});

const professionalRegistrationSchema = commonRegistrationSchema.extend({
  gender: z.enum(["MALE", "FEMALE", "OTHER"]),

  city: z.string().max(100).optional(),

  locality: z.string().max(150).optional(),

  fullAddress: z.string().max(2000).optional(),

  qualificationId: z.string().uuid().optional(),

  specializationId: z.string().uuid().optional(),

  experienceLevelId: z.string().uuid().optional(),

  dateOfBirth: z.string().optional(),

  identityDocumentType: z.enum(["AADHAAR", "PASSPORT"]).optional(),
});

export const teacherRegistrationSchema =
  professionalRegistrationSchema;

export const jobSeekerRegistrationSchema =
  professionalRegistrationSchema;

export const loginSchema = z.object({
  identifier: z.string().trim().min(1, "Mobile or email is required"),
  password: z.string().min(1, "Password is required"),
});

export const sendOtpSchema = z.object({
  mobile: mobileSchema,
});

export const verifyOtpSchema = z.object({
  mobile: mobileSchema,
  otp: z.string().regex(/^\d{6}$/, "OTP must contain 6 digits"),
});

export type StudentRegistrationInput =
  z.infer<typeof studentRegistrationSchema>;

export type TeacherRegistrationInput =
  z.infer<typeof teacherRegistrationSchema>;

export type JobSeekerRegistrationInput =
  z.infer<typeof jobSeekerRegistrationSchema>;

export type LoginInput = z.infer<typeof loginSchema>;

export type SendOtpInput = z.infer<typeof sendOtpSchema>;

export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;