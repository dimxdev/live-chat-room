import { messages, onlineUsers, typingUsers, connected, type Message } from './chat';

let ws: WebSocket | null = null;
let typingTimeout: ReturnType<typeof setTimeout> | null = null;
let reconnectTimeout: ReturnType<typeof setTimeout> | null = null;
let currentRoom = '';
let currentUsername = '';
let pendingAckIndex: number | null = null;

export function connectToRoom(room: string, username: string) {
	currentRoom = room;
	currentUsername = username;
	if (ws) ws.close();
	if (reconnectTimeout) clearTimeout(reconnectTimeout);

	ws = new WebSocket(`ws://localhost:3001/ws/chat?room=${encodeURIComponent(room)}&username=${encodeURIComponent(username)}`);

	ws.onopen = () => {
		connected.set(true);
	};

	ws.onmessage = (event) => {
		const data = JSON.parse(event.data);

		switch (data.type) {
			case 'connected':
				onlineUsers.set(data.onlineUsers);
				break;

			case 'chat':
				if (data.username === currentUsername) break;
				messages.update((msgs) => [
					...msgs,
					{
						id: data.messageId,
						username: data.username,
						content: data.content,
						createdAt: data.createdAt,
						type: 'chat',
						reactions: [],
					},
				]);
				break;

			case 'chat_ack':
				if (pendingAckIndex !== null) {
					const idx = pendingAckIndex;
					pendingAckIndex = null;
					messages.update((msgs) => {
						const updated = [...msgs];
						if (updated[idx]) {
							updated[idx] = { ...updated[idx], id: data.messageId };
						}
						return updated;
					});
				}
				break;

			case 'reaction_update':
				messages.update((msgs) =>
					msgs.map((m) =>
						m.id === data.messageId
							? { ...m, reactions: data.reactions.map((r: any) => ({ emoji: r.emoji, username: r.username })) }
							: m
					)
				);
				break;

			case 'user_joined':
				onlineUsers.set(data.onlineUsers);
				messages.update((msgs) => [
					...msgs,
					{
						username: data.username,
						content: `${data.username} bergabung ke room`,
						createdAt: new Date().toISOString(),
						type: 'system',
					},
				]);
				break;

			case 'user_left':
				onlineUsers.set(data.onlineUsers);
				messages.update((msgs) => [
					...msgs,
					{
						username: data.username,
						content: `${data.username} meninggalkan room`,
						createdAt: new Date().toISOString(),
						type: 'system',
					},
				]);
				break;

			case 'typing_update':
				typingUsers.set(data.typingUsers.filter((u: string) => u !== currentUsername));
				break;
		}
	};

	ws.onclose = () => {
		connected.set(false);
		if (currentRoom) {
			reconnectTimeout = setTimeout(() => {
				connectToRoom(currentRoom, currentUsername);
			}, 3000);
		}
	};
}

export function sendMessage(content: string) {
	if (!ws || ws.readyState !== WebSocket.OPEN) return;
	messages.update((msgs) => {
		pendingAckIndex = msgs.length - 1;
		return msgs;
	});
	ws.send(JSON.stringify({ type: 'chat', content }));
}

export function sendReaction(messageId: number, emoji: string) {
	if (!ws || ws.readyState !== WebSocket.OPEN) return;
	ws.send(JSON.stringify({ type: 'react', messageId, emoji }));
}

export function sendUnreaction(messageId: number, emoji: string) {
	if (!ws || ws.readyState !== WebSocket.OPEN) return;
	ws.send(JSON.stringify({ type: 'unreact', messageId, emoji }));
}

export function sendTyping(isTyping: boolean) {
	if (!ws || ws.readyState !== WebSocket.OPEN) return;

	if (isTyping) {
		ws.send(JSON.stringify({ type: 'typing_start' }));
		if (typingTimeout) clearTimeout(typingTimeout);
		typingTimeout = setTimeout(() => {
			ws?.send(JSON.stringify({ type: 'typing_stop' }));
		}, 2000);
	} else {
		if (typingTimeout) clearTimeout(typingTimeout);
		ws.send(JSON.stringify({ type: 'typing_stop' }));
	}
}

export function disconnect() {
	currentRoom = '';
	currentUsername = '';
	if (reconnectTimeout) clearTimeout(reconnectTimeout);
	if (typingTimeout) clearTimeout(typingTimeout);
	if (ws) {
		ws.close();
		ws = null;
	}
}

export function getCurrentUsername() {
	return currentUsername;
}
