<script lang="ts">
	import { onMount, onDestroy, tick } from 'svelte';
	import { messages, onlineUsers, typingUsers, connected, type Message } from '$lib/stores/chat';
	import { connectToRoom, sendMessage, sendTyping, disconnect, sendReaction, sendUnreaction } from '$lib/stores/websocket';
	import ChatBubble from '$lib/components/ChatBubble.svelte';
	import TypingIndicator from '$lib/components/TypingIndicator.svelte';
	import OnlineSidebar from '$lib/components/OnlineSidebar.svelte';
	import Toast from '$lib/components/Toast.svelte';
	import DarkModeToggle from '$lib/components/DarkModeToggle.svelte';

	let { data } = $props();
	let inputValue = $state('');
	let chatContainer: HTMLDivElement;
	let toasts = $state<{ id: number; message: string }[]>([]);
	let toastId = 0;

	function addToast(msg: string) {
		const id = ++toastId;
		toasts = [...toasts, { id, message: msg }];
	}

	function removeToast(id: number) {
		toasts = toasts.filter((t) => t.id !== id);
	}

	function handleSend() {
		if (!inputValue.trim()) return;
		const content = inputValue.trim();
		inputValue = '';
		sendTyping(false);

		messages.update((msgs) => [
			...msgs,
			{
				username: data.username,
				content,
				createdAt: new Date().toISOString(),
				type: 'chat',
			},
		]);
		sendMessage(content);
	}

	function handleInput() {
		sendTyping(true);
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault();
			handleSend();
		}
	}

	let prevMessageCount = 0;

	onMount(async () => {
		messages.set([]);
		onlineUsers.set([]);
		typingUsers.set([]);

		try {
			await fetch('http://localhost:3001/rooms', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ name: data.room }),
			});
		} catch {}

		try {
			const res = await fetch(`http://localhost:3001/rooms/${data.room}/messages`);
			if (res.ok) {
				const history: any[] = await res.json();
				messages.set(
					history.map((m: any) => ({
						id: m.id,
						username: m.senderName,
						content: m.content,
						createdAt: m.createdAt,
						type: 'chat' as const,
						reactions: (m.reactions || []).map((r: any) => ({ emoji: r.emoji, username: r.username })),
					}))
				);
			}
		} catch {}

		connectToRoom(data.room, data.username);

		const unsub = messages.subscribe((msgs) => {
			if (msgs.length > prevMessageCount) {
				const latest = msgs[msgs.length - 1];
				if (latest.type === 'system') {
					addToast(latest.content);
				}
			}
			prevMessageCount = msgs.length;

			tick().then(() => {
				if (chatContainer) {
					chatContainer.scrollTop = chatContainer.scrollHeight;
				}
			});
		});

		const unsubTyping = typingUsers.subscribe(() => {
			tick().then(() => {
				if (chatContainer) {
					chatContainer.scrollTop = chatContainer.scrollHeight;
				}
			});
		});

		return () => {
			unsub();
			unsubTyping();
		};
	});

	onDestroy(() => {
		disconnect();
	});
</script>

<!-- Toasts -->
{#each toasts as toast (toast.id)}
	<Toast message={toast.message} onDismiss={() => removeToast(toast.id)} />
{/each}

<div class="h-screen flex flex-col bg-cloud-white">
	<!-- Header -->
	<header class="bg-white border-b-3 border-ink-navy px-4 py-3 flex items-center justify-between" style="box-shadow: 0 3px 0px var(--color-ink-navy);">
		<div class="flex items-center gap-3">
			<a href="/" class="text-ink-navy hover:text-grape transition-colors text-xl font-bold">←</a>
			<h1 class="text-2xl font-extrabold text-grape font-[family-name:var(--font-display)]">🎈 {data.room}</h1>
		</div>
		<div class="flex items-center gap-3">
			<div class="flex items-center gap-2 text-sm font-semibold text-ink-navy/70">
				<span class="w-2.5 h-2.5 rounded-full inline-block {$connected ? 'bg-green-400' : 'bg-red-400'}"></span>
				{$onlineUsers.length} online
			</div>
			<DarkModeToggle />
		</div>
	</header>

	<div class="flex flex-1 overflow-hidden">
		<OnlineSidebar users={$onlineUsers} currentUser={data.username} />

		<!-- Chat Area -->
		<main class="flex-1 flex flex-col">
			<div bind:this={chatContainer} class="flex-1 overflow-y-auto p-4 space-y-3">
				{#each $messages as msg, i (i)}
					{#if msg.type === 'system'}
						<div class="text-center animate-pop-in">
							<span class="text-xs font-semibold text-ink-navy/40 bg-ink-navy/5 px-3 py-1 rounded-full">
								{msg.content}
							</span>
						</div>
					{:else}
						<ChatBubble
							username={msg.username}
							content={msg.content}
							createdAt={msg.createdAt}
							isOwn={msg.username === data.username}
							messageId={msg.id}
							reactions={msg.reactions || []}
						/>
					{/if}
				{/each}

				<TypingIndicator users={$typingUsers} />
			</div>

			<!-- Input -->
			<div class="p-4 bg-white border-t-3 border-ink-navy">
				<form onsubmit={(e) => { e.preventDefault(); handleSend(); }} class="flex gap-3">
					<input
						type="text"
						bind:value={inputValue}
						oninput={handleInput}
						onkeydown={handleKeydown}
						placeholder="Ketik pesan..."
						class="flex-1 px-4 py-3 rounded-2xl border-2 border-ink-navy/20 focus:border-grape focus:outline-none focus-visible:ring-2 focus-visible:ring-grape/50 text-sm transition-colors"
					/>
					<button
						type="submit"
						class="w-12 h-12 rounded-full bg-bubblegum text-white border-2 border-ink-navy flex items-center justify-center hover:scale-110 active:scale-90 transition-transform cursor-pointer text-lg focus-visible:ring-2 focus-visible:ring-grape/50 focus:outline-none"
						style="box-shadow: 2px 2px 0px var(--color-ink-navy);"
					>
						🚀
					</button>
				</form>
			</div>
		</main>
	</div>
</div>

<style>
	@keyframes pop-in {
		from {
			transform: scale(0.8);
			opacity: 0;
		}
		to {
			transform: scale(1);
			opacity: 1;
		}
	}

	:global(.animate-pop-in) {
		animation: pop-in 150ms ease-out;
	}

	@media (prefers-reduced-motion: reduce) {
		:global(.animate-pop-in) {
			animation: none;
		}
	}
</style>
