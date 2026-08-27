<script lang="ts">
	let { users }: { users: string[] } = $props();
</script>

{#if users.length > 0}
	<div class="flex items-center gap-2 pl-10 animate-pop-in">
		<div class="flex gap-1">
			<span class="typing-dot"></span>
			<span class="typing-dot" style="animation-delay: 150ms;"></span>
			<span class="typing-dot" style="animation-delay: 300ms;"></span>
		</div>
		<span class="text-xs text-ink-navy/50 font-semibold">
			{users.join(', ')} sedang mengetik...
		</span>
	</div>
{/if}

<style>
	.typing-dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background-color: var(--color-sunshine);
		display: inline-block;
		animation: typing-bounce 1.2s ease-in-out infinite;
	}

	@keyframes typing-bounce {
		0%, 60%, 100% {
			transform: translateY(0);
		}
		30% {
			transform: translateY(-8px);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.typing-dot {
			animation: none;
			opacity: 0.6;
		}
	}
</style>
