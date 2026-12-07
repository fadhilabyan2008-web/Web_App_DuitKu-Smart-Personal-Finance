# Mengaktifkan login email/Google dan sinkron antar perangkat

1. Buka https://console.firebase.google.com → **Add project** (gratis, paket Spark cukup).
2. **Build → Authentication → Get started**, aktifkan provider **Email/Password** dan **Google**.
3. **Authentication → Settings → Authorized domains** → tambahkan domain hosting kamu (mis. `duitku.web.app`, domain sendiri). `localhost` sudah ada.
4. **Build → Firestore Database → Create database** (mode production, pilih region terdekat, mis. `asia-southeast2`).
5. Tab **Rules**, tempel lalu **Publish**:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    match /users/{uid}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

6. **Project settings → General → Your apps → Web (</>)** → daftarkan app, salin objek `firebaseConfig`, tempel nilainya ke `firebase-config.js`.
7. Upload `index.html`, `style.css`, `script.js`, `firebase-config.js` ke hosting (HTTPS wajib; login Google tidak jalan dari `file://`).

Catatan: tiap bagian data (transaksi, dompet, dst.) disimpan sebagai satu dokumen Firestore dengan batas 1 MB.
Tema, PIN, waktu backup terakhir, dan data Mini Games (rekor) sengaja tidak disinkronkan (khusus perangkat).
DuitKu Intelligence, DuitKu Wrapped, dan Mini Games dihitung sepenuhnya di perangkat: tidak memakai Firebase, API eksternal, maupun layanan AI.

## Masukan pengguna ke pengembang
Isi `window.DUITKU_DEV_EMAIL` di `firebase-config.js`. Setiap nilai, saran/kritik, dan kuesioner otomatis disimpan ke Firestore (koleksi `duitku_feedback`) bila pengguna sedang masuk; jalur email selalu tersedia sebagai cadangan.

## Admin (halaman terpisah: /admin.html)
DuitKu punya dua sisi yang terpisah:
- **Pengguna** → `index.html` (aplikasi biasa).
- **Admin** → `admin.html` (+ `admin-app.js`, `admin-app.css`). Tidak ada tautannya di aplikasi pengguna; buka langsung di `https://DOMAIN-KAMU/admin.html`.

Yang bisa dilihat admin: ringkasan (total akun, online sekarang, login hari ini, aktif 7 hari, akun baru, cara masuk, perangkat, bahasa), **daftar akun yang pernah masuk** (nama, email, Google/email, tanggal daftar, login terakhir, jumlah login, perangkat, status online), serta **masukan** (nilai, saran/kritik, kuesioner; tandai dibaca/selesai, balas, hapus, ekspor CSV).
Data keuangan pengguna (transaksi, dompet, dll.) tetap privat dan TIDAK bisa dibaca admin.

Cara memasang:
1. Upload semua file (termasuk `admin.html`, `admin-app.js`, `admin-app.css`, `presence.js`) ke GitHub/Vercel.
2. Pastikan `window.DUITKU_DEV_EMAIL` di `firebase-config.js` = email admin.
3. Firestore → **Rules**, ganti isinya dengan ini (ganti email bila berbeda), lalu **Publish**:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    function isAdmin() {
      return request.auth != null
        && request.auth.token.email == 'fadhilabyan2008@gmail.com'
        && request.auth.token.email_verified == true;
    }
    match /users/{uid}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
    match /duitku_users/{uid} {
      allow create: if request.auth != null && request.auth.uid == uid
        && !('blocked' in request.resource.data)
        && !('forceLogoutAt' in request.resource.data)
        && !('manual' in request.resource.data);
      allow update: if (request.auth != null && request.auth.uid == uid
        && !request.resource.data.diff(resource.data).affectedKeys()
             .hasAny(['blocked', 'forceLogoutAt', 'manual']))
        || isAdmin();
      allow create, delete: if isAdmin();
      allow read: if isAdmin() || (request.auth != null && request.auth.uid == uid);
    }
    match /duitku_feedback/{id} {
      allow create: if isAdmin() || (request.auth != null && request.resource.data.uid == request.auth.uid);
      allow read: if isAdmin() || (request.auth != null && resource.data.uid == request.auth.uid);
      allow update, delete: if isAdmin();
    }
    match /duitku_announce/{id} {
      allow read: if true;
      allow write: if isAdmin();
    }
    match /duitku_trash/{id} {
      allow read, write: if isAdmin();
    }
    match /duitku_usage/{day} {
      allow read: if isAdmin();
      allow create, update: if request.auth != null
        && day.matches('^[0-9]{4}-[0-9]{2}-[0-9]{2}$')
        && request.resource.data.keys().hasOnly(['sessions','dash','tx','cal','wal','stat','intel','bud','goal','debt','rec','rep','wrap','game','set']);
    }
    match /duitku_admin_notes/{id} {
      allow read, write: if isAdmin();
    }
    match /duitku_admin_log/{id} {
      allow read, create: if isAdmin();
    }
  }
}
```
4. Buka `/admin.html`, masuk dengan Google memakai akun admin (atau email/kata sandi yang sudah terverifikasi).
5. Pastikan domain Vercel ada di **Authentication → Settings → Authorized domains**.

Catatan privasi: aplikasi mencatat email dan nama akun pengguna ke koleksi `duitku_users` saat mereka masuk (`presence.js`). Sebutkan ini di Persetujuan Penggunaan / Kebijakan Privasi bila aplikasi dipakai orang lain. Akun yang sudah ada baru tercatat setelah mereka membuka DuitKu versi ini dan login.
Bila muncul "Firestore meminta indeks", klik tautan pada konsol peramban (F12) sekali saja.
