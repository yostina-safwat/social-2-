import {AppError} from "../../lib/error/error";

export const cannotMessageSelf = new AppError('You cannot send a message to yourself.', 400);
