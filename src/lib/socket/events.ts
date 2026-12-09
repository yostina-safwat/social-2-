export const SocketEvents = {
    CONNECTION: 'connection',
    DISCONNECT: 'disconnect',
    SEND_MESSAGE: 'send_message',
    NEW_MESSAGE: 'new_message',
    TYPING: 'typing',
    USER_TYPING: 'user_typing',
    USER_ONLINE: 'user_online',
    USER_OFFLINE: 'user_offline',
    ONLINE_USERS: 'online_users',
} as const;

export const userRoom = (userId: string): string => `user:${userId}`;
