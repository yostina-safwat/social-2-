import {injectable} from "tsyringe";
import {Types} from "mongoose";
import {AbstractRepository} from "../../../lib/db/abstract.repository";
import {IMessage} from "../interface/message.interface";
import {Message, MessageDocument} from "../model/message.model";

@injectable()
export class MessageRepository extends AbstractRepository<IMessage> {
    constructor() {
        super(Message);
    }

    async findConversation(userId: string, otherId: string, page: number, limit: number): Promise<{ messages: MessageDocument[]; total: number }> {
        const filter = {
            $or: [
                {senderId: userId, receiverId: otherId},
                {senderId: otherId, receiverId: userId},
            ],
        };
        const [messages, total] = await Promise.all([
            this.getMany(filter, {sort: {createdAt: -1}, skip: (page - 1) * limit, limit}),
            this.count(filter),
        ]);
        return {messages, total};
    }

    async findLastMessages(userId: string, limit: number): Promise<{ otherId: string; message: MessageDocument }[]> {
        const id = new Types.ObjectId(userId);
        const rows = await Message.aggregate([
            {$match: {$or: [{senderId: id}, {receiverId: id}]}},
            {$sort: {createdAt: -1}},
            {
                $group: {
                    _id: {$cond: [{$eq: ['$senderId', id]}, '$receiverId', '$senderId']},
                    messageId: {$first: '$_id'},
                    createdAt: {$first: '$createdAt'},
                },
            },
            {$sort: {createdAt: -1}},
            {$limit: limit},
        ]);
        const messages = await Message.find({_id: {$in: rows.map(row => row.messageId)}});
        const byId = new Map(messages.map(message => [message._id.toString(), message]));
        return rows
            .map(row => ({otherId: row._id.toString(), message: byId.get(row.messageId.toString())!}))
            .filter(item => item.message);
    }
}
