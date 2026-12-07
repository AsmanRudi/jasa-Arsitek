# Integrasi AI multi-provider

Halaman **Super Admin → Pengaturan → Integrasi AI** mengatur model, status, dan rute chatbot/terjemahan. API key tidak dimasukkan ke dashboard dan tidak disimpan di PostgreSQL. Simpan setiap key sebagai secret environment server di VPS atau secret manager hosting.

## Nama environment provider

| Provider | Environment variable |
| --- | --- |
| Gemini | `GEMINI_API_KEY` |
| OpenAI | `OPENAI_API_KEY` |
| Claude | `ANTHROPIC_API_KEY` |
| DeepSeek | `DEEPSEEK_API_KEY` |
| Groq | `GROQ_API_KEY` |
| OpenRouter | `OPENROUTER_API_KEY` |
| xAI | `XAI_API_KEY` |
| Mistral | `MISTRAL_API_KEY` |
| Vercel AI Gateway | `AI_GATEWAY_API_KEY` atau autentikasi OIDC Vercel |

Tambahkan secret melalui panel environment VPS/hosting, batasi akses ke operator tepercaya, lalu restart/redeploy aplikasi sesuai prosedur hosting. Jangan menaruh nilai key di Git, file `.env.example`, dashboard web, chat, tiket, atau log. `.env.example` hanya mencantumkan nama variabel kosong.

Untuk Gateway, `AI_GATEWAY_MODEL` dapat menentukan model default. Provider lain memakai model ID yang disetel di dashboard. Setelah key tersedia di server, Super Admin dapat menyimpan model dan tarif opsional, menguji koneksi, lalu memilih provider utama/cadangan untuk chatbot dan terjemahan secara terpisah. Rute hanya menerima provider aktif yang memiliki environment key.

## Kontrol dan batas runtime

- Endpoint provider dipatok server; browser tidak dapat menentukan URL provider. Mutasi memerlukan Super Admin, same-origin, rate limit, dan autentikasi ulang.
- Timeout, retry terbatas, output token maksimum, sanitasi pola PII, knowledge base, dan fallback WhatsApp tetap berlaku.
- Log penggunaan hanya menyimpan provider, model, token, durasi, hasil, dan estimasi biaya jika tarif disetel. Prompt, jawaban, dan key tidak dicatat.
- Bila key belum dikonfigurasi, status provider menunjukkan belum siap dan koneksi live tidak tersedia. CMS tetap dapat memakai teks Inggris manual/fallback; chatbot tetap menyediakan jalur WhatsApp.

## Perubahan dari penyimpanan database

Dashboard tidak pernah menerima atau menyimpan API key. Karena itu `AI_CREDENTIALS_MASTER_KEY` tidak diperlukan. Kolom enkripsi nullable dari migrasi lama tidak dipakai runtime dan dibiarkan tanpa perubahan agar tidak melakukan migrasi destruktif terhadap database yang sudah ada.

Uji koneksi live memerlukan key provider milik pemilik yang dipasang langsung di secret manager VPS/hosting; jangan kirim key lewat chat.
