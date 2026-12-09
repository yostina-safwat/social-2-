import {HydratedDocument, model, Schema} from 'mongoose';
import {INotification, NotificationType} from "../interface/notification.interface";

export type NotificationDocument = HydratedDocument<INotification>;

const schema = new Schema<INotification>({
    recipientId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    senderId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    type: {
        type: String,
        enum: Object.values(NotificationType),
        required: true
    },
    targetId: {
        type: Schema.Types.ObjectId,
        required: true
    },
    postId: {
        type: Schema.Types.ObjectId,
        ref: 'Post'
    },
    isSeen: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: {createdAt: true, updatedAt: false},
    toJSON: {
        transform: (_doc, ret) => {
            delete (ret as { __v?: number }).__v;
            return ret;
        }
    }
});

schema.index({recipientId: 1, createdAt: -1});
schema.index({recipientId: 1, isSeen: 1});

export const Notification = model<INotification>('Notification', schema);
