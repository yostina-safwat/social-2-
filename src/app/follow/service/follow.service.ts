import {inject, injectable} from "tsyringe";
import {TOKENS} from "../../../lib/di/tokens";
import {UserRepository} from "../../user/repository/user.repository";
import {FollowRepository} from "../repository/follow.repository";
import {PrivacyService} from "./privacy.service";
import {NotificationService} from "../../notification/service/notification.service";
import {NotificationType} from "../../notification/interface/notification.interface";
import {FollowStatus} from "../interface/follow.interface";
import {PaginationDto} from "../../../lib/validation/common";
import {userNotExist} from "../../user/errors";
import {
    alreadyFollowing,
    cannotFollowSelf,
    followRequestNotFound,
    followRequestPending,
    notFollowing
} from "../errors";

@injectable()
export class FollowService {
    constructor(
        @inject(TOKENS.UserRepository) private readonly userRepository: UserRepository,
        @inject(TOKENS.FollowRepository) private readonly followRepository: FollowRepository,
        @inject(TOKENS.PrivacyService) private readonly privacyService: PrivacyService,
        @inject(TOKENS.NotificationService) private readonly notificationService: NotificationService
    ) {
    }

    follow = async (followerId: string, targetId: string): Promise<{ status: FollowStatus }> => {
        if (followerId === targetId) throw cannotFollowSelf;

        const target = await this.userRepository.findActiveById(targetId);
        if (!target) throw userNotExist;

        const existing = await this.followRepository.findRelation(followerId, targetId);
        if (existing) {
            throw existing.status === FollowStatus.PENDING ? followRequestPending : alreadyFollowing;
        }

        const status = target.isPrivate ? FollowStatus.PENDING : FollowStatus.ACCEPTED;
        try {
            await this.followRepository.create({followerId: followerId as any, followingId: targetId as any, status});
        } catch (error: any) {
            if (error?.code === 11000) throw alreadyFollowing;
            throw error;
        }
        await this.notificationService.notify({
            recipientId: targetId,
            senderId: followerId,
            type: status === FollowStatus.PENDING ? NotificationType.FOLLOW_REQUEST : NotificationType.FOLLOW,
            targetId: followerId,
        });
        return {status};
    }

    unfollow = async (followerId: string, targetId: string): Promise<void> => {
        const result = await this.followRepository.delete({followerId, followingId: targetId} as any);
        if (result.deletedCount === 0) throw notFollowing;
    }

    getFollowers = async (viewerId: string, userId: string, {page, limit}: PaginationDto) => {
        await this.privacyService.assertCanViewContent(viewerId, userId);
        const {items, total} = await this.followRepository.findFollowers(userId, page, limit);
        return {users: items.map(item => item.followerId), page, limit, total, totalPages: Math.ceil(total / limit)};
    }

    getFollowing = async (viewerId: string, userId: string, {page, limit}: PaginationDto) => {
        await this.privacyService.assertCanViewContent(viewerId, userId);
        const {items, total} = await this.followRepository.findFollowing(userId, page, limit);
        return {users: items.map(item => item.followingId), page, limit, total, totalPages: Math.ceil(total / limit)};
    }

    getFollowRequests = async (userId: string, {page, limit}: PaginationDto) => {
        const {items, total} = await this.followRepository.findPendingRequests(userId, page, limit);
        return {users: items.map(item => item.followerId), page, limit, total, totalPages: Math.ceil(total / limit)};
    }

    acceptFollowRequest = async (userId: string, followerId: string): Promise<void> => {
        const updated = await this.followRepository.update(
            {followerId, followingId: userId, status: FollowStatus.PENDING} as any,
            {$set: {status: FollowStatus.ACCEPTED}}
        );
        if (!updated) throw followRequestNotFound;
        await this.notificationService.notify({
            recipientId: followerId,
            senderId: userId,
            type: NotificationType.FOLLOW_ACCEPTED,
            targetId: userId,
        });
    }

    rejectFollowRequest = async (userId: string, followerId: string): Promise<void> => {
        const result = await this.followRepository.delete({followerId, followingId: userId, status: FollowStatus.PENDING} as any);
        if (result.deletedCount === 0) throw followRequestNotFound;
    }

    getSuggestions = async (userId: string, limit: number) => {
        const followingIds = await this.followRepository.getFollowingIds(userId);
        const requestedIds = await this.followRepository.getRequestedIds(userId);
        const excluded = [userId, ...followingIds, ...requestedIds];
        const wanted = limit * 2;

        const mutual = await this.followRepository.findMutualSuggestions(followingIds, excluded, wanted);
        const mutualCount = new Map(mutual.map(item => [item.userId, item.score]));
        const picked = mutual.map(item => item.userId);

        if (picked.length < wanted) {
            const popular = await this.followRepository.findPopularUsers([...excluded, ...picked], wanted - picked.length);
            picked.push(...popular.map(item => item.userId));
        }

        let users = await this.userRepository.findPublicByIds(picked);

        if (users.length < limit) {
            const knownIds = [...excluded, ...users.map(user => user._id.toString())];
            const newest = await this.userRepository.findNewestExcluding(knownIds, limit - users.length);
            users = [...users, ...newest];
        }

        return users.slice(0, limit).map(user => ({
            ...user.toJSON(),
            mutualFollowers: mutualCount.get(user._id.toString()) ?? 0,
        }));
    }
}
