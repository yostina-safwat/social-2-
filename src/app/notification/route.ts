import {Router} from "express";
import container from "../../lib/di/container";
import {TOKENS} from "../../lib/di/tokens";
import {NotificationController} from "./controller/notification.controller";
import {authGuard} from "../../lib/auth/authGuard";
import {validate} from "../../lib/validation/validate";
import {notificationIdParamSchema, notificationsQuerySchema} from "./validation/notification.validation";

const notificationController = container.resolve<NotificationController>(TOKENS.NotificationController);

export const notificationRouter = Router();

notificationRouter.use(authGuard);

notificationRouter.get('/', validate({query: notificationsQuerySchema}), notificationController.getAll);
notificationRouter.get('/unread-count', notificationController.unreadCount);
notificationRouter.patch('/read-all', notificationController.markAllAsRead);
notificationRouter.patch('/:id/read', validate({params: notificationIdParamSchema}), notificationController.markAsRead);
notificationRouter.delete('/:id', validate({params: notificationIdParamSchema}), notificationController.remove);
