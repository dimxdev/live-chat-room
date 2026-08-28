import { Elysia, t } from 'elysia';
import { db } from '../db';
import { rooms, messages, reactions } from '../db/schema';
import { eq, and } from 'drizzle-orm';

let connectionId = 0;

type Connection = {
	id: number;
	username: string;
	ws: any;
};

const roomConnections = new Map<string, Connection[]>();
const typingUsers = new Map<string, Set<string>>();
const wsConnId = new WeakMap<object, number>();

function broadcast(room: string, message: object, excludeId?: number) {
	const conns = roomConnections.get(room);
	if (!conns) return;
	const payload = JSON.stringify(message);
	for (const conn of conns) {
		if (conn.id !== excludeId) {
			conn.ws.send(payload);
		}
	}
}

export function getOnlineUsers(room: string): string[] {
	const conns = roomConnections.get(room);
	if (!conns) return [];
	const unique = new Set(conns.map((c) => c.username));
	return Array.from(unique);
}

export function getOnlineCount(room: string): number {
	return getOnlineUsers(room).length;
}

export const chatWs = new Elysia()
	.ws('/ws/chat', {
		body: t.Any(),
		query: t.Object({
			username: t.String(),
			room: t.String(),
		}),
		open(ws) {
			const { username, room } = ws.data.query;
			const connId = ++connectionId;
			wsConnId.set(ws, connId);

			if (!roomConnections.has(room)) {
				roomConnections.set(room, []);
			}
			roomConnections.get(room)!.push({ id: connId, username, ws });

			if (!typingUsers.has(room)) {
				typingUsers.set(room, new Set());
			}

			broadcast(room, {
				type: 'user_joined',
				username,
				onlineUsers: getOnlineUsers(room),
			}, connId);

			ws.send(JSON.stringify({
				type: 'connected',
				onlineUsers: getOnlineUsers(room),
			}));
		},
		async message(ws, data) {
			const { username, room } = ws.data.query;
			const connId = wsConnId.get(ws) ?? -1;

			if (data.type === 'chat' && data.content) {
				const now = new Date().toISOString();

				const roomRecord = await db.query.rooms.findFirst({
					where: eq(rooms.name, room),
				});

				let messageId: number | undefined;
				if (roomRecord) {
					await db.update(rooms).set({ lastActivity: now }).where(eq(rooms.id, roomRecord.id));
					const result = await db.insert(messages).values({
						roomId: roomRecord.id,
						senderName: username,
						content: data.content,
						createdAt: now,
					}).returning();
					messageId = result[0]?.id;
				}

				ws.send(JSON.stringify({
					type: 'chat_ack',
					messageId,
					createdAt: now,
				}));

				broadcast(room, {
					type: 'chat',
					messageId,
					username,
					content: data.content,
					createdAt: now,
				}, connId);

				typingUsers.get(room)?.delete(username);
				broadcast(room, {
					type: 'typing_update',
					typingUsers: Array.from(typingUsers.get(room) || []),
				});
			}

			if (data.type === 'react' && data.messageId && data.emoji) {
				const existing = await db.query.reactions.findFirst({
					where: and(
						eq(reactions.messageId, data.messageId),
						eq(reactions.emoji, data.emoji),
						eq(reactions.username, username),
					),
				});

				if (!existing) {
					await db.insert(reactions).values({
						messageId: data.messageId,
						emoji: data.emoji,
						username,
					});
				}

				const msgReactions = await db.query.reactions.findMany({
					where: eq(reactions.messageId, data.messageId),
				});

				broadcast(room, {
					type: 'reaction_update',
					messageId: data.messageId,
					reactions: msgReactions,
				});
			}

			if (data.type === 'unreact' && data.messageId && data.emoji) {
				await db.delete(reactions).where(
					and(
						eq(reactions.messageId, data.messageId),
						eq(reactions.emoji, data.emoji),
						eq(reactions.username, username),
					),
				);

				const msgReactions = await db.query.reactions.findMany({
					where: eq(reactions.messageId, data.messageId),
				});

				broadcast(room, {
					type: 'reaction_update',
					messageId: data.messageId,
					reactions: msgReactions,
				});
			}

			if (data.type === 'typing_start') {
				typingUsers.get(room)?.add(username);
				broadcast(room, {
					type: 'typing_update',
					typingUsers: Array.from(typingUsers.get(room) || []),
				}, connId);
			}

			if (data.type === 'typing_stop') {
				typingUsers.get(room)?.delete(username);
				broadcast(room, {
					type: 'typing_update',
					typingUsers: Array.from(typingUsers.get(room) || []),
				}, connId);
			}
		},
		close(ws) {
			const { username, room } = ws.data.query;
			const connId = wsConnId.get(ws) ?? -1;

			const conns = roomConnections.get(room);
			if (conns) {
				const idx = conns.findIndex((c) => c.id === connId);
				if (idx !== -1) conns.splice(idx, 1);
				if (conns.length === 0) {
					roomConnections.delete(room);
					typingUsers.delete(room);
				}
			}

			typingUsers.get(room)?.delete(username);

			broadcast(room, {
				type: 'user_left',
				username,
				onlineUsers: getOnlineUsers(room),
			});
		},
	});
