import {inject, injectable} from "tsyringe";
import {Types} from "mongoose";
import {TOKENS} from "../../../lib/di/tokens";
import {PostRepository} from "../repository/post.repository";
import {FollowRepository} from "../../follow/repository/follow.repository";
import {PrivacyService} from "../../follow/service/privacy.service";
import {PostDocument} from "../model/post.model";
import {CreatePostDto, UpdatePostDto} from "../dto/post.dto";
import {PaginationDto} from "../../../lib/validation/common";
import {notPostOwner, postNotFound} from "../errors";

@injectable()
export class PostService {
    constructor(
        @inject(TOKENS.PostRepository) private readonly postRepository: PostRepository,
        @inject(TOKENS.PrivacyService) private readonly privacyService: PrivacyService,
        @inject(TOKENS.FollowRepository) private readonly followRepository: FollowRepository
    ) {
    }

    createPost = async (userId: string, dto: CreatePostDto): Promise<PostDocument> => {
        return this.postRepository.create({
            content: dto.content,
            allowsComments: dto.allowsComments ?? true,
            userId: new Types.ObjectId(userId),
        });
    }

    getPostById = async (postId: string, viewerId: string): Promise<PostDocument> => {
        const post = await this.postRepository.findActiveById(postId, true);
        if (!post) throw postNotFound;
        const author: any = post.userId;
        const ownerId = (author?._id ?? author).toString();
        await this.privacyService.assertCanViewContent(viewerId, ownerId);
        return post;
    }

    getFeed = async (userId: string, pagination: PaginationDto) => {
        const followingIds = await this.followRepository.getFollowingIds(userId);
        const authors = [userId, ...followingIds].map(id => new Types.ObjectId(id));
        return this.paginate({userId: {$in: authors}}, pagination);
    }

    getUserPosts = async (userId: string, pagination: PaginationDto) => {
        return this.paginate({userId: new Types.ObjectId(userId)}, pagination);
    }

    getPostsByUser = async (viewerId: string, ownerId: string, pagination: PaginationDto) => {
        await this.privacyService.assertCanViewContent(viewerId, ownerId);
        return this.paginate({userId: new Types.ObjectId(ownerId)}, pagination);
    }

    updatePost = async (postId: string, userId: string, dto: UpdatePostDto): Promise<PostDocument> => {
        await this.getOwnedPost(postId, userId);
        const updated = await this.postRepository.update(
            {_id: postId, isDeleted: false},
            {$set: dto},
            {new: true, runValidators: true}
        );
        if (!updated) throw postNotFound;
        return updated;
    }

    deletePost = async (postId: string, userId: string): Promise<void> => {
        await this.getOwnedPost(postId, userId);
        await this.postRepository.update({_id: postId}, {$set: {isDeleted: true}});
    }

    private getOwnedPost = async (postId: string, userId: string): Promise<PostDocument> => {
        const post = await this.postRepository.findActiveById(postId);
        if (!post) throw postNotFound;
        if (post.userId.toString() !== userId) throw notPostOwner;
        return post;
    }

    private paginate = async (filter: Record<string, unknown>, {page, limit}: PaginationDto) => {
        const {posts, total} = await this.postRepository.findActivePaginated(filter, page, limit);
        return {posts, page, limit, total, totalPages: Math.ceil(total / limit)};
    }
}
