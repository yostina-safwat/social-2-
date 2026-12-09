import {Socket} from "socket.io";
import {readBearerToken, verifyAccessToken} from "../auth/token";

export function socketAuth(socket: Socket, next: (err?: Error) => void): void {
    const token = socket.handshake.auth?.token ?? readBearerToken(socket.handshake.headers.authorization);
    if (typeof token !== 'string' || !token) {
        return next(new Error('authentication error'));
    }
    try {
        const payload = verifyAccessToken(token);
        socket.data.userId = payload.sub;
        socket.data.userName = payload.userName;
        next();
    } catch {
        next(new Error('authentication error'));
    }
}
