import {z} from "zod";
import {objectIdSchema, paginationQuerySchema} from "../../../lib/validation/common";

export const followIdParamSchema = z.object({id: objectIdSchema});

export const followerIdParamSchema = z.object({followerId: objectIdSchema});

export {paginationQuerySchema};
