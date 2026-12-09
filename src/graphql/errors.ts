import {GraphQLError} from "graphql";
import {mapKnownError} from "../lib/error/error-handler";

const CODES: Record<number, string> = {
    400: 'BAD_USER_INPUT',
    401: 'UNAUTHENTICATED',
    403: 'FORBIDDEN',
    404: 'NOT_FOUND',
    409: 'CONFLICT',
    413: 'BAD_USER_INPUT',
};

export function graphQLError(message: string, statusCode: number): GraphQLError {
    return new GraphQLError(message, {
        extensions: {code: CODES[statusCode] ?? 'INTERNAL_SERVER_ERROR', statusCode},
    });
}

export function toGraphQLError(error: unknown): GraphQLError {
    if (error instanceof GraphQLError) return error;
    const known = mapKnownError(error);
    if (known) return graphQLError(known.message, known.statusCode);
    console.log(error);
    return graphQLError('Something went wrong', 500);
}
