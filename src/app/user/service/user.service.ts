import {inject, injectable} from "tsyringe";
import {TOKENS} from "../../../lib/di/tokens";
import {ICloudProvider} from "../../../pkg/cloud/cloud.interface";
import {UserRepository} from "../repository/user.repository";
import {FollowRepository} from "../../follow/repository/follow.repository";
import {FollowStatus} from "../../follow/interface/follow.interface";
import {AppError} from "../../../lib/error/error";
import {passwordNotSet, samePassword, userNotExist} from "../errors";
import {invalidPassword} from "../../auth/errors";
import {Provider} from "../../auth/enum";
import {comparePassword, hashPassword} from "../../auth/utils";
import {PaginationDto} from "../../../lib/validation/common";
import {ChangePasswordDto, PresignedUrlDto, UpdateProfileDto, UpdateSettingsDto} from "../dto/user.dto";

export type FollowState = 'self' | 'following' | 'pending' | 'none';

@injectable()
export class UserService {
    constructor(
        @inject(TOKENS.UserRepository) private readonly userRepository: UserRepository,
        @inject(TOKENS.FollowRepository) private readonly followRepository: FollowRepository,
        @inject(TOKENS.CloudProvider) private readonly cloudProvider: ICloudProvider
    ) {
    }

    getMyProfile = async (userId: string) => {
        const user = await this.userRepository.findActiveById(userId);
        if (!user) throw userNotExist;
        const [followersCount, followingCount] = await Promise.all([
            this.followRepository.countFollowers(userId),
            this.followRepository.countFollowing(userId),
        ]);
        return {...user.toJSON(), followersCount, followingCount};
    }

    updateProfile = async (userId: string, dto: UpdateProfileDto) => {
        const user = await this.userRepository.update(
            {_id: userId, isDeleted: false},
            {$set: dto},
            {new: true, runValidators: true}
        );
        if (!user) throw userNotExist;
        return user.toJSON();
    }

    updateSettings = async (userId: string, dto: UpdateSettingsDto) => {
        const user = await this.userRepository.update(
            {_id: userId, isDeleted: false},
            {$set: {isPrivate: dto.isPrivate}},
            {new: true}
        );
        if (!user) throw userNotExist;
        if (!dto.isPrivate) {
            await this.followRepository.acceptAllPending(userId);
        }
        return {isPrivate: user.isPrivate};
    }

    changePassword = async (userId: string, dto: ChangePasswordDto): Promise<void> => {
        const user = await this.userRepository.findActiveById(userId);
        if (!user) throw userNotExist;
        if (user.provider !== Provider.LOCAL || !user.password) throw passwordNotSet;
        if (!(await comparePassword(dto.currentPassword, user.password))) throw invalidPassword;
        if (dto.currentPassword === dto.newPassword) throw samePassword;
        const password = await hashPassword(dto.newPassword);
        await this.userRepository.update({_id: userId}, {$set: {password}});
    }

    getUserProfile = async (viewerId: string, targetId: string) => {
        const target = await this.userRepository.findActiveById(targetId);
        if (!target) throw userNotExist;

        const followState = await this.getFollowState(viewerId, targetId);
        const [followersCount, followingCount] = await Promise.all([
            this.followRepository.countFollowers(targetId),
            this.followRepository.countFollowing(targetId),
        ]);
        const canViewContent = !target.isPrivate || followState === 'self' || followState === 'following';

        const profile = {
            _id: target._id,
            userName: target.userName,
            profilePicturePath: target.profilePicturePath,
            isPrivate: !!target.isPrivate,
            followState,
            followersCount,
            followingCount,
            canViewContent,
        };
        return canViewContent ? {...profile, bio: target.bio, createdAt: (target as any).createdAt} : profile;
    }

    searchUsers = async (viewerId: string, query: string, {page, limit}: PaginationDto) => {
        const {users, total} = await this.userRepository.searchByName(query, viewerId, page, limit);
        return {users, page, limit, total, totalPages: Math.ceil(total / limit)};
    }

    uploadProfilePicture = async (file: Express.Multer.File, userId: string): Promise<void> => {
        const user = await this.userRepository.getOne({_id: userId});
        if (!user) throw userNotExist;
        if (user.profilePicturePath) {
            await this.cloudProvider.deleteFile(user.profilePicturePath);
        }
        const key = await this.cloudProvider.uploadFile(file, `users/${userId}`);
        await this.userRepository.update({_id: userId}, {profilePicturePath: key});
    }

    generatePresignedUrl = async (dto: PresignedUrlDto, userId: string): Promise<string> => {
        const user = await this.userRepository.getOne({_id: userId});
        if (!user) throw userNotExist;
        return this.cloudProvider.generatePresignedUrl(
            {mimetype: dto.contentType, originalname: dto.fileName},
            `users/${userId}`
        );
    }

    deleteProfilePicture = async (userId: string): Promise<void> => {
        const user = await this.userRepository.getOne({_id: userId});
        if (!user?.profilePicturePath) {
            throw new AppError('Profile Pic not found', 404);
        }
        await this.cloudProvider.deleteFile(user.profilePicturePath);
        await this.userRepository.update({_id: userId}, {$unset: {profilePicturePath: 1}});
    }

    private getFollowState = async (viewerId: string, targetId: string): Promise<FollowState> => {
        if (viewerId === targetId) return 'self';
        const relation = await this.followRepository.findRelation(viewerId, targetId);
        if (!relation) return 'none';
        return relation.status === FollowStatus.ACCEPTED ? 'following' : 'pending';
    }
}
