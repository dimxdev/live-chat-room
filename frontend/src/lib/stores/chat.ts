import { writable } from 'svelte/store';

export type Reaction = {
	emoji: string;
	username: string;
};

export type Message = {
	id?: number;
	username: string;
	content: string;
	createdAt: string;
	type?: 'chat' | 'system';
	reactions?: Reaction[];
};

export const messages = writable<Message[]>([]);
export const onlineUsers = writable<string[]>([]);
export const typingUsers = writable<string[]>([]);
export const connected = writable(false);
