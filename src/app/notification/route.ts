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
notificationRouter.get('/unseen-count', notificationController.unseenCount);
notificationRouter.patch('/seen-all', notificationController.markAllAsSeen);
notificationRouter.patch('/:id/seen', validate({params: notificationIdParamSchema}), notificationController.markAsSeen);
notificationRouter.delete('/:id', validate({params: notificationIdParamSchema}), notificationController.remove);
