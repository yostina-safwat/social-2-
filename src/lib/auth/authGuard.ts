import {AppError} from "../error/error";
import {NextFunction, Request, Response} from "express";
import {readBearerToken, verifyAccessToken} from "./token";
import "../interface/request.interface";

export function authGuard(req: Request, res: Response, next: NextFunction): void {
    try {
        const token = req.cookies?.access_token ?? readBearerToken(req.headers.authorization);
        if (!token) throw new AppError('no token provided', 401);
        req.user = verifyAccessToken(token);
        next();
    } catch (error) {
        next(error);
    }
}
