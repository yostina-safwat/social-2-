import {NextFunction, Request, Response} from "express";
import {inject, injectable} from "tsyringe";
import {TOKENS} from "../../../lib/di/tokens";
import {NotificationService} from "../service/notification.service";
import {getUserId} from "../../../lib/utils/auth-user";

@injectable()
export class NotificationController {
    constructor(@inject(TOKENS.NotificationService) private readonly notificationService: NotificationService) {
    }

    getAll = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.notificationService.getNotifications(getUserId(req), res.locals.validated.query);
            res.json({message: "notifications fetched successfully", success: true, data});
        } catch (error) {
            next(error);
        }
    }

    unreadCount = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.notificationService.getUnreadCount(getUserId(req));
            res.json({message: "unread count fetched successfully", success: true, data});
        } catch (error) {
            next(error);
        }
    }

    markAsRead = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.notificationService.markAsRead(getUserId(req), res.locals.validated.params.id);
            res.json({message: "notification marked as read", success: true, data});
        } catch (error) {
            next(error);
        }
    }

    markAllAsRead = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.notificationService.markAllAsRead(getUserId(req));
            res.json({message: "notifications marked as read", success: true, data});
        } catch (error) {
            next(error);
        }
    }

    remove = async (req: Request, res: Response, next: NextFunction) => {
        try {
            await this.notificationService.deleteNotification(getUserId(req), res.locals.validated.params.id);
            res.json({message: "notification deleted successfully", success: true});
        } catch (error) {
            next(error);
        }
    }
}
