import jwt from "jsonwebtoken";
import {env} from "../config/env";
import {AppError} from "../error/error";
import {TUserPayload} from "../interface/userPayload.interface";

export function verifyAccessToken(token: string): TUserPayload & { sub: string } {
    const payload = jwt.verify(token, env.jwt.accessSecret) as TUserPayload;
    if (!payload.sub) throw new AppError('invalid token', 401);
    return payload as TUserPayload & { sub: string };
}

export function readBearerToken(header?: string | string[]): string | undefined {
    const value = Array.isArray(header) ? header[0] : header;
    if (!value) return undefined;
    const [scheme, token] = value.split(' ');
    return scheme?.toLowerCase() === 'bearer' && token ? token : undefined;
}
