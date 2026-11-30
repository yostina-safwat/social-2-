import {Router} from "express";
import container from "../../lib/di/container";
import {TOKENS} from "../../lib/di/tokens";
import {PostController} from "./controller/post.controller";
import {authGuard} from "../../lib/auth/authGuard";
import {validate} from "../../lib/validation/validate";
import {
    createPostSchema,
    paginationQuerySchema,
    postIdParamSchema,
    updatePostSchema,
    userIdParamSchema
} from "./validation/post.validation";

const postController = container.resolve<PostController>(TOKENS.PostController);

export const postRouter = Router();

postRouter.use(authGuard);

postRouter.post('/', validate({body: createPostSchema}), postController.create);
postRouter.get('/', validate({query: paginationQuerySchema}), postController.getAll);
postRouter.get('/feed', validate({query: paginationQuerySchema}), postController.getFeed);
postRouter.get('/user/:userId', validate({params: userIdParamSchema, query: paginationQuerySchema}), postController.getByUser);
postRouter.get('/:id', validate({params: postIdParamSchema}), postController.getOne);
postRouter.patch('/:id', validate({params: postIdParamSchema, body: updatePostSchema}), postController.update);
postRouter.delete('/:id', validate({params: postIdParamSchema}), postController.remove);
