import {z} from "zod";
import {objectIdSchema, paginationQuerySchema} from "../../../lib/validation/common";

export const notificationsQuerySchema = paginationQuerySchema.extend({
    unseen: z.enum(['true', 'false']).optional().transform(value => value === 'true'),
});

export const notificationIdParamSchema = z.object({id: objectIdSchema});
