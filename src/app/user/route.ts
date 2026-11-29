import {Router} from "express";
import container from "../../lib/di/container";
import {TOKENS} from "../../lib/di/tokens";
import {UserController} from "./controller/user.controller";
import {FollowController} from "../follow/controller/follow.controller";
import {multerUploadSingle} from "../../lib/media/multer";
import {authGuard} from "../../lib/auth/authGuard";
import {validate} from "../../lib/validation/validate";
import {
    changePasswordSchema,
    paginationQuerySchema,
    presignedUrlSchema,
    searchQuerySchema,
    suggestionsQuerySchema,
    updateProfileSchema,
    updateSettingsSchema,
    userIdParamSchema
} from "./validation/user.validation";
import {followerIdParamSchema} from "../follow/validation/follow.validation";

const userController = container.resolve<UserController>(TOKENS.UserController);
const followController = container.resolve<FollowController>(TOKENS.FollowController);

export const userRouter = Router();

userRouter.use(authGuard);

userRouter.post('/upload-profile-pic', multerUploadSingle('pp'), userController.uploadProfilePicture);
userRouter.post('/get-presigned-url', validate({body: presignedUrlSchema}), userController.generatePresignedUrl);
userRouter.delete('/delete-profile-pic', userController.deleteProfilePic);

userRouter.get('/me', userController.getMe);
userRouter.patch('/me', validate({body: updateProfileSchema}), userController.updateMe);
userRouter.patch('/me/settings', validate({body: updateSettingsSchema}), userController.updateSettings);
userRouter.patch('/me/password', validate({body: changePasswordSchema}), userController.changePassword);

userRouter.get('/me/follow-requests', validate({query: paginationQuerySchema}), followController.getRequests);
userRouter.post('/me/follow-requests/:followerId/accept', validate({params: followerIdParamSchema}), followController.acceptRequest);
userRouter.delete('/me/follow-requests/:followerId', validate({params: followerIdParamSchema}), followController.rejectRequest);

userRouter.get('/search', validate({query: searchQuerySchema}), userController.search);
userRouter.get('/suggestions', validate({query: suggestionsQuerySchema}), followController.getSuggestions);

userRouter.get('/:id', validate({params: userIdParamSchema}), userController.getProfile);
userRouter.post('/:id/follow', validate({params: userIdParamSchema}), followController.follow);
userRouter.delete('/:id/follow', validate({params: userIdParamSchema}), followController.unfollow);
userRouter.get('/:id/followers', validate({params: userIdParamSchema, query: paginationQuerySchema}), followController.getFollowers);
userRouter.get('/:id/following', validate({params: userIdParamSchema, query: paginationQuerySchema}), followController.getFollowing);
