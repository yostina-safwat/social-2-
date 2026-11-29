import {NextFunction, Request, Response} from "express";
import {inject, injectable} from "tsyringe";
import {TOKENS} from "../../../lib/di/tokens";
import {FollowService} from "../service/follow.service";
import {FollowStatus} from "../interface/follow.interface";
import {getUserId} from "../../../lib/utils/auth-user";

@injectable()
export class FollowController {
    constructor(@inject(TOKENS.FollowService) private readonly followService: FollowService) {
    }

    follow = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.followService.follow(getUserId(req), res.locals.validated.params.id);
            const message = data.status === FollowStatus.PENDING ? "follow request sent" : "user followed successfully";
            res.status(201).json({message, success: true, data});
        } catch (error) {
            next(error);
        }
    }

    unfollow = async (req: Request, res: Response, next: NextFunction) => {
        try {
            await this.followService.unfollow(getUserId(req), res.locals.validated.params.id);
            res.json({message: "user unfollowed successfully", success: true});
        } catch (error) {
            next(error);
        }
    }

    getFollowers = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const {params, query} = res.locals.validated;
            const data = await this.followService.getFollowers(getUserId(req), params.id, query);
            res.json({message: "followers fetched successfully", success: true, data});
        } catch (error) {
            next(error);
        }
    }

    getFollowing = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const {params, query} = res.locals.validated;
            const data = await this.followService.getFollowing(getUserId(req), params.id, query);
            res.json({message: "following fetched successfully", success: true, data});
        } catch (error) {
            next(error);
        }
    }

    getRequests = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.followService.getFollowRequests(getUserId(req), res.locals.validated.query);
            res.json({message: "follow requests fetched successfully", success: true, data});
        } catch (error) {
            next(error);
        }
    }

    acceptRequest = async (req: Request, res: Response, next: NextFunction) => {
        try {
            await this.followService.acceptFollowRequest(getUserId(req), res.locals.validated.params.followerId);
            res.json({message: "follow request accepted", success: true});
        } catch (error) {
            next(error);
        }
    }

    rejectRequest = async (req: Request, res: Response, next: NextFunction) => {
        try {
            await this.followService.rejectFollowRequest(getUserId(req), res.locals.validated.params.followerId);
            res.json({message: "follow request rejected", success: true});
        } catch (error) {
            next(error);
        }
    }

    getSuggestions = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.followService.getSuggestions(getUserId(req), res.locals.validated.query.limit);
            res.json({message: "suggestions fetched successfully", success: true, data});
        } catch (error) {
            next(error);
        }
    }
}
