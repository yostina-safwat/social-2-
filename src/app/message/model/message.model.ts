import {HydratedDocument, model, Schema} from 'mongoose';
import {IMessage} from "../interface/message.interface";

export type MessageDocument = HydratedDocument<IMessage>;

const schema = new Schema<IMessage>({
    senderId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    receiverId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    content: {
        type: String,
        required: true,
        trim: true,
        minlength: 1,
        maxlength: 2000
    }
}, {timestamps: true});

schema.index({senderId: 1, receiverId: 1, createdAt: -1});
schema.index({receiverId: 1, senderId: 1, createdAt: -1});

export const Message = model<IMessage>('Message', schema);
