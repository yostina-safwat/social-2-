import {AppError} from "../../lib/error/error";

export const cannotFollowSelf = new AppError('You cannot follow yourself.', 400);
export const alreadyFollowing = new AppError('You already follow this user.', 409);
export const followRequestPending = new AppError('Your follow request is already pending.', 409);
export const notFollowing = new AppError('You are not following this user.', 404);
export const followRequestNotFound = new AppError('Follow request not found.', 404);
export const privateAccount = new AppError('This account is private. Follow the user to see the content.', 403);
