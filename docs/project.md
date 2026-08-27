# Project: ChatNgobrol — Realtime Chat Room

## Ringkasan
Web app chat room realtime sederhana. User masuk ke sebuah room dengan nama tertentu, kirim pesan, dan semua orang yang lagi buka room yang sama langsung lihat pesan itu muncul tanpa refresh. Ada juga fitur typing indicator dan daftar user yang lagi online di room.

Project ini dibuat sebagai latihan pakai stack baru: **ElysiaJS** di backend dan **SvelteKit** di frontend, dengan fokus utama belajar **realtime communication pakai native WebSocket**.

## Tujuan Belajar
- Paham cara kerja WebSocket dari sisi backend (Elysia) dan frontend (SvelteKit)
- Paham broadcast message ke banyak client sekaligus (per-room)
- Paham state management realtime di Svelte pakai `writable` store
- Coba Drizzle ORM + SQLite (belum pernah dipakai sebelumnya)
- (Opsional) coba Eden Treaty buat type-safe API call dari FE ke BE

## Fitur MVP (wajib ada)
- [ ] User masuk room pakai nama + kode/nama room (tanpa perlu register/login)
- [ ] Kirim & terima pesan realtime di dalam room
- [ ] List user yang lagi online di room (presence)
- [ ] Typing indicator ("Dimas sedang mengetik...")
- [ ] Notifikasi join/leave room ("Dimas bergabung ke room")
- [ ] Auto-scroll ke pesan terbaru

## Fitur Lanjutan (kalau MVP udah kelar & masih pengen lanjut)
- [ ] Multiple room (user bisa pilih/buat room sendiri)
- [ ] Riwayat chat tersimpan (biar pesan lama gak hilang pas refresh)
- [ ] Reaction emoji ke pesan
- [ ] Dark mode toggle
- [ ] Room expiry otomatis (room kosong lama → dihapus)

## Tech Stack

### Backend
- **ElysiaJS** — REST API + WebSocket handler
- **Bun** — runtime
- **TypeScript**
- **Drizzle ORM** — schema & query database
- **SQLite** — database file lokal, gak perlu server terpisah
- **Elysia `t.Object()` / TypeBox** — validasi payload

### Frontend
- **SvelteKit**
- **TypeScript**
- **Tailwind CSS** — styling
- **Svelte `writable` store** — state pesan chat & user online (gak pakai library tambahan)
- **Native WebSocket API** (browser) — koneksi realtime ke backend

### Realtime Layer
- Native WebSocket dari Elysia (`ws()` handler) — gak pakai Socket.io, cukup ringan buat scope project ini

### Opsional
- **Eden Treaty** — generate type-safe client API dari Elysia ke SvelteKit

## Struktur Data (kasar)

```
rooms
- id
- name
- created_at

messages
- id
- room_id
- sender_name
- content
- created_at

(presence & typing indicator cukup di-handle in-memory di server,
gak perlu disimpan ke database)
```

## Struktur Folder (rencana)

```
chatngobrol/
├── backend/          # ElysiaJS + Bun
│   ├── src/
│   │   ├── index.ts
│   │   ├── db/
│   │   │   └── schema.ts
│   │   ├── routes/
│   │   └── ws/
│   └── package.json
└── frontend/         # SvelteKit
    ├── src/
    │   ├── routes/
    │   ├── lib/
    │   │   ├── stores/
    │   │   └── components/
    │   └── app.css
    └── package.json
```

## Batasan Scope (biar gak melebar)
- Gak pakai auth/login dulu di MVP — cukup input nama pas masuk room
- Gak perlu deploy dulu, fokus jalan lancar di local
- Gak perlu handle skala besar (ratusan concurrent user) — ini project belajar, bukan production app
