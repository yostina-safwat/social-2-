import {injectable} from "tsyringe";
import {Types} from "mongoose";
import {AbstractRepository} from "../../../lib/db/abstract.repository";
import {IUser} from "../interface/user.interface";
import {User, UserDocument} from "../model/user.model";

export const PUBLIC_USER_FIELDS = 'userName bio profilePicturePath isPrivate';

const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

@injectable()
export class UserRepository extends AbstractRepository<IUser> {
    constructor() {
        super(User);
    }

    async findByEmail(email: string): Promise<UserDocument | null> {
        return User.findOne({email: email});
    }

    async findWithTokens(id: string): Promise<UserDocument | null> {
        return User.findOne({_id: id, isDeleted: false}).select('+fcmTokens');
    }

    async findActiveById(id: string): Promise<UserDocument | null> {
        return User.findOne({_id: id, isDeleted: false});
    }

    async searchByName(query: string, excludedId: string, page: number, limit: number): Promise<{ users: UserDocument[]; total: number }> {
        const filter = {
            userName: {$regex: escapeRegex(query), $options: 'i'},
            isDeleted: false,
            isVerified: true,
            _id: {$ne: new Types.ObjectId(excludedId)},
        };
        const [users, total] = await Promise.all([
            User.find(filter).select(PUBLIC_USER_FIELDS).sort({userName: 1, _id: 1}).skip((page - 1) * limit).limit(limit).exec(),
            User.countDocuments(filter),
        ]);
        return {users, total};
    }

    async findPublicByIds(ids: string[]): Promise<UserDocument[]> {
        if (ids.length === 0) return [];
        const users = await User.find({_id: {$in: ids}, isDeleted: false, isVerified: true}).select(PUBLIC_USER_FIELDS).exec();
        const order = new Map(ids.map((id, index) => [id, index]));
        return users.sort((a, b) => (order.get(a._id.toString()) ?? 0) - (order.get(b._id.toString()) ?? 0));
    }

    async findNewestExcluding(excludedIds: string[], limit: number): Promise<UserDocument[]> {
        return User.find({
            _id: {$nin: excludedIds.map(id => new Types.ObjectId(id))},
            isDeleted: false,
            isVerified: true,
        }).select(PUBLIC_USER_FIELDS).sort({createdAt: -1, _id: 1}).limit(limit).exec();
    }
}
