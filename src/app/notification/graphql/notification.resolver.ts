import container from "../../../lib/di/container";
import {TOKENS} from "../../../lib/di/tokens";
import {NotificationService} from "../service/notification.service";
import {parseInput, protectedResolver} from "../../../graphql/helpers";
import {notificationIdParamSchema, notificationsQuerySchema} from "../validation/notification.validation";

const notificationService = () => container.resolve<NotificationService>(TOKENS.NotificationService);

export const notificationsResolver = protectedResolver(async (userId, args: { page?: number; limit?: number; unseen?: boolean }) => {
    const query = parseInput(notificationsQuerySchema, {...args, unseen: args.unseen === undefined ? undefined : String(args.unseen)});
    return notificationService().getNotifications(userId, query);
});

export const unseenCountResolver = protectedResolver(async (userId) => notificationService().getUnseenCount(userId));

export const markNotificationSeenResolver = protectedResolver(async (userId, args: { id: string }) => {
    const {id} = parseInput(notificationIdParamSchema, args);
    return notificationService().markAsSeen(userId, id);
});

export const markAllNotificationsSeenResolver = protectedResolver(async (userId) => notificationService().markAllAsSeen(userId));

export const deleteNotificationResolver = protectedResolver(async (userId, args: { id: string }) => {
    const {id} = parseInput(notificationIdParamSchema, args);
    await notificationService().deleteNotification(userId, id);
    return true;
});
