import { Elysia } from 'elysia';
import { cors } from '@elysiajs/cors';
import { db } from './db';
import { rooms, messages, reactions } from './db/schema';
import { desc, eq, lt, inArray } from 'drizzle-orm';
import { roomRoutes } from './routes/rooms';
import { chatWs, getOnlineCount } from './ws/chat';

const app = new Elysia()
	.use(cors())
	.get('/', () => ({ message: 'ChatNgobrol API is running 🎈' }))
	.get('/api/rooms', async () => {
		const allRooms = await db.query.rooms.findMany({
			orderBy: [desc(rooms.createdAt)],
		});
		return allRooms.map((r) => ({
			...r,
			onlineCount: getOnlineCount(r.name),
		}));
	})
	.use(roomRoutes)
	.use(chatWs)
	.listen(3001);

console.log(`🎈 ChatNgobrol backend running at http://localhost:${app.server?.port}`);

const EXPIRE_MINUTES = 30;
setInterval(async () => {
	const cutoff = new Date(Date.now() - EXPIRE_MINUTES * 60 * 1000).toISOString();
	const expiredRooms = await db.query.rooms.findMany({
		where: lt(rooms.lastActivity, cutoff),
	});

	for (const room of expiredRooms) {
		if (getOnlineCount(room.name) > 0) continue;

		const roomMsgs = await db.query.messages.findMany({
			where: eq(messages.roomId, room.id),
		});
		const msgIds = roomMsgs.map((m) => m.id);
		if (msgIds.length > 0) {
			await db.delete(reactions).where(inArray(reactions.messageId, msgIds));
		}
		await db.delete(messages).where(eq(messages.roomId, room.id));
		await db.delete(rooms).where(eq(rooms.id, room.id));
		console.log(`🗑️ Room "${room.name}" expired and deleted`);
	}
}, 5 * 60 * 1000);
