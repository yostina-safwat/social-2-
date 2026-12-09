import {injectable} from "tsyringe";
import {Types} from "mongoose";
import {AbstractRepository} from "../../../lib/db/abstract.repository";
import {FollowStatus, IFollow} from "../interface/follow.interface";
import {Follow, FollowDocument} from "../model/follow.model";

const publicUserPopulate = {path: 'followerId', select: 'userName profilePicturePath bio isPrivate'};
const publicFollowingPopulate = {path: 'followingId', select: 'userName profilePicturePath bio isPrivate'};

export interface ScoredUser {
    userId: string;
    score: number;
}

@injectable()
export class FollowRepository extends AbstractRepository<IFollow> {
    constructor() {
        super(Follow);
    }

    async findRelation(followerId: string, followingId: string): Promise<FollowDocument | null> {
        return Follow.findOne({followerId, followingId});
    }

    async countFollowers(userId: string): Promise<number> {
        return this.count({followingId: userId, status: FollowStatus.ACCEPTED});
    }

    async countFollowing(userId: string): Promise<number> {
        return this.count({followerId: userId, status: FollowStatus.ACCEPTED});
    }

    async findFollowers(userId: string, page: number, limit: number): Promise<{ items: FollowDocument[]; total: number }> {
        return this.paginate({followingId: userId, status: FollowStatus.ACCEPTED}, page, limit, publicUserPopulate);
    }

    async findFollowing(userId: string, page: number, limit: number): Promise<{ items: FollowDocument[]; total: number }> {
        return this.paginate({followerId: userId, status: FollowStatus.ACCEPTED}, page, limit, publicFollowingPopulate);
    }

    async findPendingRequests(userId: string, page: number, limit: number): Promise<{ items: FollowDocument[]; total: number }> {
        return this.paginate({followingId: userId, status: FollowStatus.PENDING}, page, limit, publicUserPopulate);
    }

    async acceptAllPending(userId: string): Promise<number> {
        return this.updateMany(
            {followingId: userId, status: FollowStatus.PENDING},
            {$set: {status: FollowStatus.ACCEPTED}}
        );
    }

    async getFollowingIds(userId: string): Promise<string[]> {
        const follows = await Follow.find({followerId: userId, status: FollowStatus.ACCEPTED}).select('followingId').lean();
        return follows.map(f => f.followingId.toString());
    }

    async getFollowerIds(userId: string): Promise<string[]> {
        const follows = await Follow.find({followingId: userId, status: FollowStatus.ACCEPTED}).select('followerId').lean();
        return follows.map(f => f.followerId.toString());
    }

    async getRequestedIds(userId: string): Promise<string[]> {
        const follows = await Follow.find({followerId: userId, status: FollowStatus.PENDING}).select('followingId').lean();
        return follows.map(f => f.followingId.toString());
    }

    async findMutualSuggestions(followingIds: string[], excludedIds: string[], limit: number): Promise<ScoredUser[]> {
        if (followingIds.length === 0) return [];
        const rows = await Follow.aggregate([
            {
                $match: {
                    followerId: {$in: followingIds.map(id => new Types.ObjectId(id))},
                    status: FollowStatus.ACCEPTED,
                    followingId: {$nin: excludedIds.map(id => new Types.ObjectId(id))}
                }
            },
            {$group: {_id: '$followingId', score: {$sum: 1}}},
            {$sort: {score: -1, _id: 1}},
            {$limit: limit}
        ]);
        return rows.map(row => ({userId: row._id.toString(), score: row.score}));
    }

    async findPopularUsers(excludedIds: string[], limit: number): Promise<ScoredUser[]> {
        const rows = await Follow.aggregate([
            {
                $match: {
                    status: FollowStatus.ACCEPTED,
                    followingId: {$nin: excludedIds.map(id => new Types.ObjectId(id))}
                }
            },
            {$group: {_id: '$followingId', score: {$sum: 1}}},
            {$sort: {score: -1, _id: 1}},
            {$limit: limit}
        ]);
        return rows.map(row => ({userId: row._id.toString(), score: row.score}));
    }

    private async paginate(filter: Record<string, unknown>, page: number, limit: number, populate: { path: string; select: string }) {
        const [items, total] = await Promise.all([
            this.getMany(filter, {sort: {createdAt: -1}, skip: (page - 1) * limit, limit, populate}),
            this.count(filter),
        ]);
        return {items, total};
    }
}
