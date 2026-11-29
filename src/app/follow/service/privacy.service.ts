import {inject, injectable} from "tsyringe";
import {TOKENS} from "../../../lib/di/tokens";
import {UserRepository} from "../../user/repository/user.repository";
import {FollowRepository} from "../repository/follow.repository";
import {FollowStatus} from "../interface/follow.interface";
import {userNotExist} from "../../user/errors";
import {privateAccount} from "../errors";

@injectable()
export class PrivacyService {
    constructor(
        @inject(TOKENS.UserRepository) private readonly userRepository: UserRepository,
        @inject(TOKENS.FollowRepository) private readonly followRepository: FollowRepository
    ) {
    }

    canViewContent = async (viewerId: string, ownerId: string): Promise<boolean> => {
        if (viewerId === ownerId) return true;
        const owner = await this.userRepository.findActiveById(ownerId);
        if (!owner) throw userNotExist;
        if (!owner.isPrivate) return true;
        const relation = await this.followRepository.findRelation(viewerId, ownerId);
        return relation?.status === FollowStatus.ACCEPTED;
    }

    assertCanViewContent = async (viewerId: string, ownerId: string): Promise<void> => {
        if (!(await this.canViewContent(viewerId, ownerId))) throw privateAccount;
    }
}
