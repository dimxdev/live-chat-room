<script lang="ts">
	import { onMount } from 'svelte';

	let { message, onDismiss }: { message: string; onDismiss: () => void } = $props();
	let visible = $state(false);

	onMount(() => {
		requestAnimationFrame(() => { visible = true; });
		const timer = setTimeout(() => {
			visible = false;
			setTimeout(onDismiss, 300);
		}, 3000);
		return () => clearTimeout(timer);
	});
</script>

<div
	class="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2 bg-white border-2 border-ink-navy rounded-2xl text-sm font-semibold text-ink-navy transition-all duration-300"
	class:opacity-0={!visible}
	class:translate-y-0={visible}
	class:-translate-y-4={!visible}
	style="box-shadow: 3px 3px 0px var(--color-ink-navy);"
>
	{message}
</div>
