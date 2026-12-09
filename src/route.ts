import {Router} from "express";
import {authRouter} from "./app/auth/route";
import {userRouter} from "./app/user/route";
import {postRouter} from "./app/post/route";
import {commentRouter} from "./app/comment/route";
import {notificationRouter} from "./app/notification/route";
import {GQLHandler} from "./graphql";

export const routes = Router();

routes.use('/auth', authRouter);
routes.use('/user', userRouter);
routes.use('/post', postRouter);
routes.use('/comment', commentRouter);
routes.use('/notification', notificationRouter);
routes.all('/graphql', GQLHandler);
