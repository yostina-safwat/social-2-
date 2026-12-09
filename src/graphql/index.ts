import {Request} from "express";
import {createHandler} from "graphql-http/lib/use/express";
import {GraphQLBoolean, GraphQLInt, GraphQLList, GraphQLNonNull, GraphQLObjectType, GraphQLSchema, GraphQLString} from "graphql/type";
import {buildContext} from "./context";
import {
    GQLFollowResultType,
    GQLMyProfileType,
    GQLUpdateProfileInput,
    GQLUserPageType,
    GQLUserType
} from "../app/user/graphql/user.type";
import {
    followResolver,
    meResolver,
    searchUsersResolver,
    unfollowResolver,
    updateProfileResolver,
    userResolver
} from "../app/user/graphql/user.resolver";
import {GQLCreatePostInput, GQLPostPageType, GQLPostType, GQLUpdatePostInput} from "../app/post/graphql/post.type";
import {
    addPostResolver,
    deletePostResolver,
    feedResolver,
    postResolver,
    updatePostResolver,
    userPostsResolver
} from "../app/post/graphql/post.resolver";
import {
    GQLCommentPageType,
    GQLCommentType,
    GQLCreateCommentInput,
    GQLUpdateCommentInput
} from "../app/comment/graphql/comment.type";
import {
    addCommentResolver,
    commentResolver,
    commentsResolver,
    deleteCommentResolver,
    updateCommentResolver
} from "../app/comment/graphql/comment.resolver";
import {
    GQLNotificationPageType,
    GQLNotificationType,
    GQLSeenAllResultType,
    GQLUnseenCountType
} from "../app/notification/graphql/notification.type";
import {
    deleteNotificationResolver,
    markAllNotificationsSeenResolver,
    markNotificationSeenResolver,
    notificationsResolver,
    unseenCountResolver
} from "../app/notification/graphql/notification.resolver";
import {GQLConversationType, GQLMessagePageType} from "../app/message/graphql/message.type";
import {conversationsResolver, messageHistoryResolver} from "../app/message/graphql/message.resolver";

const page = {page: {type: GraphQLInt}, limit: {type: GraphQLInt}};
const id = {id: {type: new GraphQLNonNull(GraphQLString)}};

const query = new GraphQLObjectType({
    name: 'RootQuery',
    fields: {
        me: {type: GQLMyProfileType, resolve: meResolver},
        user: {type: GQLUserType, args: id, resolve: userResolver},
        searchUsers: {
            type: GQLUserPageType,
            args: {q: {type: new GraphQLNonNull(GraphQLString)}, ...page},
            resolve: searchUsersResolver,
        },
        feed: {type: GQLPostPageType, args: page, resolve: feedResolver},
        post: {type: GQLPostType, args: id, resolve: postResolver},
        userPosts: {
            type: GQLPostPageType,
            args: {userId: {type: new GraphQLNonNull(GraphQLString)}, ...page},
            resolve: userPostsResolver,
        },
        comment: {type: GQLCommentType, args: id, resolve: commentResolver},
        comments: {
            type: GQLCommentPageType,
            args: {postId: {type: new GraphQLNonNull(GraphQLString)}, ...page},
            resolve: commentsResolver,
        },
        notifications: {
            type: GQLNotificationPageType,
            args: {...page, unseen: {type: GraphQLBoolean}},
            resolve: notificationsResolver,
        },
        unseenNotificationsCount: {type: GQLUnseenCountType, resolve: unseenCountResolver},
        messageHistory: {
            type: GQLMessagePageType,
            args: {userId: {type: new GraphQLNonNull(GraphQLString)}, ...page},
            resolve: messageHistoryResolver,
        },
        conversations: {
            type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(GQLConversationType))),
            args: {limit: {type: GraphQLInt}},
            resolve: conversationsResolver,
        },
    },
});

const mutation = new GraphQLObjectType({
    name: 'RootMutation',
    fields: {
        updateProfile: {
            type: GQLMyProfileType,
            args: {input: {type: new GraphQLNonNull(GQLUpdateProfileInput)}},
            resolve: updateProfileResolver,
        },
        follow: {
            type: GQLFollowResultType,
            args: {userId: {type: new GraphQLNonNull(GraphQLString)}},
            resolve: followResolver,
        },
        unfollow: {
            type: GraphQLBoolean,
            args: {userId: {type: new GraphQLNonNull(GraphQLString)}},
            resolve: unfollowResolver,
        },
        addPost: {
            type: GQLPostType,
            args: {input: {type: new GraphQLNonNull(GQLCreatePostInput)}},
            resolve: addPostResolver,
        },
        updatePost: {
            type: GQLPostType,
            args: {...id, input: {type: new GraphQLNonNull(GQLUpdatePostInput)}},
            resolve: updatePostResolver,
        },
        deletePost: {type: GraphQLBoolean, args: id, resolve: deletePostResolver},
        addComment: {
            type: GQLCommentType,
            args: {input: {type: new GraphQLNonNull(GQLCreateCommentInput)}},
            resolve: addCommentResolver,
        },
        updateComment: {
            type: GQLCommentType,
            args: {...id, input: {type: new GraphQLNonNull(GQLUpdateCommentInput)}},
            resolve: updateCommentResolver,
        },
        deleteComment: {type: GraphQLBoolean, args: id, resolve: deleteCommentResolver},
        markNotificationSeen: {type: GQLNotificationType, args: id, resolve: markNotificationSeenResolver},
        markAllNotificationsSeen: {type: GQLSeenAllResultType, resolve: markAllNotificationsSeenResolver},
        deleteNotification: {type: GraphQLBoolean, args: id, resolve: deleteNotificationResolver},
    },
});

export const schema = new GraphQLSchema({query, mutation});

export const GQLHandler = createHandler({
    schema,
    context: req => buildContext(req.raw as Request),
});
