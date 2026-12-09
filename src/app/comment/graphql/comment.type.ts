import {
    GraphQLInputObjectType,
    GraphQLInt,
    GraphQLList,
    GraphQLNonNull,
    GraphQLObjectType,
    GraphQLString
} from "graphql/type";
import {dateField, idField, idOf} from "../../../graphql/helpers";
import {GQLUserSummaryType} from "../../user/graphql/user.type";
import {resolveUserField} from "../../user/graphql/user.resolver";
import {commentRepliesResolver} from "./comment.resolver";

export const GQLCommentType: GraphQLObjectType = new GraphQLObjectType({
    name: 'Comment',
    fields: () => ({
        id: idField,
        content: {type: new GraphQLNonNull(GraphQLString)},
        postId: {type: GraphQLString, resolve: (comment: any) => idOf(comment.postId)},
        parentId: {type: GraphQLString, resolve: (comment: any) => (comment.parentId ? idOf(comment.parentId) : null)},
        reactionsCount: {type: GraphQLInt},
        createdAt: dateField('createdAt'),
        updatedAt: dateField('updatedAt'),
        author: {
            type: GQLUserSummaryType,
            resolve: (comment: any) => resolveUserField(comment.userId),
        },
        replies: {
            type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(GQLCommentType))),
            resolve: commentRepliesResolver,
        },
    }),
});

export const GQLCommentPageType = new GraphQLObjectType({
    name: 'CommentPage',
    fields: () => ({
        comments: {type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(GQLCommentType)))},
        page: {type: GraphQLInt},
        limit: {type: GraphQLInt},
        total: {type: GraphQLInt},
        totalPages: {type: GraphQLInt},
    }),
});

export const GQLCreateCommentInput = new GraphQLInputObjectType({
    name: 'CreateCommentInput',
    fields: {
        postId: {type: new GraphQLNonNull(GraphQLString)},
        content: {type: new GraphQLNonNull(GraphQLString)},
        parentId: {type: GraphQLString},
    },
});

export const GQLUpdateCommentInput = new GraphQLInputObjectType({
    name: 'UpdateCommentInput',
    fields: {
        content: {type: new GraphQLNonNull(GraphQLString)},
    },
});
