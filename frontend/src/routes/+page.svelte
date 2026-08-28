<script lang="ts">
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import DarkModeToggle from '$lib/components/DarkModeToggle.svelte';

	let username = $state('');
	let roomName = $state('');
	let rooms = $state<{ id: number; name: string; onlineCount: number }[]>([]);
	let loading = $state(true);

	async function fetchRooms() {
		try {
			const res = await fetch('http://localhost:3001/api/rooms');
			if (res.ok) rooms = await res.json();
		} catch {}
		loading = false;
	}

	function joinRoom(name?: string) {
		const target = name || roomName.trim().toLowerCase().replace(/\s+/g, '-');
		if (!username.trim() || !target) return;
		goto(`/room/${target}?user=${encodeURIComponent(username.trim())}`);
	}

	onMount(fetchRooms);
</script>

<div class="min-h-screen flex items-center justify-center p-4 relative">
	<div class="absolute top-4 right-4">
		<DarkModeToggle />
	</div>
	<div class="w-full max-w-lg">
		<div class="text-center mb-8">
			<h1 class="text-5xl font-extrabold text-grape" style="transform: rotate(-2deg);">
				🎈 ChatNgobrol
			</h1>
			<p class="text-ink-navy/60 mt-2 font-semibold">Ngobrol bareng, realtime!</p>
		</div>

		<!-- Nama dulu -->
		<div
			class="bg-white rounded-3xl p-6 border-3 border-ink-navy mb-6"
			style="box-shadow: 4px 4px 0px var(--color-ink-navy);"
		>
			<label for="username" class="block text-sm font-bold text-ink-navy mb-1">Nama kamu</label>
			<input
				id="username"
				type="text"
				bind:value={username}
				placeholder="Masukkan nama dulu..."
				class="w-full px-4 py-3 rounded-2xl border-2 border-ink-navy/20 focus:border-grape focus:outline-none focus-visible:ring-2 focus-visible:ring-grape/50 text-lg transition-colors"
			/>
		</div> 

		<!-- Buat room baru -->
		<div
			class="bg-white rounded-3xl p-6 border-3 border-ink-navy mb-6"
			style="box-shadow: 4px 4px 0px var(--color-ink-navy);"
		>
			<h2 class="text-lg font-extrabold text-ink-navy mb-3 font-[family-name:var(--font-display)]">Buat / Masuk Room</h2>
			<form onsubmit={(e) => { e.preventDefault(); joinRoom(); }} class="flex gap-3">
				<input
					type="text"
					bind:value={roomName}
					placeholder="Nama room..."
					class="flex-1 px-4 py-3 rounded-2xl border-2 border-ink-navy/20 focus:border-grape focus:outline-none focus-visible:ring-2 focus-visible:ring-grape/50 text-base transition-colors"
				/>
				<button
					type="submit"
					disabled={!username.trim() || !roomName.trim()}
					class="px-5 py-3 bg-bubblegum text-white font-bold rounded-2xl border-2 border-ink-navy hover:scale-105 active:scale-95 transition-transform cursor-pointer focus-visible:ring-2 focus-visible:ring-grape/50 focus:outline-none disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
					style="box-shadow: 3px 3px 0px var(--color-ink-navy);"
				>
					🚀 Masuk
				</button>
			</form>
		</div>

		<!-- Daftar room yang ada -->
		{#if rooms.length > 0}
			<div
				class="bg-white rounded-3xl p-6 border-3 border-ink-navy"
				style="box-shadow: 4px 4px 0px var(--color-ink-navy);"
			>
				<h2 class="text-lg font-extrabold text-ink-navy mb-3 font-[family-name:var(--font-display)]">Room yang Ada</h2>
				<ul class="space-y-2">
					{#each rooms as room}
						<li>
							<button
								onclick={() => joinRoom(room.name)}
								disabled={!username.trim()}
								class="w-full flex items-center justify-between px-4 py-3 rounded-2xl border-2 border-ink-navy/10 hover:border-grape hover:bg-grape/5 transition-colors text-left cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus-visible:ring-2 focus-visible:ring-grape/50 focus:outline-none"
							>
								<span class="font-semibold text-ink-navy">💬 {room.name}</span>
								<span class="text-xs font-semibold {room.onlineCount > 0 ? 'text-green-500' : 'text-ink-navy/30'}">
									{#if room.onlineCount > 0}
										<span class="w-2 h-2 rounded-full bg-green-400 inline-block mr-1"></span>
									{/if}
									{room.onlineCount} online
								</span>
							</button>
						</li>
					{/each}
				</ul>
			</div>
		{:else if !loading}
			<p class="text-center text-ink-navy/40 text-sm font-semibold">Belum ada room. Buat satu di atas!</p>
		{/if}
	</div>
</div>
