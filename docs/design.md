# Design: ChatNgobrol — Tema Cartoon & Fun

## Mood
Playful, warna-warni, terasa hidup — kayak lagi ngobrol di komik strip, bukan aplikasi chat korporat yang kaku. Chat bubble harus terasa "loncat-loncat" dan hidup, bukan kotak datar biasa.

## Color Palette

| Nama | Hex | Pemakaian |
|---|---|---|
| Cloud White | `#FFFDF7` | Background utama |
| Bubblegum Pink | `#FF6FA5` | Aksen utama, tombol primary, chat bubble sendiri |
| Sky Pop Blue | `#4CC9F0` | Chat bubble lawan bicara, link, badge online |
| Sunshine Yellow | `#FFD23F` | Highlight, notifikasi, typing indicator dot |
| Grape Purple | `#7B2CBF` | Teks judul, aksen kontras |
| Ink Navy | `#1B1B3A` | Teks body, outline komik |

Panduan pakai: satu warna cerah jadi dominan per elemen (jangan campur 3+ warna terang dalam satu komponen kecil). Background tetap `Cloud White` biar warna-warna cerah di atasnya gak saling "berantem".

## Typography

- **Display / Judul**: font bulat & tebal bergaya komik — misalnya **Baloo 2** atau **Fredoka** (Google Fonts). Dipakai buat judul room, nama app, dan heading besar.
- **Body / Chat text**: font sans-serif yang tetap ramah tapi lebih gampang dibaca panjang — misalnya **Nunito** atau **Quicksand**. Dipakai buat isi pesan chat.
- **Utility / Caption**: `Nunito` di weight lebih ringan (400) buat timestamp, label kecil, status "sedang mengetik".

Aturan: judul besar boleh sedikit miring/playful (misalnya rotasi -2° di logo), tapi isi pesan chat harus tetap lurus & gampang dibaca — jangan korbankan keterbacaan demi gemas-gemas-an.

## Layout Concept

```
┌─────────────────────────────────────────┐
│  🎈 ChatNgobrol        [● 5 online]      │  <- header, judul goyang dikit pas hover
├───────────────┬─────────────────────────┤
│  👤 Online:    │   💬 Dimas: halo semua! │
│  - Dimas       │                          │
│  - Rani        │        Rani: woy 👋 :3   │
│  - Budi        │                          │
│                │   Budi sedang mengetik...│
│                │                          │
│                ├─────────────────────────┤
│                │ [ketik pesan...]  [🚀]   │
└───────────────┴─────────────────────────┘
```

- Chat bubble pakai border tebal gaya komik (2-3px, warna `Ink Navy`) + sedikit drop shadow offset (bukan blur halus, tapi shadow "kotak" ala komik: offset 3px 3px, no blur)
- Bubble pesan sendiri (kanan) pakai `Bubblegum Pink`, bubble lawan bicara (kiri) pakai `Sky Pop Blue`
- Border-radius besar (16-20px) tapi salah satu sudut sengaja lebih kecil biar berasa "gelembung ngobrol", bukan kotak generik
- Tombol kirim pesan bentuknya bulat penuh dengan ikon (🚀 atau paper-plane), ada micro-bounce animation pas di-hover/klik

## Signature Element
**Typing indicator dalam bentuk 3 titik yang mantul-mantul kayak bola** (bukan dot statis biasa) — pakai warna `Sunshine Yellow`, dan avatar user yang lagi ngetik ikut goyang pelan. Ini elemen yang bikin app-nya berasa "hidup" dan jadi ciri khas utama dari tampilan ChatNgobrol.

## Avatar
Setiap user dapat avatar otomatis berupa bentuk blob warna-warni (bukan foto), warnanya diambil random dari palette di atas berdasarkan nama user — biar tiap orang punya identitas visual unik tanpa perlu upload foto.

## Motion / Animasi
- Chat bubble baru muncul dengan animasi "pop-in" ringan (scale dari 0.8 → 1, cepat, ~150ms) — bukan fade biasa
- Notifikasi join/leave room muncul kayak "toast komik" kecil di atas, slide-down lalu auto-hide
- Hindari animasi berlebihan di luar dua hal di atas — biar tetap fokus ke chat, bukan jadi distraksi

## Aksesibilitas
- Kontras teks tetap dijaga (Ink Navy di atas warna cerah sudah cukup kontras, dicek lagi pas implementasi)
- Semua tombol & input tetap bisa diakses keyboard (focus state jelas, pakai outline warna `Grape Purple`)
- Hormati `prefers-reduced-motion` — kalau user set itu di sistem, animasi bounce/pop-in dikurangi jadi fade simpel
