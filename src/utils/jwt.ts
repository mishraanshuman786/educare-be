import jwt, {
  type JwtPayload,
  type SignOptions,
} from "jsonwebtoken";

import { env } from "../config/env";

export interface AccessTokenPayload {
  sub: string;
  role: string;
}

export interface RefreshTokenPayload {
  sub: string;
  sid: string;
}

export const generateAccessToken = (
  payload: AccessTokenPayload,
): string => {
  return jwt.sign(payload, env.ACCESS_TOKEN_SECRET, {
    expiresIn: env.ACCESS_TOKEN_EXPIRES_IN as SignOptions["expiresIn"],
  });
};

export const generateRefreshToken = (
  payload: RefreshTokenPayload,
): string => {
  return jwt.sign(payload, env.REFRESH_TOKEN_SECRET, {
    expiresIn: env.REFRESH_TOKEN_EXPIRES_IN as SignOptions["expiresIn"],
  });
};

export const verifyAccessToken = (
  token: string,
): JwtPayload & AccessTokenPayload => {
  return jwt.verify(
    token,
    env.ACCESS_TOKEN_SECRET,
  ) as JwtPayload & AccessTokenPayload;
};

export const verifyRefreshToken = (
  token: string,
): JwtPayload & RefreshTokenPayload => {
  return jwt.verify(
    token,
    env.REFRESH_TOKEN_SECRET,
  ) as JwtPayload & RefreshTokenPayload;
};