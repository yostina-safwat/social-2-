import {z} from "zod";
import container from "../../../lib/di/container";
import {TOKENS} from "../../../lib/di/tokens";
import {UserService} from "../service/user.service";
import {FollowService} from "../../follow/service/follow.service";
import {UserRepository} from "../repository/user.repository";
import {parseInput, protectedResolver} from "../../../graphql/helpers";
import {objectIdSchema, paginationQuerySchema} from "../../../lib/validation/common";
import {searchQuerySchema, updateProfileSchema} from "../validation/user.validation";

const userService = () => container.resolve<UserService>(TOKENS.UserService);
const followService = () => container.resolve<FollowService>(TOKENS.FollowService);

export const meResolver = protectedResolver(async (userId) => userService().getMyProfile(userId));

export const userResolver = protectedResolver(async (viewerId, args: { id: string }) => {
    const {id} = parseInput(z.object({id: objectIdSchema}), args);
    return userService().getUserProfile(viewerId, id);
});

export const searchUsersResolver = protectedResolver(async (viewerId, args: { q: string; page?: number; limit?: number }) => {
    const {q, ...pagination} = parseInput(searchQuerySchema, args);
    return userService().searchUsers(viewerId, q, pagination);
});

export const updateProfileResolver = protectedResolver(async (userId, args: { input: unknown }) => {
    const dto = parseInput(updateProfileSchema, args.input);
    return userService().updateProfile(userId, dto);
});

export const followResolver = protectedResolver(async (userId, args: { userId: string }) => {
    const parsed = parseInput(z.object({userId: objectIdSchema}), args);
    return followService().follow(userId, parsed.userId);
});

export const unfollowResolver = protectedResolver(async (userId, args: { userId: string }) => {
    const parsed = parseInput(z.object({userId: objectIdSchema}), args);
    await followService().unfollow(userId, parsed.userId);
    return true;
});

export async function resolveUserField(reference: any) {
    if (reference?.userName) return reference;
    const id = (reference?._id ?? reference)?.toString();
    if (!id) return null;
    const userRepository = container.resolve<UserRepository>(TOKENS.UserRepository);
    const [user] = await userRepository.findPublicByIds([id]);
    return user ?? null;
}

export {paginationQuerySchema};
