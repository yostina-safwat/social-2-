import 'reflect-metadata';
import http from "node:http";
import {createApp} from "./app";
import {connectDB, disconnectDB} from "./lib/db/connection";
import {env} from "./lib/config/env";
import {initSocket} from "./lib/socket";

const app = createApp();

const server = http.createServer(app);
const io = initSocket(server);

async function shutdown(signal: string): Promise<void> {
    console.log(`${signal} received, shutting down`);
    io.close(async () => {
        await disconnectDB();
        process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
}

async function start(): Promise<void> {
    try {
        await connectDB();
    } catch (error) {
        console.log('fail to connect to DB', error);
        process.exit(1);
    }
    server.listen(env.port, () => console.log(`Server is running on port ${env.port}`));
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('unhandledRejection', (reason) => console.log('unhandled rejection', reason));

start();
