import {GraphQLFieldConfig, GraphQLFieldConfigArgumentMap, GraphQLID, GraphQLNonNull, GraphQLString} from "graphql/type";
import {ZodType} from "zod";
import {GraphQLContext, requireAuth} from "./context";
import {graphQLError, toGraphQLError} from "./errors";

export function parseInput<T>(schema: ZodType<T>, data: unknown): T {
    const result = schema.safeParse(data ?? {});
    if (!result.success) {
        const message = result.error.issues
            .map(issue => `${issue.path.join('.') || 'input'}: ${issue.message}`)
            .join(', ');
        throw graphQLError(message, 400);
    }
    return result.data;
}

export function protectedResolver<A, R>(handler: (userId: string, args: A, parent: any) => Promise<R> | R) {
    return async (parent: any, args: A, context: GraphQLContext): Promise<R> => {
        try {
            return await handler(requireAuth(context), args, parent);
        } catch (error) {
            throw toGraphQLError(error);
        }
    };
}

export function publicResolver<A, R>(handler: (args: A, parent: any) => Promise<R> | R) {
    return async (parent: any, args: A): Promise<R> => {
        try {
            return await handler(args, parent);
        } catch (error) {
            throw toGraphQLError(error);
        }
    };
}

export const idOf = (source: any): string | null => {
    const value = source?._id ?? source?.id ?? source;
    return value ? value.toString() : null;
};

export const idField: GraphQLFieldConfig<any, any> = {
    type: new GraphQLNonNull(GraphQLID),
    resolve: source => idOf(source),
};

export const dateField = (name: string): GraphQLFieldConfig<any, any> => ({
    type: GraphQLString,
    resolve: source => (source?.[name] ? new Date(source[name]).toISOString() : null),
});

export const paginationArgs = (types: { int: any }): GraphQLFieldConfigArgumentMap => ({
    page: {type: types.int},
    limit: {type: types.int},
});
