import {injectable} from "tsyringe";
import {QueryFilter} from "mongoose";
import {AbstractRepository} from "../../../lib/db/abstract.repository";
import {INotification} from "../interface/notification.interface";
import {Notification, NotificationDocument} from "../model/notification.model";

const senderPopulate = {path: 'senderId', select: 'userName profilePicturePath'};

@injectable()
export class NotificationRepository extends AbstractRepository<INotification> {
    constructor() {
        super(Notification);
    }

    async findPaginated(filter: QueryFilter<INotification>, page: number, limit: number): Promise<{ items: NotificationDocument[]; total: number }> {
        const [items, total] = await Promise.all([
            this.getMany(filter, {sort: {createdAt: -1}, skip: (page - 1) * limit, limit, populate: senderPopulate}),
            this.count(filter),
        ]);
        return {items, total};
    }
}
