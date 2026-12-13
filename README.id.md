[English](README.md) | **Bahasa Indonesia**

# ChatNgobrol

ChatNgobrol adalah aplikasi web ruang obrolan (chat room) realtime dengan tampilan bergaya kartun. Pengunjung memasukkan nama, masuk atau membuat room, lalu langsung mengobrol. Tidak ada pendaftaran dan tidak ada login. Pesan muncul di layar semua orang di room yang sama tanpa memuat ulang halaman.

Proyek ini adalah proyek pribadi yang dibuat untuk mempelajari WebSocket, ElysiaJS, SvelteKit (Svelte 5), dan Drizzle ORM. Backend memakai WebSocket bawaan, bukan Socket.io.

## Tampilan

<p align="center">
  <img src="docs/screenshots/chatngobrol-1.webp" width="100%" alt="ChatNgobrol" />
</p>
<p align="center">
  <img src="docs/screenshots/chatngobrol-2.webp" width="49%" alt="ChatNgobrol" />
  <img src="docs/screenshots/chatngobrol-3.webp" width="49%" alt="ChatNgobrol" />
</p>

## Fitur

- Obrolan realtime lewat WebSocket bawaan, tanpa pendaftaran.
- Banyak room. Setiap room memiliki percakapan dan daftar pengguna online sendiri.
- Presence: sidebar menampilkan pengguna yang sedang online di room, masing-masing dengan avatar berbentuk blob yang warnanya ditentukan dari nama.
- Indikator mengetik (tiga titik yang memantul).
- Reaksi emoji (jempol, hati, tertawa, terkejut, sedih, api), disimpan di database dan diperbarui langsung untuk semua orang.
- Notifikasi toast saat pengguna masuk atau keluar room.
- Tombol mode gelap, pilihannya disimpan di browser.
- Pembersihan otomatis: setiap 5 menit server menghapus room yang tidak aktif selama 30 menit dan tidak memiliki pengguna online, beserta pesan dan reaksinya.
- 100 pesan terakhir sebuah room dimuat saat seseorang membukanya.
- Aksesibilitas: navigasi dengan keyboard, cincin fokus yang terlihat, dan preferensi `prefers-reduced-motion` dihormati.

## Teknologi

| Bagian | Teknologi |
|---|---|
| Runtime | Bun |
| Backend | ElysiaJS, WebSocket bawaan, `@elysiajs/cors` |
| Database | SQLite (`bun:sqlite`) dengan Drizzle ORM dan drizzle-kit |
| Frontend | SvelteKit dengan Svelte 5, TypeScript, Tailwind CSS v4 |
| Font | Baloo 2 dan Nunito (Google Fonts) |

## Cara kerja

- Frontend membuka satu WebSocket per room di `ws://localhost:3001/ws/chat?room={room}&username={nama}` dan menyambung ulang saat koneksi terputus.
- Backend menyimpan koneksi yang terbuka dan daftar pengguna yang sedang mengetik di setiap room dalam memori, lalu menyiarkan kejadian ke koneksi lain di room yang sama.
- Room, pesan, dan reaksi disimpan di SQLite (tabel `rooms`, `messages`, `reactions`).
- Endpoint REST menampilkan daftar room, membuat room (idempoten), dan mengembalikan pesan terbaru sebuah room.

### Endpoint REST

| Method | Endpoint | Deskripsi |
|---|---|---|
| `GET` | `/` | Pemeriksaan status |
| `GET` | `/api/rooms` | Semua room beserta jumlah pengguna online |
| `POST` | `/rooms` | Membuat room (idempoten) |
| `GET` | `/rooms/:name` | Mengambil room berdasarkan nama |
| `GET` | `/rooms/:name/messages` | 100 pesan terakhir beserta reaksinya |

### Pesan WebSocket

Klien ke server: `chat`, `typing_start`, `typing_stop`, `react`, `unreact`.
Server ke klien: `connected`, `chat`, `chat_ack`, `user_joined`, `user_left`, `typing_update`, `reaction_update`.

## Struktur proyek

```
live-chat-room/
├── backend/
│   ├── src/
│   │   ├── index.ts        # Titik masuk server dan interval pembersihan room
│   │   ├── db/             # Koneksi SQLite dan skema Drizzle
│   │   ├── routes/rooms.ts # Endpoint REST
│   │   └── ws/chat.ts      # Penangan WebSocket
│   ├── drizzle/            # Migrasi
│   └── drizzle.config.ts
└── frontend/
    └── src/
        ├── routes/         # Beranda (daftar room) dan room/[name] (tampilan obrolan)
        ├── lib/stores/     # Store Svelte dan pengelola WebSocket
        └── lib/components/ # ChatBubble, Avatar, TypingIndicator, OnlineSidebar, Toast, DarkModeToggle
```

## Memulai

Prasyarat: [Bun](https://bun.sh).

```bash
# Backend
cd backend
bun install
bun run db:push     # membuat chatngobrol.db dengan tiga tabel
bun run dev         # http://localhost:3001

# Frontend (di terminal kedua)
cd frontend
bun install
bun run dev         # http://localhost:5173
```

Frontend memanggil backend di `http://localhost:3001` (alamat ini tertulis di kode sumber frontend), jadi jalankan keduanya bersamaan. Tidak ada variabel lingkungan yang diperlukan.

## Konteks

Proyek pribadi yang dibuat untuk belajar pengembangan web realtime.
