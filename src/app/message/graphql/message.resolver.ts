import {z} from "zod";
import container from "../../../lib/di/container";
import {TOKENS} from "../../../lib/di/tokens";
import {MessageService} from "../service/message.service";
import {parseInput, protectedResolver} from "../../../graphql/helpers";
import {historyArgsSchema} from "../validation/message.validation";

const messageService = () => container.resolve<MessageService>(TOKENS.MessageService);

export const messageHistoryResolver = protectedResolver(async (userId, args: { userId: string; page?: number; limit?: number }) => {
    const {userId: otherId, ...pagination} = parseInput(historyArgsSchema, args);
    return messageService().getHistory(userId, otherId, pagination);
});

export const conversationsResolver = protectedResolver(async (userId, args: { limit?: number }) => {
    const {limit} = parseInput(z.object({limit: z.coerce.number().int().min(1).max(50).default(20)}), args);
    return messageService().getConversations(userId, limit);
});
