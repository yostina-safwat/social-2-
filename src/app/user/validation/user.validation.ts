import {z} from "zod";
import {Gender} from "../../auth/enum";
import {objectIdSchema, paginationQuerySchema} from "../../../lib/validation/common";

export const presignedUrlSchema = z.object({
    fileName: z.string().trim().min(1).max(200).regex(/^[^\\/]+$/, 'file name must not contain slashes'),
    contentType: z.string().regex(/^image\/[a-z0-9.+-]+$/i, 'content type must be an image'),
});

export const updateProfileSchema = z.object({
    userName: z.string().trim().min(2).max(20).optional(),
    phoneNumber: z.string().trim().regex(/^[0-9+\-\s]{7,20}$/, 'invalid phone number').optional(),
    gender: z.enum(Gender).optional(),
    bio: z.string().trim().max(200).optional(),
}).strict().refine(data => Object.keys(data).length > 0, {message: 'send at least one field to update'});

export const updateSettingsSchema = z.object({
    isPrivate: z.boolean(),
}).strict();

export const changePasswordSchema = z.object({
    currentPassword: z.string().min(1),
    newPassword: z.string().min(6).max(100),
}).strict();

export const searchQuerySchema = paginationQuerySchema.extend({
    q: z.string().trim().min(1).max(50),
});

export const suggestionsQuerySchema = z.object({
    limit: z.coerce.number().int().min(1).max(20).default(10),
});

export const userIdParamSchema = z.object({id: objectIdSchema});

export {paginationQuerySchema};
