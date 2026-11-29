import {HydratedDocument, model, Schema} from 'mongoose';
import {FollowStatus, IFollow} from "../interface/follow.interface";

export type FollowDocument = HydratedDocument<IFollow>;

const schema = new Schema<IFollow>({
    followerId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    followingId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    status: {
        type: String,
        enum: Object.values(FollowStatus),
        default: FollowStatus.ACCEPTED
    }
}, {timestamps: true});

schema.index({followerId: 1, followingId: 1}, {unique: true});
schema.index({followingId: 1, status: 1, createdAt: -1});
schema.index({followerId: 1, status: 1, createdAt: -1});

export const Follow = model<IFollow>('Follow', schema);
