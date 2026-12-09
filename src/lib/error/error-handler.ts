import {NextFunction, Request, Response} from "express";
import {AppError} from "./error";

export interface HandledError {
    statusCode: number;
    message: string;
}

export function mapKnownError(err: any): HandledError | null {
    if (err instanceof AppError && err.isOperational) {
        return {statusCode: err.statusCode, message: err.message};
    }
    if (err?.name === 'TokenExpiredError') {
        return {statusCode: 401, message: 'token expired'};
    }
    if (err?.name === 'JsonWebTokenError' || err?.name === 'NotBeforeError') {
        return {statusCode: 401, message: 'invalid token'};
    }
    if (err?.name === 'CastError') {
        return {statusCode: 400, message: `invalid ${err.path ?? 'value'}`};
    }
    if (err?.name === 'ValidationError' && err.errors) {
        const message = Object.values(err.errors).map((e: any) => e.message).join(', ');
        return {statusCode: 400, message};
    }
    if (err?.code === 11000) {
        const field = Object.keys(err.keyPattern ?? {})[0] ?? 'value';
        return {statusCode: 409, message: `${field} already exists`};
    }
    if (err?.name === 'MulterError') {
        const message = err.code === 'LIMIT_FILE_SIZE' ? 'file is too large' : err.message;
        return {statusCode: err.code === 'LIMIT_FILE_SIZE' ? 413 : 400, message};
    }
    if (err?.type === 'entity.parse.failed') {
        return {statusCode: 400, message: 'invalid json body'};
    }
    if (err?.type === 'entity.too.large') {
        return {statusCode: 413, message: 'request body is too large'};
    }
    return null;
}

export function notFoundHandler(req: Request, res: Response) {
    res.status(404).json({message: `Route ${req.method} ${req.originalUrl} not found`, success: false});
}

export function globalErrorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
    const handled = mapKnownError(err);
    if (handled) {
        return res.status(handled.statusCode).json({message: handled.message, success: false});
    }
    console.log(err);
    return res.status(500).json({message: 'Something went wrong', success: false});
}
