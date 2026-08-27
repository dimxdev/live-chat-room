<script lang="ts">
	import Avatar from './Avatar.svelte';

	let { users, currentUser }: { users: string[]; currentUser: string } = $props();
</script>

<aside class="hidden md:flex flex-col w-56 border-r-3 border-ink-navy bg-white p-4">
	<h2 class="text-sm font-bold text-ink-navy/50 uppercase tracking-wide mb-3">👤 Online</h2>
	<ul class="space-y-2 overflow-y-auto">
		{#each users as user}
			<li class="flex items-center gap-2">
				<Avatar name={user} size="md" />
				<span class="text-sm font-semibold text-ink-navy truncate">
					{user}{user === currentUser ? ' (kamu)' : ''}
				</span>
			</li>
		{/each}
	</ul>
</aside>
