import { Elysia, t } from 'elysia';
import { db } from '../db';
import { rooms, messages, reactions } from '../db/schema';
import { eq, asc, desc, inArray } from 'drizzle-orm';
import { getOnlineCount } from '../ws/chat';

export const roomRoutes = new Elysia({ prefix: '/rooms' })
	.post(
		'/',
		async ({ body }) => {
			const existing = await db.query.rooms.findFirst({
				where: eq(rooms.name, body.name),
			});
			if (existing) return existing;

			const result = await db.insert(rooms).values({ name: body.name }).returning();
			return result[0];
		},
		{
			body: t.Object({
				name: t.String({ minLength: 1 }),
			}),
		}
	)
	.get(
		'/:name',
		async ({ params, set }) => {
			const room = await db.query.rooms.findFirst({
				where: eq(rooms.name, params.name),
			});
			if (!room) {
				set.status = 404;
				return { error: 'Room not found' };
			}
			return room;
		},
		{
			params: t.Object({
				name: t.String(),
			}),
		}
	)
	.get(
		'/:name/messages',
		async ({ params, set }) => {
			const room = await db.query.rooms.findFirst({
				where: eq(rooms.name, params.name),
			});
			if (!room) {
				set.status = 404;
				return { error: 'Room not found' };
			}

			const msgs = await db.query.messages.findMany({
				where: eq(messages.roomId, room.id),
				orderBy: [asc(messages.createdAt)],
				limit: 100,
			});

			const msgIds = msgs.map((m) => m.id);
			const allReactions = msgIds.length > 0
				? await db.query.reactions.findMany({
						where: inArray(reactions.messageId, msgIds),
					})
				: [];

			return msgs.map((m) => ({
				...m,
				reactions: allReactions.filter((r) => r.messageId === m.id),
			}));
		},
		{
			params: t.Object({
				name: t.String(),
			}),
		}
	);
