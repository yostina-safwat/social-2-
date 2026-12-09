import {z} from "zod";
import {objectIdSchema, paginationQuerySchema} from "../../../lib/validation/common";

export const sendMessageSchema = z.object({
    receiverId: objectIdSchema,
    content: z.string().trim().min(1).max(2000),
});

export const typingSchema = z.object({
    receiverId: objectIdSchema,
    isTyping: z.boolean().optional(),
});

export const historyArgsSchema = paginationQuerySchema.extend({
    userId: objectIdSchema,
});

export type SendMessageDto = z.infer<typeof sendMessageSchema>;
