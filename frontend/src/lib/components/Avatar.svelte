<script lang="ts">
	let { name, size = 'md' }: { name: string; size?: 'sm' | 'md' } = $props();

	const colors = ['#FF6FA5', '#4CC9F0', '#FFD23F', '#7B2CBF'];

	function getColor(name: string): string {
		let hash = 0;
		for (let i = 0; i < name.length; i++) {
			hash = name.charCodeAt(i) + ((hash << 5) - hash);
		}
		return colors[Math.abs(hash) % colors.length];
	}

	function getBlobRadius(name: string): string {
		let hash = 0;
		for (let i = 0; i < name.length; i++) {
			hash = name.charCodeAt(i) + ((hash << 3) - hash);
		}
		const r1 = 40 + (Math.abs(hash) % 20);
		const r2 = 40 + (Math.abs(hash >> 4) % 20);
		const r3 = 40 + (Math.abs(hash >> 8) % 20);
		const r4 = 40 + (Math.abs(hash >> 12) % 20);
		return `${r1}% ${100 - r1}% ${100 - r2}% ${r2}% / ${r3}% ${r4}% ${100 - r4}% ${100 - r3}%`;
	}

	const sizeClass = size === 'sm' ? 'w-8 h-8 text-xs' : 'w-10 h-10 text-sm';
</script>

<div
	class="{sizeClass} flex items-center justify-center text-white font-bold border-2 border-ink-navy"
	style="background-color: {getColor(name)}; border-radius: {getBlobRadius(name)};"
>
	{name[0].toUpperCase()}
</div>
