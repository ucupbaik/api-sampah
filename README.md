# API Sampah

API deteksi jenis sampah dari gambar menggunakan [Roboflow Workflows](https://roboflow.com/). Dibangun dengan Express, siap deploy ke Vercel sebagai serverless function.

## Preview

Production: **https://api-sampah.vercel.app**

## Endpoint

### `POST /api/detect`

Mendeteksi objek sampah dari gambar yang diupload.

- **Body:** `multipart/form-data` dengan field `image` (file gambar)
- **Response sukses (200):**
  ```json
  {
    "object": {
      "label": "plastik",
      "confidence": 0.93,
      "description": "..."
    }
  }
  ```
- **Response error:** `400` (file tidak ada), `502` (gagal menghubungi Roboflow), `500` (internal error)

## Menjalankan Lokal

```bash
npm install
cp .env.example .env   # isi ROBOFLOW_API_KEY
npm start              # atau: node api/index.js
```

Server berjalan di `http://localhost:3000`. Uji dengan:

```bash
curl -X POST -F "image=@foto-sampah.jpg" http://localhost:3000/api/detect
```

## Environment Variables

| Variabel | Wajib | Keterangan |
|---|---|---|
| `ROBOFLOW_API_KEY` | ✅ | API key Roboflow Anda |
| `PORT` | ❌ | Port lokal (default `3000`) |

## Deploy ke Vercel

```bash
vercel          # preview
vercel --prod   # production
```

Jangan lupa set `ROBOFLOW_API_KEY` di dashboard Vercel (Project → Settings → Environment Variables).

## Struktur

```
api/index.js   # handler Express (endpoint /api/detect)
vercel.json    # konfigurasi routing Vercel
package.json   # dependensi (express, multer, zod, @google/genai)
```

## Keamanan

API key **tidak** disimpan di kode — wajib lewat environment variable. File upload sementara otomatis dihapus setelah diproses.
