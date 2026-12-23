# Letter Lifeline

**Understand any official letter before the deadline.**

- Live app: [letter-lifeline.vercel.app](https://letter-lifeline.vercel.app)
- Contributing: [CONTRIBUTING.md](CONTRIBUTING.md)
- Report a problem or suggest an idea: [Issues](https://github.com/netEmmanuel/letter-lifeline/issues)

Letter Lifeline is an open source web app that turns an official UK letter into a clear action plan. Take a photo of a letter from a council, the DWP, the NHS, HMRC, a school or a parking company, choose a language, and find out what it means, when to act and what to do first.

It is built for people who are new to the UK, and for anyone who finds official letters hard.

| Add a letter | See what it is and the deadline | Know what to do first |
|---|---|---|
| ![Home screen](screenshots-v2/1-home.jpg) | ![Is it real, what is it, and the deadline](screenshots-v2/3-is-it-real-what-is-it-deadline.jpg) | ![The first step and how to contact the sender](screenshots-v2/4-do-this-first-and-how-to-contact.jpg) |

*The letters in these screenshots are made up.*

## Key features

- **Action plans, not just translations**: who sent the letter, whether you have to pay or reply, the deadline, the first step, and what happens if you do nothing.
- **20 languages**: including Urdu, Bengali, Polish, Yoruba, Arabic and Ukrainian, with right-to-left layouts where needed.
- **Scam warnings**: each letter is checked for common warning signs, such as unusual payment links or requests for gift cards.
- **Help with replying**: a ready-to-send reply in English, and what to say if you phone.
- **Checks that don't rely on AI**: only known official websites become links, hard-to-read photos show a warning, and passed deadlines are flagged.

## Getting started

You need [Node.js](https://nodejs.org) 20 or later and a [Gemini API key](https://aistudio.google.com/apikey).

```bash
git clone https://github.com/netEmmanuel/letter-lifeline.git
cd letter-lifeline
npm install
cp .env.example .env
```

Add your key to `.env`, then start the app:

```bash
npm run dev
```

Open http://localhost:8787 and choose **Try a sample letter**.

## How it works

| File | What it does |
|---|---|
| `public/index.html` | The whole front end: page, styles and browser code, with no build step |
| `api/explain.js` | Sends the letter to Google Gemini and returns a structured action plan |
| `dev-server.mjs` | Runs both on your computer for development |

To deploy your own copy on Vercel, import the repository and set `GEMINI_API_KEY` as an environment variable.

## Contributing

Contributions are welcome, and **you don't need to write code to help**. You can:

- **Check a language you speak.** Tell us where the wording is wrong, unnatural or confusing.
- **Share what you know about UK letters.** Housing, benefits, tax, immigration, parking and court letters all have rules we need to get right.
- **Report a wrong or unclear answer.** This is one of the most useful things you can do.
- **Improve the app.** Tests, accessibility, new languages and better photo handling are all good places to start.

Read the [contributing guide](CONTRIBUTING.md) to get set up and send your first change.

**Never post a real letter in an issue or pull request.** Use a made-up one instead.

## Privacy and safety

Letters are sent to Google's Gemini API to be read. This app does not store them. Cover names, bank details and National Insurance numbers before uploading a letter.

AI can make mistakes. Letter Lifeline is a helper, not a lawyer or adviser. For court, eviction, bailiff or debt letters, get free advice from [Citizens Advice](https://www.citizensadvice.org.uk/).

## License

[MIT](LICENSE)
