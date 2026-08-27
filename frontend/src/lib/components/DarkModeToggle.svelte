<script lang="ts">
	import { onMount } from 'svelte';

	let dark = $state(false);

	onMount(() => {
		dark = localStorage.getItem('theme') === 'dark';
		applyTheme();
	});

	function applyTheme() {
		if (dark) {
			document.documentElement.classList.add('dark');
		} else {
			document.documentElement.classList.remove('dark');
		}
	}

	function toggle() {
		dark = !dark;
		localStorage.setItem('theme', dark ? 'dark' : 'light');
		applyTheme();
	}
</script>

<button
	onclick={toggle}
	class="w-10 h-10 rounded-full border-2 border-ink-navy/20 flex items-center justify-center hover:scale-110 active:scale-90 transition-transform cursor-pointer text-lg focus-visible:ring-2 focus-visible:ring-grape/50 focus:outline-none"
	title={dark ? 'Mode terang' : 'Mode gelap'}
>
	{dark ? '☀️' : '🌙'}
</button>
