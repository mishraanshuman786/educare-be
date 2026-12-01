import { randomUUID } from "node:crypto";
import { env } from "../../../config/env";

import { usersRepository } from "../../../common/repositories/users.repository";
import { sessionsRepository } from "../../../common/repositories/sessions.repository";

import { ApiError } from "../../../utils/api-error";

import { comparePassword } from "../../../utils/password";

import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from "../../../utils/jwt";

import { hashToken } from "../../../utils/token-hash";
import { getExpiryDate } from "../../../utils/time";

import type { AdminLoginInput } from "./admin-auth.validation";

const createTokenPair = (userId: string, sessionId: string) => {
    const accessToken = generateAccessToken({
        sub: userId,
        role: "ADMIN"
    });

    const refreshToken = generateRefreshToken({
        sub: userId,
        sid: sessionId
    });

    return {
        accessToken,
        refreshToken
    };

};

const getSessionExpiry = () => {
    return getExpiryDate(env.REFRESH_TOKEN_EXPIRES_IN);
}

export const adminAuthService = {
    // Admin Login
    async login(data: AdminLoginInput, metadata: { userAgent?: string; ipAddress: string; }) {

        const user = await usersRepository.findByEmail(data.email);

        if (!user) {
            throw new ApiError(401, "Invalid email or password.");
        }

        const isPasswordValid = await comparePassword(data.password, user.passwordHash);

        if (!isPasswordValid) {
            throw new ApiError(401, "Invalid Email or Password.");
        }

        // Check role before creating a sessison
        if (user.role !== "ADMIN") {
            throw new ApiError(403, "You are not authorized to access the admin panel.");
        }

        if (!user.isActive || user.status !== "ACTIVE") {
            throw new ApiError(403, "Your admin account is inactive.");
        }

        const sessionId = randomUUID();

        const tokens = createTokenPair(user.id, sessionId);

        await sessionsRepository.create({
            id: sessionId,
            userId: user.id,
            refreshTokenHash: hashToken(tokens.refreshToken),
            userAgent: metadata.userAgent,
            ipAddress: metadata.ipAddress,
            expiresAt: getSessionExpiry()
        });

        return {
            user: {
                id: user.id,
                fullName: user.fullName,
                email: user.email,
                mobile: user.mobile,
                role: user.role,
                status: user.status
            },
            accessToken: tokens.accessToken,
            refreshToken: tokens.refreshToken
        };


    },


    // Refresh Admin Access token
    async refresh(refreshToken: string) {
        let decoded;

        try {
            decoded = verifyRefreshToken(refreshToken);

        } catch {
            throw new ApiError(401, "Invalid or expired access token.");
        }

        const session = await sessionsRepository.findById(decoded.sid);

        if (!session || session.revokedAt || session.expiresAt < new Date()) {
            throw new ApiError(401, "Session expired or revoked.");
        }

        if (session.userId !== decoded.sub) {
            throw new ApiError(401, "Invalid refresh token.");
        }

        // Detect refresh token reuse
        if (session.refreshTokenHash !== hashToken(refreshToken)) {
            await sessionsRepository.revoke(session.id);

            throw new ApiError(401, "Refresh token reuse detected.");
        }

        const user = await usersRepository.findById(session.userId);

        if (!user || user.role !== "ADMIN" || user.status !== "ACTIVE" || !user.isActive) {
            await sessionsRepository.revoke(session.id);

            throw new ApiError(401, "Admin account is unaivalable.");


        }

        const tokens = createTokenPair(user.id, session.id);

        await sessionsRepository.updateRefreshToken(
            session.id,
            hashToken(tokens.refreshToken),
            getSessionExpiry()
        );

        return {
            accessToken: tokens.accessToken,
            refreshToken: tokens.refreshToken
        };

    },

    // Admin logout
    async logout(refreshToken?: string) {
        if (!refreshToken) {
            return {
                message: "Logged out successfully."
            }
        }

        try {
            const decoded = verifyRefreshToken(refreshToken);

            const session = await sessionsRepository.findById(decoded.sid);

            if (session && session.userId === decoded.sub && session.refreshTokenHash === hashToken(refreshToken) && !session.revokedAt) {
                await sessionsRepository.revoke(session.id);
            }
        } catch {
            // Invalid or expired refresh token.
            // No valid session can be identified.
        }

        return {
            message: "Logged out successfully."
        }

    },



    // GET ADMIN PROFILE
    async getMe(userId: string) {
        const user = await usersRepository.findById(userId);

        if (
            !user ||
            user.role !== "ADMIN" ||
            user.status !== "ACTIVE" ||
            !user.isActive
        ) {
            throw new ApiError(404, "Admin not found");
        }

        return {
            id: user.id,
            fullName: user.fullName,
            email: user.email,
            mobile: user.mobile,
            role: user.role,
            status: user.status,
            createdAt: user.createdAt,
        }
    }
}