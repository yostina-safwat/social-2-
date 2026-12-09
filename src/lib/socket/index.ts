import {Server as HttpServer} from "node:http";
import {Server} from "socket.io";
import {env} from "../config/env";
import {socketAuth} from "./socket.auth";
import {registerChatHandlers} from "../../app/message/socket/chat.handlers";

let io: Server | null = null;

export function initSocket(server: HttpServer): Server {
    io = new Server(server, {
        cors: env.corsOrigin ? {origin: env.corsOrigin.split(','), credentials: true} : {origin: '*'},
    });
    io.use(socketAuth);
    registerChatHandlers(io);
    return io;
}

export function getIO(): Server {
    if (!io) throw new Error('socket server is not initialized');
    return io;
}
