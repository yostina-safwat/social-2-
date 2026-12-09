import {GraphQLInt, GraphQLList, GraphQLNonNull, GraphQLObjectType, GraphQLString} from "graphql/type";
import {dateField, idField, idOf} from "../../../graphql/helpers";
import {GQLUserSummaryType} from "../../user/graphql/user.type";
import {resolveUserField} from "../../user/graphql/user.resolver";

export const GQLMessageType: GraphQLObjectType = new GraphQLObjectType({
    name: 'Message',
    fields: () => ({
        id: idField,
        senderId: {type: new GraphQLNonNull(GraphQLString), resolve: (message: any) => idOf(message.senderId)},
        receiverId: {type: new GraphQLNonNull(GraphQLString), resolve: (message: any) => idOf(message.receiverId)},
        content: {type: new GraphQLNonNull(GraphQLString)},
        createdAt: dateField('createdAt'),
        sender: {
            type: GQLUserSummaryType,
            resolve: (message: any) => resolveUserField(message.senderId),
        },
    }),
});

export const GQLMessagePageType = new GraphQLObjectType({
    name: 'MessagePage',
    fields: {
        messages: {type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(GQLMessageType)))},
        page: {type: GraphQLInt},
        limit: {type: GraphQLInt},
        total: {type: GraphQLInt},
        totalPages: {type: GraphQLInt},
    },
});

export const GQLConversationType = new GraphQLObjectType({
    name: 'Conversation',
    fields: {
        user: {type: new GraphQLNonNull(GQLUserSummaryType)},
        lastMessage: {type: new GraphQLNonNull(GQLMessageType)},
    },
});
