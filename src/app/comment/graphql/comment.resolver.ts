import {z} from "zod";
import container from "../../../lib/di/container";
import {TOKENS} from "../../../lib/di/tokens";
import {CommentService} from "../service/comment.service";
import {CommentRepository} from "../repository/comment.repository";
import {parseInput, protectedResolver} from "../../../graphql/helpers";
import {GraphQLContext, requireAuth} from "../../../graphql/context";
import {toGraphQLError} from "../../../graphql/errors";
import {objectIdSchema, paginationQuerySchema} from "../../../lib/validation/common";
import {createCommentSchema, updateCommentSchema} from "../validation/comment.validation";

const commentService = () => container.resolve<CommentService>(TOKENS.CommentService);

const idArgs = z.object({id: objectIdSchema});
const postCommentsArgs = paginationQuerySchema.extend({postId: objectIdSchema});

export const commentsResolver = protectedResolver(async (viewerId, args: { postId: string; page?: number; limit?: number }) => {
    const {postId, ...pagination} = parseInput(postCommentsArgs, args);
    return commentService().getPostComments(postId, viewerId, pagination);
});

export async function postCommentsResolver(post: any, args: { page?: number; limit?: number }, context: GraphQLContext) {
    try {
        const viewerId = requireAuth(context);
        const pagination = parseInput(paginationQuerySchema, args);
        return await commentService().getPostComments(post._id.toString(), viewerId, pagination);
    } catch (error) {
        throw toGraphQLError(error);
    }
}

export async function commentRepliesResolver(comment: any) {
    if (Array.isArray(comment.replies)) return comment.replies;
    if (comment.parentId) return [];
    try {
        const repository = container.resolve<CommentRepository>(TOKENS.CommentRepository);
        return await repository.findActiveReplies([comment._id.toString()]);
    } catch (error) {
        throw toGraphQLError(error);
    }
}

export const commentResolver = protectedResolver(async (viewerId, args: { id: string }) => {
    const {id} = parseInput(idArgs, args);
    return commentService().getCommentById(id, viewerId);
});

export const addCommentResolver = protectedResolver(async (userId, args: { input: unknown }) => {
    return commentService().createComment(userId, parseInput(createCommentSchema, args.input));
});

export const updateCommentResolver = protectedResolver(async (userId, args: { id: string; input: unknown }) => {
    const {id} = parseInput(idArgs, args);
    return commentService().updateComment(id, userId, parseInput(updateCommentSchema, args.input));
});

export const deleteCommentResolver = protectedResolver(async (userId, args: { id: string }) => {
    const {id} = parseInput(idArgs, args);
    await commentService().deleteComment(id, userId);
    return true;
});
