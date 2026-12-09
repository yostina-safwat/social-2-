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

    unseenCount = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.notificationService.getUnseenCount(getUserId(req));
            res.json({message: "unseen count fetched successfully", success: true, data});
        } catch (error) {
            next(error);
        }
    }

    markAsSeen = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.notificationService.markAsSeen(getUserId(req), res.locals.validated.params.id);
            res.json({message: "notification marked as seen", success: true, data});
        } catch (error) {
            next(error);
        }
    }

    markAllAsSeen = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.notificationService.markAllAsSeen(getUserId(req));
            res.json({message: "notifications marked as seen", success: true, data});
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
