import multer, {FileFilterCallback, memoryStorage, Multer} from "multer";
import {Request, RequestHandler} from "express";
import {AppError} from "../error/error";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

function imagesOnly(_req: Request, file: Express.Multer.File, callback: FileFilterCallback): void {
    if (!file.mimetype.startsWith('image/')) {
        return callback(new AppError('only image files are allowed', 400));
    }
    callback(null, true);
}

export function multerUpload(): Multer {
    return multer({
        storage: memoryStorage(),
        limits: {fileSize: MAX_FILE_SIZE},
        fileFilter: imagesOnly,
    });
}

export function multerUploadSingle(fieldName: string): RequestHandler {
    return multerUpload().single(fieldName);
}

export function multerUploadArray(fieldName: string, maxCount: number): RequestHandler {
    return multerUpload().array(fieldName, maxCount);
}
