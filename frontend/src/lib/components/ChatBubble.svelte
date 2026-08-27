<script lang="ts">
	import Avatar from './Avatar.svelte';
	import type { Reaction } from '$lib/stores/chat';
	import { sendReaction, sendUnreaction, getCurrentUsername } from '$lib/stores/websocket';

	let { username, content, createdAt, isOwn = false, messageId, reactions = [] }: {
		username: string;
		content: string;
		createdAt: string;
		isOwn?: boolean;
		messageId?: number;
		reactions?: Reaction[];
	} = $props();

	const EMOJI_OPTIONS = ['👍', '❤️', '😂', '😮', '😢', '🔥'];
	let showPicker = $state(false);
	let pickerEl: HTMLDivElement;

	function formatTime(iso: string): string {
		return new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
	}

	type GroupedReaction = { emoji: string; count: number; users: string[]; hasOwn: boolean };

	function groupReactions(rxns: Reaction[]): GroupedReaction[] {
		const map = new Map<string, { count: number; users: string[]; hasOwn: boolean }>();
		const me = getCurrentUsername();
		for (const r of rxns) {
			const existing = map.get(r.emoji);
			if (existing) {
				existing.count++;
				existing.users.push(r.username);
				if (r.username === me) existing.hasOwn = true;
			} else {
				map.set(r.emoji, { count: 1, users: [r.username], hasOwn: r.username === me });
			}
		}
		return Array.from(map.entries()).map(([emoji, data]) => ({ emoji, ...data }));
	}

	function toggleReaction(emoji: string) {
		if (!messageId) return;
		const me = getCurrentUsername();
		const existing = reactions.find((r) => r.emoji === emoji && r.username === me);
		if (existing) {
			sendUnreaction(messageId, emoji);
		} else {
			sendReaction(messageId, emoji);
		}
		showPicker = false;
	}
</script>

<div class="flex {isOwn ? 'justify-end' : 'justify-start'} animate-pop-in group">
	{#if !isOwn}
		<div class="mr-2 flex-shrink-0 self-end">
			<Avatar name={username} size="sm" />
		</div>
	{/if}
	<div class="max-w-xs lg:max-w-md relative">
		{#if !isOwn}
			<p class="text-xs font-bold text-ink-navy/60 mb-1 ml-1">{username}</p>
		{/if}
		<div
			class="px-4 py-2.5 border-2 border-ink-navy {isOwn ? 'bg-bubblegum text-white rounded-2xl rounded-br-sm' : 'bg-sky-pop text-ink-navy rounded-2xl rounded-bl-sm'}"
			style="box-shadow: 2px 2px 0px var(--color-ink-navy);"
		>
			<p class="text-sm leading-relaxed break-words">{content}</p>
		</div>

		<!-- Reactions display -->
		{#if reactions.length > 0}
			<div class="flex flex-wrap gap-1 mt-1 {isOwn ? 'justify-end' : 'justify-start'}">
				{#each groupReactions(reactions) as grp}
					<button
						onclick={() => toggleReaction(grp.emoji)}
						class="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-xs border cursor-pointer transition-colors {grp.hasOwn ? 'bg-grape/20 border-grape' : 'bg-ink-navy/5 border-ink-navy/10 hover:border-grape/50'}"
						title={grp.users.join(', ')}
					>
						<span>{grp.emoji}</span>
						<span class="font-semibold text-ink-navy/70">{grp.count}</span>
					</button>
				{/each}
			</div>
		{/if}

		<!-- Add reaction button -->
		{#if messageId}
			<div class="flex {isOwn ? 'justify-end' : 'justify-start'} mt-0.5">
				<button
					onclick={() => showPicker = !showPicker}
					class="px-1.5 py-0.5 rounded-full text-xs border border-transparent hover:border-ink-navy/20 hover:bg-ink-navy/5 cursor-pointer transition-colors opacity-40 hover:opacity-100"
				>
					+😀
				</button>
			</div>
		{/if}

		<!-- Emoji picker (opens upward) -->
		{#if showPicker}
			<div
				bind:this={pickerEl}
				class="absolute {isOwn ? 'right-0' : 'left-0'} bottom-full mb-1 bg-white rounded-2xl border-2 border-ink-navy p-2 flex gap-1 z-10"
				style="box-shadow: 2px 2px 0px var(--color-ink-navy);"
			>
				{#each EMOJI_OPTIONS as emoji}
					<button
						onclick={() => toggleReaction(emoji)}
						class="w-8 h-8 rounded-lg hover:bg-ink-navy/5 flex items-center justify-center text-lg cursor-pointer hover:scale-125 transition-transform"
					>
						{emoji}
					</button>
				{/each}
			</div>
		{/if}

		<p class="text-[10px] text-ink-navy/30 mt-1 {isOwn ? 'text-right mr-1' : 'ml-1'}">
			{formatTime(createdAt)}
		</p>
	</div>
</div>

{#if showPicker}
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div class="fixed inset-0 z-[5]" onclick={() => showPicker = false} onkeydown={() => {}}></div>
{/if}
