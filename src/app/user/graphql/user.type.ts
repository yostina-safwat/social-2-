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

export const GQLUserSummaryType = new GraphQLObjectType({
    name: 'UserSummary',
    fields: {
        id: idField,
        userName: {type: new GraphQLNonNull(GraphQLString)},
        bio: {type: GraphQLString},
        profilePicturePath: {type: GraphQLString},
        isPrivate: {type: GraphQLBoolean},
    },
});

export const GQLUserType = new GraphQLObjectType({
    name: 'User',
    fields: {
        id: idField,
        userName: {type: new GraphQLNonNull(GraphQLString)},
        bio: {type: GraphQLString},
        profilePicturePath: {type: GraphQLString},
        isPrivate: {type: GraphQLBoolean},
        followState: {type: GraphQLString},
        canViewContent: {type: GraphQLBoolean},
        followersCount: {type: GraphQLInt},
        followingCount: {type: GraphQLInt},
        createdAt: dateField('createdAt'),
    },
});

export const GQLMyProfileType = new GraphQLObjectType({
    name: 'MyProfile',
    fields: {
        id: idField,
        userName: {type: new GraphQLNonNull(GraphQLString)},
        email: {type: GraphQLString},
        phoneNumber: {type: GraphQLString},
        gender: {type: GraphQLInt},
        bio: {type: GraphQLString},
        profilePicturePath: {type: GraphQLString},
        isPrivate: {type: GraphQLBoolean},
        isVerified: {type: GraphQLBoolean},
        followersCount: {type: GraphQLInt},
        followingCount: {type: GraphQLInt},
        createdAt: dateField('createdAt'),
    },
});

export const GQLUserPageType = new GraphQLObjectType({
    name: 'UserPage',
    fields: {
        users: {type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(GQLUserSummaryType)))},
        page: {type: GraphQLInt},
        limit: {type: GraphQLInt},
        total: {type: GraphQLInt},
        totalPages: {type: GraphQLInt},
    },
});

export const GQLFollowResultType = new GraphQLObjectType({
    name: 'FollowResult',
    fields: {
        status: {type: new GraphQLNonNull(GraphQLString)},
    },
});

export const GQLUpdateProfileInput = new GraphQLInputObjectType({
    name: 'UpdateProfileInput',
    fields: {
        userName: {type: GraphQLString},
        phoneNumber: {type: GraphQLString},
        gender: {type: GraphQLInt},
        bio: {type: GraphQLString},
    },
});
