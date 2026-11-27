
import { randomInt, randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { getExpiryDate } from "../../utils/time";
import { db } from "../../config/db";
import { env } from "../../config/env";

import {
  users,
  studentProfiles,
  teacherProfiles,
  jobSeekerProfiles,
  studentSubjects,
  courseSubjects,
} from "../../db/schema";

import type {
  TeacherProfileInsert,
  JobSeekerProfileInsert,
} from "../../db/schema";

import { usersRepository } from "../../common/repositories/users.repository";
import { sessionsRepository } from "../../common/repositories/sessions.repository";
import { otpRepository } from "../../common/repositories/otp.repository";

import { ApiError } from "../../utils/api-error";

import {
  hashPassword,
  comparePassword,
  hashValue,
  compareHash,
} from "../../utils/password";

import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "../../utils/jwt";

import { hashToken } from "../../utils/token-hash";

import type {
  StudentRegistrationInput,
  TeacherRegistrationInput,
  JobSeekerRegistrationInput,
  LoginInput,
  VerifyOtpInput,
} from "./auth.validation";


const createTokenPair = (
  userId: string,
  role: string,
  sessionId: string,
) => {
  const accessToken = generateAccessToken({
    sub: userId,
    role,
  });

  const refreshToken = generateRefreshToken({
    sub: userId,
    sid: sessionId,
  });

  return {
    accessToken,
    refreshToken,
  };
};

const getSessionExpiry = () => {
  return getExpiryDate(env.REFRESH_TOKEN_EXPIRES_IN);
};

export const authService = {
  // --------------------------------------------------
  // STUDENT REGISTRATION
  // --------------------------------------------------

  async registerStudent(data: StudentRegistrationInput) {
    const existingUser = await usersRepository.findByMobile(data.mobile);

    if (existingUser) {
      throw new ApiError(409, "Mobile number is already registered");
    }

    if (data.email) {
      const existingEmail = await usersRepository.findByEmail(data.email);

      if (existingEmail) {
        throw new ApiError(409, "Email is already registered");
      }
    }

    if (data.subjectIds.length > 3) {
      throw new ApiError(400, "You can select a maximum of 3 subjects");
    }

    const passwordHash = await hashPassword(data.password);

    const user = await db.transaction(async (tx) => {
      const [createdUser] = await tx
        .insert(users)
        .values({
          fullName: data.fullName,
          mobile: data.mobile,
          email: data.email ?? null,
          passwordHash,
          role: "STUDENT",
          status: "DRAFT",
          termsAcceptedAt: new Date(),
        })
        .returning();

      if (!createdUser) {
        throw new ApiError(500, "Unable to create student account");
      }

      const [profile] = await tx
        .insert(studentProfiles)
        .values({
          userId: createdUser.id,
          guardianName: data.guardianName,
          classMode: data.classMode,
          courseId: data.courseId ?? null,
          boardId: data.boardId ?? null,
          specialRequirement: data.specialRequirement ?? null,
          city: data.city ?? null,
          locality: data.locality ?? null,
          fullAddress: data.fullAddress ?? null,
        })
        .returning();

      if (!profile) {
        throw new ApiError(500, "Unable to create student profile");
      }

      if (data.subjectIds.length > 0) {
        if (!data.courseId) {
          throw new ApiError(
            400,
            "Select a course before selecting subjects",
          );
        }

        const allowedSubjects = await tx
          .select({
            subjectId: courseSubjects.subjectId,
          })
          .from(courseSubjects)
          .where(eq(courseSubjects.courseId, data.courseId));

        const allowedSubjectIds = new Set(
          allowedSubjects.map((item) => item.subjectId),
        );

        const invalidSubjects = data.subjectIds.filter(
          (id) => !allowedSubjectIds.has(id),
        );

        if (invalidSubjects.length > 0) {
          throw new ApiError(
            400,
            "One or more selected subjects are not available for this course",
          );
        }

        await tx.insert(studentSubjects).values(
          data.subjectIds.map((subjectId) => ({
            studentProfileId: profile.id,
            subjectId,
          })),
        );
      }

      return createdUser;
    });

    return {
      userId: user.id,
      mobile: user.mobile,
      role: user.role,
      message: "Student account created. Please verify your mobile number.",
    };
  },

  // --------------------------------------------------
  // TEACHER REGISTRATION
  // --------------------------------------------------

  async registerTeacher(data: TeacherRegistrationInput) {
    return this.registerProfessional("TEACHER", data);
  },

  // --------------------------------------------------
  // JOB SEEKER REGISTRATION
  // --------------------------------------------------

  async registerJobSeeker(data: JobSeekerRegistrationInput) {
    return this.registerProfessional("JOB_SEEKER", data);
  },

  // --------------------------------------------------
  // PROFESSIONAL REGISTRATION
  // --------------------------------------------------

  async registerProfessional(
    role: "TEACHER" | "JOB_SEEKER",
    data: TeacherRegistrationInput | JobSeekerRegistrationInput,
  ) {
    const existingUser = await usersRepository.findByMobile(data.mobile);

    if (existingUser) {
      throw new ApiError(409, "Mobile number is already registered");
    }

    if (data.email) {
      const existingEmail = await usersRepository.findByEmail(data.email);

      if (existingEmail) {
        throw new ApiError(409, "Email is already registered");
      }
    }

    const passwordHash = await hashPassword(data.password);

    const user = await db.transaction(async (tx) => {
      const [createdUser] = await tx
        .insert(users)
        .values({
          fullName: data.fullName,
          mobile: data.mobile,
          email: data.email ?? null,
          passwordHash,
          role,
          status: "DRAFT",
          termsAcceptedAt: new Date(),
        })
        .returning();

      if (!createdUser) {
        throw new ApiError(500, "Unable to create user account");
      }

      const commonProfileData = {
  userId: createdUser.id,
  gender: data.gender,
  city: data.city ?? null,
  locality: data.locality ?? null,
  fullAddress: data.fullAddress ?? null,
  qualificationId: data.qualificationId ?? null,
  specializationId: data.specializationId ?? null,
  experienceLevelId: data.experienceLevelId ?? null,
  dateOfBirth: data.dateOfBirth ?? null,
  identityDocumentType: data.identityDocumentType ?? null,
};

      if (role === "TEACHER") {
        const teacherProfileData: TeacherProfileInsert = {
          ...commonProfileData,
        };

        const [profile] = await tx
          .insert(teacherProfiles)
          .values(teacherProfileData)
          .returning();

        if (!profile) {
          throw new ApiError(500, "Unable to create teacher profile");
        }
      } else {
        const jobSeekerProfileData: JobSeekerProfileInsert = {
          ...commonProfileData,
        };

        const [profile] = await tx
          .insert(jobSeekerProfiles)
          .values(jobSeekerProfileData)
          .returning();

        if (!profile) {
          throw new ApiError(500, "Unable to create job seeker profile");
        }
      }

      return createdUser;
    });

    return {
      userId: user.id,
      mobile: user.mobile,
      role: user.role,
      message: `${
        role === "TEACHER" ? "Teacher" : "Job seeker"
      } account created. Please verify your mobile number.`,
    };
  },

  // --------------------------------------------------
  // SEND REGISTRATION OTP
  // --------------------------------------------------

  async sendRegistrationOtp(mobile: string) {
    const user = await usersRepository.findByMobile(mobile);

    if (!user) {
      throw new ApiError(404, "No account found with this mobile number");
    }

    if (user.mobileVerifiedAt) {
      throw new ApiError(400, "Mobile number is already verified");
    }

    // Do not save an OTP if SMS delivery is unavailable.
    if (env.NODE_ENV !== "development") {
      throw new ApiError(
        503,
        "SMS delivery provider has not been configured",
      );
    }

    const otp = randomInt(100000, 1000000).toString();

    const otpHash = await hashValue(otp);

    const expiresAt = new Date(
      Date.now() + env.OTP_EXPIRES_MINUTES * 60 * 1000,
    );

    await otpRepository.create({
      mobile,
      purpose: "REGISTRATION",
      otpHash,
      expiresAt,
    });

    // Temporary development-only OTP output.
    // Replace with your SMS provider before production.
    console.log(`[Educare OTP] ${mobile}: ${otp}`);

    return {
      mobile,
      expiresInMinutes: env.OTP_EXPIRES_MINUTES,
      message: "OTP generated successfully",
    };
  },

  // --------------------------------------------------
  // VERIFY REGISTRATION OTP
  // --------------------------------------------------

  async verifyRegistrationOtp(data: VerifyOtpInput) {
    const user = await usersRepository.findByMobile(data.mobile);

    if (!user) {
      throw new ApiError(404, "User not found");
    }

    if (user.mobileVerifiedAt) {
      throw new ApiError(400, "Mobile number is already verified");
    }

    const otpRecord = await otpRepository.findLatest(
      data.mobile,
      "REGISTRATION",
    );

    if (!otpRecord) {
      throw new ApiError(400, "OTP not found. Please request a new OTP");
    }

    if (otpRecord.verifiedAt) {
      throw new ApiError(400, "OTP has already been used");
    }

    if (otpRecord.expiresAt < new Date()) {
      throw new ApiError(400, "OTP has expired");
    }

    if (otpRecord.attempts >= env.OTP_MAX_ATTEMPTS) {
      throw new ApiError(429, "Maximum OTP attempts exceeded");
    }

    const isValid = await compareHash(data.otp, otpRecord.otpHash);

    if (!isValid) {
      await otpRepository.incrementAttempts(
        otpRecord.id,
        otpRecord.attempts + 1,
      );

      throw new ApiError(400, "Invalid OTP");
    }

    await otpRepository.markVerified(otpRecord.id);
    await usersRepository.updateMobileVerified(user.id);

    return {
      mobile: user.mobile,
      verified: true,
      message: "Mobile number verified successfully",
    };
  },

  // --------------------------------------------------
  // LOGIN
  // --------------------------------------------------

  async login(
    data: LoginInput,
    metadata: {
      userAgent?: string;
      ipAddress?: string;
    },
  ) {
    const identifier = data.identifier.trim().toLowerCase();

    const user = await usersRepository.findByIdentifier(identifier);

    if (!user) {
      throw new ApiError(401, "Invalid mobile/email or password");
    }

    const isPasswordValid = await comparePassword(
      data.password,
      user.passwordHash,
    );

    if (!isPasswordValid) {
      throw new ApiError(401, "Invalid mobile/email or password");
    }

    if (!user.isActive) {
      throw new ApiError(403, "Your account is inactive");
    }

    if (!user.mobileVerifiedAt) {
      throw new ApiError(403, "Please verify your mobile number first");
    }

    if (!user.registrationCompletedAt) {
      throw new ApiError(403, "Please complete your registration first");
    }

    const sessionId = randomUUID();

    const tokens = createTokenPair(
      user.id,
      user.role,
      sessionId,
    );

    await sessionsRepository.create({
      id: sessionId,
      userId: user.id,
      refreshTokenHash: hashToken(tokens.refreshToken),
      userAgent: metadata.userAgent,
      ipAddress: metadata.ipAddress,
      expiresAt: getSessionExpiry(),
    });

    return {
      user: {
        id: user.id,
        fullName: user.fullName,
        mobile: user.mobile,
        email: user.email,
        role: user.role,
        status: user.status,
      },
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  },

  // --------------------------------------------------
  // REFRESH ACCESS TOKEN
  // --------------------------------------------------

  async refresh(refreshToken: string) {
    let decoded;

    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch {
      throw new ApiError(401, "Invalid or expired refresh token");
    }

    const session = await sessionsRepository.findById(decoded.sid);

    if (
      !session ||
      session.revokedAt ||
      session.expiresAt < new Date()
    ) {
      throw new ApiError(401, "Session expired or revoked");
    }

    if (session.userId !== decoded.sub) {
      throw new ApiError(401, "Invalid refresh token");
    }

    if (session.refreshTokenHash !== hashToken(refreshToken)) {
      await sessionsRepository.revoke(session.id);

      throw new ApiError(401, "Refresh token reuse detected");
    }

    const user = await usersRepository.findById(session.userId);

    if (!user || !user.isActive) {
      await sessionsRepository.revoke(session.id);

      throw new ApiError(401, "Account is unavailable");
    }

    const tokens = createTokenPair(
      user.id,
      user.role,
      session.id,
    );

    await sessionsRepository.updateRefreshToken(
      session.id,
      hashToken(tokens.refreshToken),
      getSessionExpiry(),
    );

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  },

  // --------------------------------------------------
  // LOGOUT
  // --------------------------------------------------

  async logout(refreshToken?: string) {
    if (!refreshToken) {
      return {
        message: "Logged out successfully",
      };
    }

    try {
      const decoded = verifyRefreshToken(refreshToken);

      const session = await sessionsRepository.findById(decoded.sid);

      if (
        session &&
        session.userId === decoded.sub &&
        session.refreshTokenHash === hashToken(refreshToken) &&
        !session.revokedAt
      ) {
        await sessionsRepository.revoke(session.id);
      }
    } catch {
      // An invalid or expired refresh token cannot identify
      // a valid session to revoke.
    }

    return {
      message: "Logged out successfully",
    };
  },

  // --------------------------------------------------
  // CURRENT USER
  // --------------------------------------------------

  async getMe(userId: string) {
    const user = await usersRepository.findById(userId);

    if (!user || !user.isActive) {
      throw new ApiError(404, "User not found");
    }

    return {
      id: user.id,
      fullName: user.fullName,
      mobile: user.mobile,
      email: user.email,
      role: user.role,
      status: user.status,
      mobileVerifiedAt: user.mobileVerifiedAt,
      emailVerifiedAt: user.emailVerifiedAt,
      registrationCompletedAt: user.registrationCompletedAt,
    };
  },
};
