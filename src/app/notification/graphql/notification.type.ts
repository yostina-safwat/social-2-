import {
    GraphQLBoolean,
    GraphQLInt,
    GraphQLList,
    GraphQLNonNull,
    GraphQLObjectType,
    GraphQLString
} from "graphql/type";
import {dateField, idField, idOf} from "../../../graphql/helpers";
import {GQLUserSummaryType} from "../../user/graphql/user.type";
import {resolveUserField} from "../../user/graphql/user.resolver";

export const GQLNotificationType = new GraphQLObjectType({
    name: 'Notification',
    fields: {
        id: idField,
        type: {type: new GraphQLNonNull(GraphQLString)},
        targetId: {type: GraphQLString, resolve: (notification: any) => idOf(notification.targetId)},
        postId: {type: GraphQLString, resolve: (notification: any) => (notification.postId ? idOf(notification.postId) : null)},
        isSeen: {type: GraphQLBoolean},
        createdAt: dateField('createdAt'),
        sender: {
            type: GQLUserSummaryType,
            resolve: (notification: any) => resolveUserField(notification.senderId),
        },
    },
});

export const GQLNotificationPageType = new GraphQLObjectType({
    name: 'NotificationPage',
    fields: {
        notifications: {type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(GQLNotificationType)))},
        page: {type: GraphQLInt},
        limit: {type: GraphQLInt},
        total: {type: GraphQLInt},
        totalPages: {type: GraphQLInt},
    },
});

export const GQLUnseenCountType = new GraphQLObjectType({
    name: 'UnseenCount',
    fields: {
        count: {type: new GraphQLNonNull(GraphQLInt)},
    },
});

export const GQLSeenAllResultType = new GraphQLObjectType({
    name: 'SeenAllResult',
    fields: {
        updated: {type: new GraphQLNonNull(GraphQLInt)},
    },
});
