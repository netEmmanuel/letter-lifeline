# Contributing to Letter Lifeline

Thank you for helping. A missed deadline can cost someone money, or even their home, so every clearer sentence and corrected fact matters.

- [Ways to help without code](#ways-to-help-without-code)
- [Protect people's privacy](#protect-peoples-privacy)
- [Set up the project](#set-up-the-project)
- [Good places to start](#good-places-to-start)
- [Add a language](#add-a-language)
- [Change what the AI says](#change-what-the-ai-says)
- [Send a pull request](#send-a-pull-request)

## Ways to help without code

[Open an issue](https://github.com/netEmmanuel/letter-lifeline/issues/new/choose) to:

- report an answer that was wrong, vague or hard to follow
- correct wording in a language you speak
- point out a UK rule, deadline or phone number that is missing or out of date, with a link to an official source
- ask for a new language or a type of letter

## Protect people's privacy

Never put a real letter, or anyone's personal details, in an issue, pull request, screenshot or test. This repository is public, and its history is permanent.

Make up a letter instead. Use a sender such as "Example City Council", a phone number such as 0121 000 0000, and write SAMPLE on it. Use made-up letters when testing with your own Gemini key too.

Never commit an API key. `.env` is already ignored by Git.

## Set up the project

You need Node.js 20 or later and a [Gemini API key](https://aistudio.google.com/apikey).

1. Fork this repository on GitHub, then clone your fork:

   ```bash
   git clone https://github.com/YOUR-USERNAME/letter-lifeline.git
   cd letter-lifeline
   npm install
   cp .env.example .env
   ```

2. Add your key to `.env`.
3. Run `npm run dev` and open http://localhost:8787.

After changing `api/explain.js`, stop the server with Ctrl+C and start it again. For changes to `public/index.html`, refresh the page.

If you see "Lots of people are using this right now", Gemini is busy or your key has reached its limit. Wait a minute and try again.

## Good places to start

- **Tests.** There are none yet. The language check, link rules and passed-deadline warning are good first candidates.
- **Accessibility.** Try the app with a screen reader, a keyboard only, or large text.
- **Page text.** Answers are translated, but the buttons and headings are still in English.
- **Sample letters.** Add more made-up examples, such as NHS, school or HMRC letters.

For anything large, open an issue first so we can agree on the approach before you spend time on it.

## Add a language

1. In `public/index.html`, add an `<option>` to the language list.
2. In the same file, add its code to `LANGCODE`, which is used for reading aloud.
3. If it is written right to left, add it to `RTL`.
4. If it doesn't use the Latin alphabet, add its script to `SCRIPT` in `api/explain.js`. This is how the app notices an answer in the wrong language.
5. Test at least two made-up letters, and ask a fluent speaker to read the answers if you can.

Use exactly the same language name in every place.

## Change what the AI says

The instructions are in `SYSTEM`, and the shape of the answer is in `SCHEMA`, both in `api/explain.js`.

- Link to an official source, such as GOV.UK, for any new fact about UK rules.
- Keep the wording simple enough for a 9-year-old to read.
- Keep the rules that stop the AI guessing amounts, dates, phone numbers and web addresses.
- Test a genuine-looking letter, a scam message and something that isn't a letter, in English and one other language. Answers vary, so try each more than once.

## Send a pull request

1. Create a branch: `git checkout -b short-description`
2. Make one focused change.
3. Test it with a made-up letter. If you changed the page, check it at phone width (360 px) too.
4. Push your branch and open a pull request that says what changed, why, and how you tested it. Add a screenshot for visual changes.

You're welcome to use AI tools, but please understand and test what you submit.

This is a small project, so a reply may take a few days. We may ask for changes before merging.

Please be kind and patient. Many people here are writing in their second or third language.

By contributing, you agree that your work is shared under the project's [MIT License](LICENSE).
