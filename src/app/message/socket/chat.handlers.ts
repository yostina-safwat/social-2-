import {Server, Socket} from "socket.io";
import container from "../../../lib/di/container";
import {TOKENS} from "../../../lib/di/tokens";
import {SocketEvents, userRoom} from "../../../lib/socket/events";
import {MessageService} from "../service/message.service";
import {FollowRepository} from "../../follow/repository/follow.repository";
import {sendMessageSchema, typingSchema} from "../validation/message.validation";
import {mapKnownError} from "../../../lib/error/error-handler";

type Ack = (response: { success: boolean; message?: string; data?: unknown }) => void;

const connections = new Map<string, Set<string>>();

function reply(ack: unknown, response: { success: boolean; message?: string; data?: unknown }): void {
    if (typeof ack === 'function') (ack as Ack)(response);
}

function failure(error: unknown): { success: false; message: string } {
    const known = mapKnownError(error);
    if (!known) console.log(error);
    return {success: false, message: known?.message ?? 'Something went wrong'};
}

async function getContactIds(userId: string): Promise<string[]> {
    const followRepository = container.resolve<FollowRepository>(TOKENS.FollowRepository);
    const [following, followers] = await Promise.all([
        followRepository.getFollowingIds(userId),
        followRepository.getFollowerIds(userId),
    ]);
    return [...new Set([...following, ...followers])];
}

async function announce(io: Server, userId: string, event: string): Promise<void> {
    try {
        const contacts = await getContactIds(userId);
        for (const contactId of contacts) {
            io.to(userRoom(contactId)).emit(event, {userId});
        }
    } catch (error) {
        console.log('failed to announce presence', error);
    }
}

async function sendOnlineContacts(socket: Socket, userId: string): Promise<void> {
    try {
        const contacts = await getContactIds(userId);
        const online = contacts.filter(contactId => connections.has(contactId));
        socket.emit(SocketEvents.ONLINE_USERS, {userIds: online});
    } catch (error) {
        console.log('failed to load online contacts', error);
    }
}

export function registerChatHandlers(io: Server): void {
    const messageService = () => container.resolve<MessageService>(TOKENS.MessageService);

    io.on(SocketEvents.CONNECTION, (socket: Socket) => {
        const userId: string = socket.data.userId;
        socket.join(userRoom(userId));

        const sockets = connections.get(userId) ?? new Set<string>();
        const isFirstConnection = sockets.size === 0;
        sockets.add(socket.id);
        connections.set(userId, sockets);

        if (isFirstConnection) void announce(io, userId, SocketEvents.USER_ONLINE);
        void sendOnlineContacts(socket, userId);

        socket.on(SocketEvents.SEND_MESSAGE, async (payload: unknown, ack?: unknown) => {
            try {
                const parsed = sendMessageSchema.safeParse(payload);
                if (!parsed.success) {
                    return reply(ack, {success: false, message: parsed.error.issues.map(issue => issue.message).join(', ')});
                }
                const message = await messageService().sendMessage(userId, parsed.data);
                const data = {
                    id: message._id.toString(),
                    senderId: userId,
                    receiverId: parsed.data.receiverId,
                    content: message.content,
                    createdAt: message.createdAt,
                };
                io.to(userRoom(parsed.data.receiverId)).emit(SocketEvents.NEW_MESSAGE, data);
                reply(ack, {success: true, data});
            } catch (error) {
                reply(ack, failure(error));
            }
        });

        socket.on(SocketEvents.TYPING, (payload: unknown) => {
            const parsed = typingSchema.safeParse(payload);
            if (!parsed.success || parsed.data.receiverId === userId) return;
            io.to(userRoom(parsed.data.receiverId)).emit(SocketEvents.USER_TYPING, {
                userId,
                isTyping: parsed.data.isTyping ?? true,
            });
        });

        socket.on(SocketEvents.DISCONNECT, () => {
            const current = connections.get(userId);
            current?.delete(socket.id);
            if (current && current.size === 0) {
                connections.delete(userId);
                void announce(io, userId, SocketEvents.USER_OFFLINE);
            }
        });
    });
}
