import {Types} from "mongoose";

export interface IMessage {
    _id: Types.ObjectId;
    senderId: Types.ObjectId;
    receiverId: Types.ObjectId;
    content: string;
    createdAt?: Date;
    updatedAt?: Date;
}
