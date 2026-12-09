import {inject, injectable} from "tsyringe";
import {Types} from "mongoose";
import {TOKENS} from "../../../lib/di/tokens";
import {MessageRepository} from "../repository/message.repository";
import {UserRepository} from "../../user/repository/user.repository";
import {SendMessageDto} from "../validation/message.validation";
import {MessageDocument} from "../model/message.model";
import {cannotMessageSelf} from "../errors";
import {userNotExist} from "../../user/errors";

@injectable()
export class MessageService {
    constructor(
        @inject(TOKENS.MessageRepository) private readonly messageRepository: MessageRepository,
        @inject(TOKENS.UserRepository) private readonly userRepository: UserRepository
    ) {
    }

    sendMessage = async (senderId: string, dto: SendMessageDto): Promise<MessageDocument> => {
        if (senderId === dto.receiverId) throw cannotMessageSelf;
        const receiver = await this.userRepository.findActiveById(dto.receiverId);
        if (!receiver) throw userNotExist;
        return this.messageRepository.create({
            senderId: new Types.ObjectId(senderId),
            receiverId: new Types.ObjectId(dto.receiverId),
            content: dto.content,
        });
    }

    getHistory = async (userId: string, otherId: string, {page, limit}: { page: number; limit: number }) => {
        const other = await this.userRepository.findActiveById(otherId);
        if (!other) throw userNotExist;
        const {messages, total} = await this.messageRepository.findConversation(userId, otherId, page, limit);
        return {messages, page, limit, total, totalPages: Math.ceil(total / limit)};
    }

    getConversations = async (userId: string, limit: number) => {
        const items = await this.messageRepository.findLastMessages(userId, limit);
        const users = await this.userRepository.findPublicByIds(items.map(item => item.otherId));
        const usersById = new Map(users.map(user => [user._id.toString(), user]));
        return items
            .filter(item => usersById.has(item.otherId))
            .map(item => ({user: usersById.get(item.otherId), lastMessage: item.message}));
    }
}
