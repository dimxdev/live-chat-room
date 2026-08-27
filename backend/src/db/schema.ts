import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

export const rooms = sqliteTable('rooms', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	name: text('name').notNull().unique(),
	createdAt: text('created_at').notNull().default(sql`(datetime('now'))`),
	lastActivity: text('last_activity').notNull().default(sql`(datetime('now'))`),
});

export const messages = sqliteTable('messages', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	roomId: integer('room_id').notNull().references(() => rooms.id),
	senderName: text('sender_name').notNull(),
	content: text('content').notNull(),
	createdAt: text('created_at').notNull().default(sql`(datetime('now'))`),
});

export const reactions = sqliteTable('reactions', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	messageId: integer('message_id').notNull().references(() => messages.id),
	emoji: text('emoji').notNull(),
	username: text('username').notNull(),
	createdAt: text('created_at').notNull().default(sql`(datetime('now'))`),
});
