# Task: ChatNgobrol — Checklist Development

> Urutan dikerjain dari atas ke bawah. Centang `[x]` kalau udah selesai & udah dites jalan.
> Backend dulu sampai bisa ditest pakai tools kayak Postman/websocat, baru lanjut frontend.

## 1. Setup Awal
- [x] Init project backend (Bun + ElysiaJS)
- [x] Init project frontend (SvelteKit + TypeScript + Tailwind)
- [x] Setup struktur folder sesuai `project.md`
- [x] Setup `.gitignore`, init git repo

## 2. Backend — Database
- [x] Install & setup Drizzle ORM + SQLite
- [x] Buat schema `rooms` (id, name, created_at)
- [x] Buat schema `messages` (id, room_id, sender_name, content, created_at)
- [x] Jalanin migration, pastikan file database ke-generate

## 3. Backend — REST API Dasar
- [x] Endpoint `POST /rooms` — buat room baru
- [x] Endpoint `GET /rooms/:name` — cek room ada atau tidak
- [x] Endpoint `GET /rooms/:name/messages` — ambil riwayat pesan (buat load awal pas masuk room)
- [x] Tambah validasi payload pakai `t.Object()`
- [x] Test semua endpoint pakai curl

## 4. Backend — WebSocket
- [x] Setup `ws()` handler dasar di Elysia, coba konek & terima pesan echo dulu
- [x] Implementasi join room via WebSocket (simpan koneksi per room di memory)
- [x] Broadcast pesan chat ke semua client di room yang sama
- [x] Broadcast event join/leave room
- [x] Broadcast event typing indicator (mulai & berhenti ngetik)
- [x] Simpan pesan yang masuk ke database (`messages` table)
- [x] Test manual pakai bun script (2 user simultan)

## 5. Frontend — Setup & Struktur
- [x] Setup Tailwind config + import font (Baloo 2 + Nunito) sesuai `design.md`
- [x] Setup color palette jadi Tailwind theme extend
- [x] Buat halaman utama: form masuk room (input nama + nama room)
- [x] Buat halaman `/room/[name]`

## 6. Frontend — Koneksi Realtime
- [x] Buat store `messages` (writable) buat nyimpen list pesan
- [x] Buat store `onlineUsers` (writable) buat daftar user online
- [x] Buat store `typingUsers` (writable) buat siapa aja yang lagi ngetik
- [x] Setup koneksi WebSocket pas masuk halaman room
- [x] Handle incoming event: pesan baru → update store `messages`
- [x] Handle incoming event: user join/leave → update store `onlineUsers`
- [x] Handle incoming event: typing start/stop → update store `typingUsers`

## 7. Frontend — UI Chat (sesuai `design.md`)
- [x] Komponen chat bubble (beda style buat pesan sendiri vs orang lain)
- [x] Komponen daftar user online (sidebar) + avatar blob warna
- [x] Komponen typing indicator (3 titik mantul)
- [x] Komponen input pesan + tombol kirim
- [x] Auto-scroll ke pesan terbaru pas ada pesan masuk
- [x] Notifikasi toast join/leave room
- [x] Animasi pop-in buat bubble baru

## 8. Testing End-to-End
- [x] Test buka 2+ tab browser beda nama, pastikan pesan realtime muncul di semua tab
- [x] Test typing indicator muncul & hilang dengan benar
- [x] Test refresh halaman → riwayat chat tetap muncul (load dari REST API)
- [x] Test close tab → user ke-remove dari daftar online di tab lain
- [x] Cek responsive di ukuran mobile

## 9. Polish (kalau MVP udah beres semua)
- [x] Cek `prefers-reduced-motion` dihormati
- [x] Cek keyboard accessibility (tab, enter buat kirim pesan)
- [x] Review ulang UI biar konsisten sama `design.md`
- [ ] (Opsional) Coba tambah Eden Treaty buat type-safe API call

## 10. Fitur Lanjutan (opsional, kalau masih semangat lanjut 🐢)
- [x] Multi-room selector
- [x] Reaction emoji ke pesan
- [x] Dark mode toggle
- [x] Room auto-expire
