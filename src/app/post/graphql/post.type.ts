import {
    GraphQLBoolean,
    GraphQLInputObjectType,
    GraphQLInt,
    GraphQLList,
    GraphQLNonNull,
    GraphQLObjectType,
    GraphQLString
} from "graphql/type";
import {dateField, idField} from "../../../graphql/helpers";
import {GQLUserSummaryType} from "../../user/graphql/user.type";
import {resolveUserField} from "../../user/graphql/user.resolver";
import {GQLCommentPageType} from "../../comment/graphql/comment.type";
import {postCommentsResolver} from "../../comment/graphql/comment.resolver";

export const GQLPostType: GraphQLObjectType = new GraphQLObjectType({
    name: 'Post',
    fields: () => ({
        id: idField,
        content: {type: new GraphQLNonNull(GraphQLString)},
        allowsComments: {type: GraphQLBoolean},
        commentsCount: {type: GraphQLInt},
        reactionsCount: {type: GraphQLInt},
        createdAt: dateField('createdAt'),
        updatedAt: dateField('updatedAt'),
        author: {
            type: GQLUserSummaryType,
            resolve: (post: any) => resolveUserField(post.userId),
        },
        comments: {
            type: GQLCommentPageType,
            args: {page: {type: GraphQLInt}, limit: {type: GraphQLInt}},
            resolve: postCommentsResolver,
        },
    }),
});

export const GQLPostPageType = new GraphQLObjectType({
    name: 'PostPage',
    fields: {
        posts: {type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(GQLPostType)))},
        page: {type: GraphQLInt},
        limit: {type: GraphQLInt},
        total: {type: GraphQLInt},
        totalPages: {type: GraphQLInt},
    },
});

export const GQLCreatePostInput = new GraphQLInputObjectType({
    name: 'CreatePostInput',
    fields: {
        content: {type: new GraphQLNonNull(GraphQLString)},
        allowsComments: {type: GraphQLBoolean},
    },
});

export const GQLUpdatePostInput = new GraphQLInputObjectType({
    name: 'UpdatePostInput',
    fields: {
        content: {type: GraphQLString},
        allowsComments: {type: GraphQLBoolean},
    },
});
