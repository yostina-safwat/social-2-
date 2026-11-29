import {Types} from "mongoose";

export enum FollowStatus {
    PENDING = 'pending',
    ACCEPTED = 'accepted',
}

export interface IFollow {
    _id: Types.ObjectId;
    followerId: Types.ObjectId;
    followingId: Types.ObjectId;
    status: FollowStatus;
    createdAt?: Date;
    updatedAt?: Date;
}
