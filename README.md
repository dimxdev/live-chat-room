<div align="center">

# 🎈 ChatNgobrol

**Ngobrol bareng, realtime! — Chat room web app dengan vibe cartoon & fun.**

> Kayak ngobrol di dalam komik strip, bukan di Slack kantor yang bikin ngantuk.

![Bun](https://img.shields.io/badge/Bun-Runtime-f9a825?style=flat-square&logo=bun)
![ElysiaJS](https://img.shields.io/badge/ElysiaJS-Backend-7B2CBF?style=flat-square)
![SvelteKit](https://img.shields.io/badge/SvelteKit-Frontend-FF3E00?style=flat-square&logo=svelte&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-Database-003B57?style=flat-square&logo=sqlite&logoColor=white)
![WebSocket](https://img.shields.io/badge/WebSocket-Realtime-4CC9F0?style=flat-square)

</div>

---

## Tampilan

<p align="center">
  <img src="docs/screenshots/chatngobrol-1.webp" width="100%" alt="ChatNgobrol" />
</p>
<p align="center">
  <img src="docs/screenshots/chatngobrol-2.webp" width="49%" alt="ChatNgobrol" />
  <img src="docs/screenshots/chatngobrol-3.webp" width="49%" alt="ChatNgobrol" />
</p>

## Apa sih ChatNgobrol?

ChatNgobrol adalah web app **chat room realtime** yang dibangun dari nol pakai stack modern. Masuk room, kasih nama kamu, langsung ngobrol — tanpa register, tanpa login, tanpa ribet.

Pesan langsung muncul di layar semua orang yang ada di room yang sama. **Tanpa refresh. Tanpa delay. Langsung nongol.**

Project ini dibuat sebagai sarana belajar **WebSocket**, **ElysiaJS**, **SvelteKit (Svelte 5)**, dan **Drizzle ORM** — tapi hasilnya ternyata cukup seru buat dipake ngobrol beneran.

---

## ✨ Fitur-Fitur

### 💬 Chat Realtime
Kirim pesan, langsung muncul di semua tab yang buka room yang sama. Native WebSocket, no Socket.io — ringan dan cepat.

### 🏠 Multi-Room
Buat room sendiri atau join room yang udah ada. Setiap room punya chat terpisah, user online terpisah.

### 👀 Presence (Siapa Online?)
Sidebar menampilkan daftar user yang lagi online di room. Ada avatar blob warna-warni unik per nama user.

### ⌨️ Typing Indicator
Tiga titik kuning yang mantul-mantul kayak bola basket ketika seseorang lagi ngetik. *Bouncy and alive!*

### 😂 Reaction Emoji
Kasih reaksi ke pesan dengan 👍 ❤️ 😂 😮 😢 🔥 — disimpan ke database, muncul realtime di semua user.

### 🌙 Dark Mode
Toggle dark/light mode yang tersimpan di browser. Tanpa flash putih pas reload.

### 🔔 Toast Notification
Notifikasi pop-up gaya komik ketika ada user bergabung atau meninggalkan room.

### 🗑️ Room Auto-Expire
Room yang sepi (gak ada aktivitas 30 menit & 0 user online) otomatis dibersihkan. Biar database gak numpuk sampah.

### ♿ Aksesibilitas
- Keyboard navigable (Tab + Enter buat kirim)
- `prefers-reduced-motion` dihormati — animasi dimatikan kalau user minta
- Focus ring yang jelas di semua interactive element

---

## 🎨 Design System

Tema **cartoon/comic** dengan visual yang khas:

| Warna | Hex | Fungsi |
|---|---|---|
| ☁️ Cloud White | `#FFFDF7` | Background utama |
| 🌸 Bubblegum Pink | `#FF6FA5` | Chat bubble sendiri, tombol utama |
| 🌊 Sky Pop Blue | `#4CC9F0` | Chat bubble lawan bicara |
| ☀️ Sunshine Yellow | `#FFD23F` | Typing indicator dots |
| 🍇 Grape Purple | `#7B2CBF` | Judul, aksen kontras |
| 🌑 Ink Navy | `#1B1B3A` | Teks body, border komik |

- **Font**: Baloo 2 (judul) + Nunito (body) via Google Fonts
- **Chat bubble**: Border tebal 2px + comic drop shadow (offset, no blur)
- **Avatar**: Blob-shaped dengan warna unik per nama (hash-based)
- **Animasi**: Pop-in 150ms buat bubble baru, bounce buat typing dots

---

## 🛠️ Tech Stack

```
┌─────────────────────────────────────────┐
│              🎈 ChatNgobrol             │
├──────────────────┬──────────────────────┤
│     Backend      │      Frontend        │
│  ────────────    │  ──────────────      │
│  Bun runtime     │  SvelteKit (Svelte5) │
│  ElysiaJS        │  TypeScript          │
│  Drizzle ORM     │  Tailwind CSS v4     │
│  bun:sqlite      │  Svelte stores       │
│  Native WS       │  Native WS API      │
└──────────────────┴──────────────────────┘
```

---

## 📁 Struktur Project

```
live-chat-room/
├── backend/                    # ElysiaJS + Bun
│   ├── src/
│   │   ├── index.ts            # Entry point + room cleanup interval
│   │   ├── db/
│   │   │   ├── index.ts        # Database connection (bun:sqlite + WAL)
│   │   │   └── schema.ts       # Drizzle schema: rooms, messages, reactions
│   │   ├── routes/
│   │   │   └── rooms.ts        # REST endpoints: CRUD room & messages
│   │   └── ws/
│   │       └── chat.ts         # WebSocket handler: chat, typing, reactions
│   ├── drizzle/                # Migration files
│   ├── drizzle.config.ts
│   └── package.json
│
├── frontend/                   # SvelteKit
│   ├── src/
│   │   ├── routes/
│   │   │   ├── +page.svelte    # Home: room list & create/join
│   │   │   └── room/[name]/
│   │   │       ├── +page.svelte  # Chat room UI
│   │   │       └── +page.ts      # Page load (ssr=false)
│   │   ├── lib/
│   │   │   ├── stores/
│   │   │   │   ├── chat.ts     # Svelte stores: messages, onlineUsers, etc.
│   │   │   │   └── websocket.ts # WS connection manager + reconnect
│   │   │   └── components/
│   │   │       ├── ChatBubble.svelte      # Comic-style chat bubble + reactions
│   │   │       ├── Avatar.svelte          # Blob avatar, hash-based color
│   │   │       ├── TypingIndicator.svelte # 3 bouncing yellow dots
│   │   │       ├── OnlineSidebar.svelte   # Online users list
│   │   │       ├── Toast.svelte           # Slide-down notification
│   │   │       └── DarkModeToggle.svelte  # 🌙/☀️ toggle
│   │   ├── app.css             # Tailwind v4 config + dark mode styles
│   │   └── app.html            # HTML shell + Google Fonts
│   └── package.json
```

---

## 🚀 Quick Start

### Prerequisites

- [**Bun**](https://bun.sh) — install dulu kalau belum:
  ```bash
  # macOS / Linux
  curl -fsSL https://bun.sh/install | bash

  # Windows
  powershell -c "irm bun.sh/install.ps1 | iex"
  ```

### 1. Clone & Install

```bash
git clone <repo-url>
cd live-chat-room
```

Install dependencies untuk backend dan frontend:

```bash
# Backend
cd backend
bun install

# Frontend
cd ../frontend
bun install
```

### 2. Setup Database

```bash
cd backend
bun run db:push
```

Ini akan membuat file `chatngobrol.db` (SQLite) dengan tabel `rooms`, `messages`, dan `reactions`.

### 3. Jalankan Backend

```bash
cd backend
bun run dev
```

Output yang diharapkan:
```
🎈 ChatNgobrol backend running at http://localhost:3001
```

### 4. Jalankan Frontend

Buka terminal baru:

```bash
cd frontend
bun run dev
```

Output yang diharapkan:
```
  VITE v6.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
```


---

## 🔌 API Reference

### REST Endpoints

| Method | Endpoint | Deskripsi |
|---|---|---|
| `GET` | `/` | Health check |
| `GET` | `/api/rooms` | List semua room + online count |
| `POST` | `/rooms` | Buat room baru (idempotent) |
| `GET` | `/rooms/:name` | Get room by name |
| `GET` | `/rooms/:name/messages` | Get 100 pesan terakhir + reactions |

### WebSocket

**Connect:** `ws://localhost:3001/ws/chat?room={roomName}&username={userName}`

**Client → Server:**
```json
{ "type": "chat", "content": "Halo!" }
{ "type": "typing_start" }
{ "type": "typing_stop" }
{ "type": "react", "messageId": 1, "emoji": "❤️" }
{ "type": "unreact", "messageId": 1, "emoji": "❤️" }
```

**Server → Client:**
```json
{ "type": "connected", "onlineUsers": ["Dimas", "Rani"] }
{ "type": "chat", "messageId": 5, "username": "Dimas", "content": "Halo!", "createdAt": "..." }
{ "type": "chat_ack", "messageId": 5, "createdAt": "..." }
{ "type": "user_joined", "username": "Rani", "onlineUsers": [...] }
{ "type": "user_left", "username": "Rani", "onlineUsers": [...] }
{ "type": "typing_update", "typingUsers": ["Dimas"] }
{ "type": "reaction_update", "messageId": 5, "reactions": [...] }
```

---


## 📸 Tampilan

### Home — Room Selector
- Input nama user
- Form buat/masuk room
- Daftar room yang ada dengan badge online count (hijau kalau ada orang)

### Chat Room
- Header dengan nama room + status connection (🟢/🔴) + dark mode toggle
- Sidebar online users dengan blob avatar warna-warni
- Chat bubbles gaya komik (pink = sendiri, biru = orang lain)
- Typing indicator 3 titik mantul warna kuning
- Emoji reaction badges di bawah pesan
- Toast notification untuk join/leave

---


<div align="center">

*Powered by Bun 🐰 + ElysiaJS + SvelteKit + Drizzle ORM*

</div>
