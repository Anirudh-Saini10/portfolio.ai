# Portfolio.AI Frontend (Next.js 14)

Cyberpunk-themed AI portfolio. Talks to the FastAPI RAG backend and proxies TTS
through a server-side route to keep the fal.ai (Kokoro TTS) key off the browser.

## Setup

```powershell
cd frontend
npm install
copy .env.example .env.local
# fill NEXT_PUBLIC_API_URL, FAL_KEY (optional), NEXT_PUBLIC_EMAILJS_*
npm run dev
```

Open http://localhost:3000.

## Environment

| Variable                  | Purpose                                           | Side    |
| ------------------------- | ------------------------------------------------- | ------- |
| `NEXT_PUBLIC_API_URL`     | FastAPI backend base URL                          | Public  |
| `FAL_KEY`                 | fal.ai key for Kokoro TTS (optional)              | Server  |
| `KOKORO_VOICE`            | Default `am_adam`                                 | Server  |
| `KOKORO_MODEL`            | Default `fal-ai/kokoro/american-english`          | Server  |
| `NEXT_PUBLIC_EMAILJS_*`   | EmailJS service/template/public key               | Public  |

## Deploy (Vercel)

1. Import this `frontend/` folder as a Vercel project.
2. Set the env vars above in the Vercel dashboard.
3. Deploy. The TTS proxy route runs on Vercel's server — your API key never
   reaches the browser. Without `FAL_KEY`, voice falls back to browser speech.

## Notes

- The avatar is a CSS/SVG animation that switches between `idle`, `thinking`,
  `speaking`, and `error` states. Swap to a real Lottie JSON later if you want
  a custom character — `lottie-react` is already installed.
- The backend health endpoint is pinged on first load (`BackendWaker`) to
  hide Hugging Face Spaces cold-start lag.
