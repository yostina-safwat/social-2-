import {inject, injectable} from "tsyringe";
import {Types} from "mongoose";
import {TOKENS} from "../../../lib/di/tokens";
import {CommentRepository} from "../repository/comment.repository";
import {PostRepository} from "../../post/repository/post.repository";
import {PrivacyService} from "../../follow/service/privacy.service";
import {NotificationService} from "../../notification/service/notification.service";
import {NotificationType} from "../../notification/interface/notification.interface";
import {CommentDocument} from "../model/comment.model";
import {CreateCommentDto, UpdateCommentDto} from "../dto/comment.dto";
import {PaginationDto} from "../../../lib/validation/common";
import {postNotFound} from "../../post/errors";
import {
    commentNotFound,
    commentsDisabled,
    invalidParentComment,
    notAllowedToDeleteComment,
    notCommentOwner
} from "../errors";

@injectable()
export class CommentService {
    constructor(
        @inject(TOKENS.CommentRepository) private readonly commentRepository: CommentRepository,
        @inject(TOKENS.PostRepository) private readonly postRepository: PostRepository,
        @inject(TOKENS.PrivacyService) private readonly privacyService: PrivacyService,
        @inject(TOKENS.NotificationService) private readonly notificationService: NotificationService
    ) {
    }

    createComment = async (userId: string, dto: CreateCommentDto): Promise<CommentDocument> => {
        const post = await this.postRepository.findActiveById(dto.postId);
        if (!post) throw postNotFound;
        await this.privacyService.assertCanViewContent(userId, post.userId.toString());
        if (!post.allowsComments) throw commentsDisabled;

        let parentOwnerId: string | null = null;
        if (dto.parentId) {
            const parent = await this.commentRepository.findActiveById(dto.parentId);
            if (!parent || parent.postId.toString() !== dto.postId || parent.parentId) {
                throw invalidParentComment;
            }
            parentOwnerId = parent.userId.toString();
        }

        const comment = await this.commentRepository.create({
            content: dto.content,
            userId: new Types.ObjectId(userId),
            postId: new Types.ObjectId(dto.postId),
            parentId: dto.parentId ? new Types.ObjectId(dto.parentId) : null,
        });
        await this.postRepository.incrementCounter(dto.postId, 'commentsCount', 1);
        await this.notificationService.notify({
            recipientId: post.userId.toString(),
            senderId: userId,
            type: NotificationType.COMMENT,
            targetId: comment._id.toString(),
            postId: dto.postId,
        });
        if (parentOwnerId && parentOwnerId !== post.userId.toString()) {
            await this.notificationService.notify({
                recipientId: parentOwnerId,
                senderId: userId,
                type: NotificationType.REPLY,
                targetId: comment._id.toString(),
                postId: dto.postId,
            });
        }
        return comment;
    }

    getPostComments = async (postId: string, viewerId: string, {page, limit}: PaginationDto) => {
        const post = await this.postRepository.findActiveById(postId);
        if (!post) throw postNotFound;
        await this.privacyService.assertCanViewContent(viewerId, post.userId.toString());
        const {comments, total} = await this.commentRepository.findActiveByPost(postId, page, limit);
        const replies = await this.commentRepository.findActiveReplies(comments.map(comment => comment._id.toString()));
        const repliesByParent = new Map<string, CommentDocument[]>();
        for (const reply of replies) {
            const key = reply.parentId!.toString();
            repliesByParent.set(key, [...(repliesByParent.get(key) ?? []), reply]);
        }
        const withReplies = comments.map(comment => ({
            ...comment.toJSON(),
            replies: repliesByParent.get(comment._id.toString()) ?? [],
        }));
        return {comments: withReplies, page, limit, total, totalPages: Math.ceil(total / limit)};
    }

    getCommentById = async (commentId: string, viewerId: string): Promise<CommentDocument> => {
        const comment = await this.commentRepository.findActiveById(commentId, true);
        if (!comment) throw commentNotFound;
        const post = await this.postRepository.findActiveById(comment.postId.toString());
        if (!post) throw postNotFound;
        await this.privacyService.assertCanViewContent(viewerId, post.userId.toString());
        return comment;
    }

    updateComment = async (commentId: string, userId: string, dto: UpdateCommentDto): Promise<CommentDocument> => {
        const comment = await this.commentRepository.findActiveById(commentId);
        if (!comment) throw commentNotFound;
        if (comment.userId.toString() !== userId) throw notCommentOwner;
        const updated = await this.commentRepository.update(
            {_id: commentId, isDeleted: false},
            {$set: {content: dto.content}},
            {new: true, runValidators: true}
        );
        if (!updated) throw commentNotFound;
        return updated;
    }

    deleteComment = async (commentId: string, userId: string): Promise<void> => {
        const comment = await this.commentRepository.findActiveById(commentId);
        if (!comment) throw commentNotFound;

        const postId = comment.postId.toString();
        const post = await this.postRepository.findActiveById(postId);
        if (!post) throw postNotFound;

        const isCommentOwner = comment.userId.toString() === userId;
        const isPostOwner = post.userId.toString() === userId;
        if (!isCommentOwner && !isPostOwner) throw notAllowedToDeleteComment;

        const ids = await this.commentRepository.findActiveIdsWithReplies(commentId);
        const deletedCount = await this.commentRepository.softDeleteByIds(ids);
        if (deletedCount > 0) {
            await this.postRepository.incrementCounter(postId, 'commentsCount', -deletedCount);
        }
        await this.notificationService.deleteByTargets(ids, [NotificationType.COMMENT, NotificationType.REPLY]);
    }
}
