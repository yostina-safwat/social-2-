import {z} from "zod";
import container from "../../../lib/di/container";
import {TOKENS} from "../../../lib/di/tokens";
import {PostService} from "../service/post.service";
import {parseInput, protectedResolver} from "../../../graphql/helpers";
import {objectIdSchema, paginationQuerySchema} from "../../../lib/validation/common";
import {createPostSchema, updatePostSchema} from "../validation/post.validation";

const postService = () => container.resolve<PostService>(TOKENS.PostService);

const idArgs = z.object({id: objectIdSchema});
const pageArgs = paginationQuerySchema;
const userPostsArgs = pageArgs.extend({userId: objectIdSchema});

export const postResolver = protectedResolver(async (viewerId, args: { id: string }) => {
    const {id} = parseInput(idArgs, args);
    return postService().getPostById(id, viewerId);
});

export const feedResolver = protectedResolver(async (userId, args: { page?: number; limit?: number }) => {
    return postService().getFeed(userId, parseInput(pageArgs, args));
});

export const userPostsResolver = protectedResolver(async (viewerId, args: { userId: string; page?: number; limit?: number }) => {
    const {userId, ...pagination} = parseInput(userPostsArgs, args);
    return postService().getPostsByUser(viewerId, userId, pagination);
});

export const addPostResolver = protectedResolver(async (userId, args: { input: unknown }) => {
    return postService().createPost(userId, parseInput(createPostSchema, args.input));
});

export const updatePostResolver = protectedResolver(async (userId, args: { id: string; input: unknown }) => {
    const {id} = parseInput(idArgs, args);
    return postService().updatePost(id, userId, parseInput(updatePostSchema, args.input));
});

export const deletePostResolver = protectedResolver(async (userId, args: { id: string }) => {
    const {id} = parseInput(idArgs, args);
    await postService().deletePost(id, userId);
    return true;
});
