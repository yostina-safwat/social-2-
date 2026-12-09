import {inject, injectable} from "tsyringe";
import {Types} from "mongoose";
import {TOKENS} from "../../../lib/di/tokens";
import {NotificationRepository} from "../repository/notification.repository";
import {UserRepository} from "../../user/repository/user.repository";
import {INotificationProvider} from "../../../pkg/notification/notification.interface";
import {NotificationType} from "../interface/notification.interface";
import {notificationNotFound} from "../errors";

export interface NotifyPayload {
    recipientId: string;
    senderId: string;
    type: NotificationType;
    targetId: string;
    postId?: string;
}

const MESSAGES: Record<NotificationType, (sender: string) => { title: string; body: string }> = {
    [NotificationType.FOLLOW]: sender => ({title: 'New follower', body: `${sender} started following you`}),
    [NotificationType.FOLLOW_REQUEST]: sender => ({title: 'Follow request', body: `${sender} wants to follow you`}),
    [NotificationType.FOLLOW_ACCEPTED]: sender => ({title: 'Request accepted', body: `${sender} accepted your follow request`}),
    [NotificationType.COMMENT]: sender => ({title: 'New comment', body: `${sender} commented on your post`}),
    [NotificationType.REPLY]: sender => ({title: 'New reply', body: `${sender} replied to your comment`}),
};

@injectable()
export class NotificationService {
    constructor(
        @inject(TOKENS.NotificationRepository) private readonly notificationRepository: NotificationRepository,
        @inject(TOKENS.UserRepository) private readonly userRepository: UserRepository,
        @inject(TOKENS.NotificationProvider) private readonly notificationProvider: INotificationProvider
    ) {
    }

    notify = async (payload: NotifyPayload): Promise<void> => {
        if (payload.recipientId === payload.senderId) return;
        try {
            await this.notificationRepository.create({
                recipientId: new Types.ObjectId(payload.recipientId),
                senderId: new Types.ObjectId(payload.senderId),
                type: payload.type,
                targetId: new Types.ObjectId(payload.targetId),
                ...(payload.postId ? {postId: new Types.ObjectId(payload.postId)} : {}),
            });
            await this.push(payload);
        } catch (error) {
            console.log('failed to create notification', error);
        }
    }

    private push = async (payload: NotifyPayload): Promise<void> => {
        const [recipient, sender] = await Promise.all([
            this.userRepository.findWithTokens(payload.recipientId),
            this.userRepository.findActiveById(payload.senderId),
        ]);
        if (!recipient || !sender || !recipient.fcmTokens?.length) return;
        const {title, body} = MESSAGES[payload.type](sender.userName);
        const results = await Promise.allSettled(
            recipient.fcmTokens.map(token => this.notificationProvider.send(token, title, body))
        );
        const staleTokens = recipient.fcmTokens.filter((_token, index) => results[index].status === 'rejected');
        if (staleTokens.length > 0) {
            await this.userRepository.update({_id: recipient._id}, {$pull: {fcmTokens: {$in: staleTokens}}});
        }
    }

    getNotifications = async (userId: string, {page, limit, unseen}: { page: number; limit: number; unseen?: boolean }) => {
        const filter: Record<string, unknown> = {recipientId: new Types.ObjectId(userId)};
        if (unseen) filter.isSeen = false;
        const {items, total} = await this.notificationRepository.findPaginated(filter, page, limit);
        return {notifications: items, page, limit, total, totalPages: Math.ceil(total / limit)};
    }

    getUnseenCount = async (userId: string): Promise<{ count: number }> => {
        const count = await this.notificationRepository.count({recipientId: new Types.ObjectId(userId), isSeen: false});
        return {count};
    }

    markAsSeen = async (userId: string, notificationId: string) => {
        const notification = await this.notificationRepository.update(
            {_id: notificationId, recipientId: userId} as any,
            {$set: {isSeen: true}}
        );
        if (!notification) throw notificationNotFound;
        return notification;
    }

    markAllAsSeen = async (userId: string): Promise<{ updated: number }> => {
        const updated = await this.notificationRepository.updateMany(
            {recipientId: new Types.ObjectId(userId), isSeen: false},
            {$set: {isSeen: true}}
        );
        return {updated};
    }

    deleteNotification = async (userId: string, notificationId: string): Promise<void> => {
        const result = await this.notificationRepository.delete({_id: notificationId, recipientId: userId} as any);
        if (result.deletedCount === 0) throw notificationNotFound;
    }

    deleteByTargets = async (targetIds: string[], types: NotificationType[]): Promise<void> => {
        if (targetIds.length === 0) return;
        await this.notificationRepository.deleteMany({targetId: {$in: targetIds.map(id => new Types.ObjectId(id))}, type: {$in: types}});
    }
}
