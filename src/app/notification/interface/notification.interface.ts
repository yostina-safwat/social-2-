import {Types} from "mongoose";

export enum NotificationType {
    FOLLOW = 'follow',
    FOLLOW_REQUEST = 'follow_request',
    FOLLOW_ACCEPTED = 'follow_accepted',
    COMMENT = 'comment',
    REPLY = 'reply',
}

export interface INotification {
    _id: Types.ObjectId;
    recipientId: Types.ObjectId;
    senderId: Types.ObjectId;
    type: NotificationType;
    targetId: Types.ObjectId;
    isSeen: boolean;
    postId?: Types.ObjectId;
    createdAt?: Date;
    updatedAt?: Date;
}
