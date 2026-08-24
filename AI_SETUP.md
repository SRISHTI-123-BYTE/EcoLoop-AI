# Real AI analysis setup

The frontend calls the Firebase Function `analyzeResource`. The function verifies the Firebase ID token and resource ownership before calling Gemini, so the Gemini key is never shipped to the browser.

## Deploy

Use Node 20 for Firebase Functions, then run from the project root:

```powershell
Set-Location functions
npm install
Set-Location ..
firebase functions:secrets:set GEMINI_API_KEY
firebase deploy --only functions,firestore:rules,hosting
```

Enter the Gemini API key only in the Firebase CLI prompt. Do not put it in `.env` or frontend code.

The frontend defaults to:

`https://us-central1-ecoloopai-d7348.cloudfunctions.net/analyzeResource`

To use another region or local emulator, set `VITE_AI_ANALYSIS_ENDPOINT` in a local `.env` file.