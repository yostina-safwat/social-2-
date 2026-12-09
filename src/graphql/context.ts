import {GraphQLError} from "graphql";
import {Request} from "express";
import {readBearerToken, verifyAccessToken} from "../lib/auth/token";
import {graphQLError, toGraphQLError} from "./errors";

export type GraphQLContext = {
    userId?: string;
    userName?: string;
    authError?: GraphQLError;
};

export function buildContext(req: Request): GraphQLContext {
    const token = req.cookies?.access_token ?? readBearerToken(req.headers.authorization);
    if (!token) return {};
    try {
        const payload = verifyAccessToken(token);
        return {userId: payload.sub, userName: payload.userName};
    } catch (error) {
        return {authError: toGraphQLError(error)};
    }
}

export function requireAuth(context: GraphQLContext): string {
    if (context.authError) throw context.authError;
    if (!context.userId) throw graphQLError('Authentication required', 401);
    return context.userId;
}
