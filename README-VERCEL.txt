AUDEN AI — VERCEL DEPLOY PACKAGE

This package is converted for Vercel hosting.

FILES
- index.html       Frontend
- api/chat.js      OpenRouter chat endpoint (/api/chat)
- api/tts.js       ElevenLabs text-to-speech endpoint (/api/tts)
- vercel.json      Vercel project configuration
- .env.example     Names of environment variables (no secrets)

UPLOAD TO GITHUB
1. Extract this ZIP.
2. Upload the CONTENTS of the AUDEN-AI-Vercel folder to the ROOT of a GitHub repository.
   index.html and the api folder must be at the repository root.
3. In Vercel, choose Add New > Project and import that GitHub repository.
4. Framework Preset: Other. Leave Build Command and Output Directory empty/default unless Vercel asks otherwise.
5. Deploy.

ADD ENVIRONMENT VARIABLES IN VERCEL
Open Project > Settings > Environment Variables and add:

Required:
- OPENROUTER_API_KEY = your NEW OpenRouter API key
- ELEVENLABS_API_KEY = your ElevenLabs API key

Optional:
- OPENROUTER_MODEL = openrouter/free
- ELEVENLABS_VOICE_ID = c6SfcYrb2t09NHXiT80T
- APP_URL = your deployed site URL

Select Production (and Preview too if you want preview deployments to work).
After adding/changing variables, redeploy the project.

IMPORTANT
- Do not put API keys in index.html or commit real keys to GitHub.
- The OpenRouter key previously pasted into chat should be revoked/rotated. Use a new key.
- Vercel Functions are served from /api/chat and /api/tts automatically.
- This package is prepared for Vercel; it is not deployed until you import the GitHub repository and configure secrets in your Vercel account.
