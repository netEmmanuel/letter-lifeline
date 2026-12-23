# Letter Lifeline

**Understand any official letter before the deadline.**

Letter Lifeline helps people who are new to the UK, and anyone who finds official letters hard, work out what a letter means and exactly what to do next. Take a photo of a letter from a council, the DWP, the NHS, HMRC, a school or a parking company, choose a language, and get a clear action plan.

| Add a letter | What it is and the deadline | What to do first |
|---|---|---|
| ![Home screen](screenshots-v2/1-home.jpg) | ![Is it real, what is it, deadline](screenshots-v2/3-is-it-real-what-is-it-deadline.jpg) | ![First step and contacts](screenshots-v2/4-do-this-first-and-how-to-contact.jpg) |

The letters in the screenshots are fictional samples.

## What you get

- What the letter is, who sent it, and whether you have to pay or reply
- The deadline, the amount, and what happens if you do nothing
- The first step to take, with the contact details printed on the letter
- Scam warning signs
- UK terms explained in plain words, and your rights
- A ready-to-send reply in English, and what to say on the phone
- 20 languages, including Urdu, Bengali, Polish, Yoruba, Arabic and Ukrainian

## Safety

AI can make mistakes, so some checks don't depend on it:

- Only known official domains are clickable. Other web addresses are shown as plain text with a reminder to check them against the letter.
- A warning appears when a photo is hard to read or a deadline has already passed.
- Answers that come back in the wrong language are detected and retried.

Letters are sent to Google's Gemini API to be read, and this app does not store them. Cover names, bank details and National Insurance numbers before uploading.

Letter Lifeline is a helper, not a lawyer or adviser. For court, eviction, bailiff or debt letters, get free advice from [Citizens Advice](https://www.citizensadvice.org.uk/).

## Run it locally

You need Node.js 20 or later and a [Gemini API key](https://aistudio.google.com/apikey).

```bash
npm install
cp .env.example .env   # then add your key
npm run dev            # http://localhost:8787
```

## How it works

- `public/index.html`: the whole front end, with no build step
- `api/explain.js`: a serverless function that sends the letter to Gemini and returns a structured action plan, trying another model if one is busy
- `dev-server.mjs`: a small local server for development

To deploy on Vercel, import the repository and set `GEMINI_API_KEY` as an environment variable.
