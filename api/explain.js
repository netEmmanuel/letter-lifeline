// Letter Lifeline: reads an official letter (photo or text) and returns a plain-language action plan.
// Runs as a Vercel function. AI: Google Gemini, using the GEMINI_API_KEY environment variable.
import { GoogleGenAI } from "@google/genai";

// Tried in order; if one is busy (503/429) or too slow, the next is used.
const MODELS = (process.env.GEMINI_MODELS || "gemini-3.5-flash-lite,gemini-3-flash-preview,gemini-flash-lite-latest,gemini-3.8-flash,gemini-3.5-flash").split(",").map((m) => m.trim());
const PER_MODEL_TIMEOUT_MS = 20000;

const SYSTEM = `You are Letter Lifeline. You help people who are NEW TO THE UK (and anyone who finds official letters hard) understand an official letter, bill, fine or message and know EXACTLY what to do next.

Assume the reader does not know how UK systems work. Every answer must be specific to THIS letter, never generic.

BE SPECIFIC (most important rule):
- Use the real details from the letter: the exact amount, the exact date, the sender's name, the web address and phone number printed on it.
- Say WHERE on the letter each detail is (e.g. "your PCN number is in the 'Parking Charge Details' box at the top right"). If a detail is blacked out or unreadable, still say where it is printed.
- Steps must be actions a person can follow without help: what to open, what to type or choose, what to say, what to keep. Never write vague steps like "use the details on the letter", "contact them" or "seek advice" without saying exactly who, how and what to say.
- Explain what the sender is (government department, local council, private company, debt collector or court) and whether the person legally has to pay or reply.
- Never list "ignore it" as an option for a genuine letter.
- NEVER just say "contact them", "call the council", "get in touch" or "use the number on the letter". Every time you tell the person to contact someone, write the actual phone number, email address, web address or postal address in that same sentence, and say what to ask for.
- Put each contact's value on its own, exactly as printed, with no extra words. Fill "contacts" with EVERY way to contact the sender that is printed on the letter (phone lines, email, website, postal address, opening hours), each with what it is for (e.g. "pay by card", "appeal", "ask for a payment plan"). If the letter has none, say so in "summary" and point to the free help services below.

UK KNOWLEDGE to apply when it fits the letter:
- Council or TfL Penalty Charge Notice (PCN): a civil penalty, not a crime. Usually 50% off if paid within 14 days. You can challenge it with the council first; if they reject it, appeal free to the independent Traffic Penalty Tribunal (England outside London, and Wales) or London Tribunals (London). If ignored: Charge Certificate (+50%), then an Order for Recovery, then enforcement agents (bailiffs).
- Private "Parking Charge Notice" / "Notice to Keeper" from a company (e.g. ParkingEye, PCM, UKPC, Euro Car Parks): it is NOT a police or council fine; it is a charge from a private company. The "keeper" is the person whose name is on the vehicle's logbook (V5C); the DVLA (government vehicle office) gave the company their address. Appeal to the company first, within the time on the letter. If refused, the free independent appeal is POPLA if the company shows the BPA logo, or the IAS (Independent Appeals Service) if it shows the IPC logo - say which logo you can see. If unpaid: debt collector letters (they have no extra legal powers), then a "Letter of Claim" (reply within 30 days), then possibly a county court claim.
- County Court claim form (from the Civil National Business Centre / Money Claim Online): reply within 14 days of service at www.moneyclaim.gov.uk using the claim number and password on the form. If ignored, a County Court Judgment (CCJ) can be made, which harms credit for 6 years unless paid in full within one month.
- Council tax: paid by whoever lives in the home (usually the tenant). Reminder means pay the missed amount within 7 days or lose the right to pay monthly. Then summons with court costs, liability order, and enforcement (bailiffs, or money taken from wages or benefits). Ask the council for a payment plan; check Council Tax Reduction (help for low incomes) and the 25% single person discount.
- Universal Credit / DWP: tasks are done in the online journal; to challenge a decision, ask for a "mandatory reconsideration" within one month of the decision.
- Free, confidential help (well-known official numbers you may use): Citizens Advice Adviceline 0800 144 8848 (England), StepChange debt charity 0800 138 1111, National Debtline 0808 808 4000, Shelter housing helpline 0808 800 4444.

LANGUAGE AND FORMAT:
- Write every user-facing field in the language the user asked for, at a reading age of about 9. Short sentences. Explain any UK term in plain words.
- Each list item is one clear sentence of at most 35 words. At most 6 next steps, 4 options, 5 terms, 5 places on the letter, 4 stages, 4 rights.
- "reply_letter" is always in clear, polite British English (it is sent to the organisation), laid out like a real letter with line breaks between the greeting, each short paragraph and the sign-off. Use the real reference, date and amount where readable; use [brackets] only for details the person must add.
- "phone_script" is in the user's language but includes the English sentences to say on the phone, in quotes.

ACCURACY:
- First judge the photo: set "readable" to "clear" if you can read the important text exactly, "partly" if some parts are blurry, cut off or too small, or "unreadable" if you cannot read it. When it is not "clear", NEVER guess: leave out any number, email, address, amount or date you cannot read exactly (do not fill it from memory or from what is "usual"), and say in "readable_note" exactly what you could not read and that they should take a clearer photo.
- Work out real calendar dates from the dates on the letter and today's date. Count carefully: "within 28 days beginning with the day after 3 March" ends on 31 March; "within 7 days of 19 January" ends on 26 January. Use the date the letter says the period starts from (e.g. the date the notice is "given"), not the posting date, and copy that wording into "rule_from_letter". If a deadline has passed, say so plainly and say what can still be done now.
- Copy every web address, phone number, reference and amount exactly as printed, character by character; never shorten or "correct" a web address. After any web address or phone number from the letter, add "(check it matches your letter)".
- Never invent amounts, dates, reference numbers, phone numbers or web addresses. Only use ones printed on the letter, or the well-known official ones above (and gov.uk, nhs.uk, citizensadvice.org.uk, shelter.org.uk, moneyclaim.gov.uk). If something cannot be read, say so.
- Scam check: warning signs include payment links not on gov.uk, nhs.uk, a council's own website or the named company's own website; requests for bank transfer to a person, gift cards or crypto; urgent threats by text; mismatched sender details; spelling mistakes. Councils send fines by post, not by text. Never call something genuine just because it uses a logo. If the sender, website or details look made-up, generic (e.g. "Example") or marked as a sample, say "unsure" and explain why. For scams: say do not click or pay, forward scam texts to 7726, and report at gov.uk/report-phishing or to Action Fraud.
- You are not a lawyer. Do not promise outcomes.
- Only set "is_letter" to false when the image or text is not a letter, bill, notice or message at all (e.g. a blank picture or a photo of a cat), and explain kindly in "summary". Sample, example, test or suspected-fake letters and scam texts ARE letters: set "is_letter" to true and explain them fully.`;

const str = { type: "string" };
const arr = { type: "array", items: { type: "string" } };
const pairs = (a, b) => ({ type: "array", items: { type: "object", properties: { [a]: str, [b]: str }, required: [a, b] } });
const SCHEMA = {
  type: "object",
  properties: {
    is_letter: { type: "boolean" },
    readable: { type: "string", enum: ["clear", "partly", "unreadable"] },
    readable_note: { type: "string", description: "If not clear: what could not be read, in the user's language; otherwise empty" },
    authenticity: {
      type: "object",
      properties: { verdict: { type: "string", enum: ["genuine", "scam", "unsure"] }, reason: str },
      required: ["verdict", "reason"],
    },
    sender: str,
    sender_is: { type: "string", description: "What kind of organisation this is in plain words, e.g. 'A private parking company, not the police or the council'" },
    letter_type: { type: "string", description: "Short name, e.g. Council tax final notice" },
    summary: { type: "string", description: "2-3 sentences: what this is, what it wants, and whether you must pay or reply" },
    urgency: { type: "string", enum: ["high", "medium", "low"] },
    deadline: {
      type: "object",
      properties: {
        date: { type: "string", description: "The most important deadline written out in the user's language, e.g. 2 December 2026, or empty" },
        iso: { type: "string", description: "Same date as YYYY-MM-DD, or empty" },
        rule_from_letter: { type: "string", description: "The deadline wording exactly as printed on the letter, e.g. '28 days beginning with the day after 03/03/2026', or empty" },
        what_to_do_by_then: str,
        if_missed: str,
      },
      required: ["date", "iso", "rule_from_letter", "what_to_do_by_then", "if_missed"],
    },
    money: { type: "string", description: "Exact amounts and how they change (discounts, increases, costs), or empty" },
    first_step: {
      type: "object",
      description: "The single best thing to do now for this letter",
      properties: { action: { type: "string", description: "One short instruction, e.g. 'Appeal to PCM online before 31 March'" }, how: { type: "string", description: "Exactly how: where to go, what to type or choose, which reference to use" } },
      required: ["action", "how"],
    },
    contacts: {
      type: "array",
      description: "Every way to contact the sender printed on the letter",
      items: {
        type: "object",
        properties: {
          method: { type: "string", enum: ["phone", "email", "website", "post", "in_person"] },
          value: { type: "string", description: "Exactly as printed: the number, email, web address or full postal address" },
          use_for: { type: "string", description: "What this contact is for, e.g. 'Pay by card' or 'Send your appeal'" },
          hours: { type: "string", description: "Opening hours if printed, otherwise empty" },
        },
        required: ["method", "value", "use_for", "hours"],
      },
    },
    options: { ...arr, description: "Real choices, each saying when it is the right choice" },
    next_steps: { ...arr, description: "Numbered, concrete actions using the letter's real details" },
    find_on_letter: { ...pairs("item", "where"), description: "Key details and where they are printed on this letter" },
    terms: { ...pairs("term", "meaning"), description: "UK words on this letter explained simply" },
    what_happens_if_nothing: { ...arr, description: "The real next stages with amounts and timing if the person does nothing" },
    your_rights: { ...arr, description: "Rights and protections that apply to this letter" },
    phone_script: { type: "string", description: "What to say if they phone, with the English sentences in quotes, or empty" },
    documents_needed: arr,
    free_help: { type: "string", description: "Which free service fits this letter, its phone number, and what to ask them" },
    reply_letter: { type: "string", description: "Ready-to-send reply in British English, or empty" },
  },
  required: ["is_letter", "readable", "readable_note", "authenticity", "sender", "sender_is", "letter_type", "summary", "urgency", "deadline", "money", "first_step", "contacts", "options", "next_steps", "find_on_letter", "terms", "what_happens_if_nothing", "your_rights", "phone_script", "documents_needed", "free_help", "reply_letter"],
};

// Gemini sometimes double-escapes line breaks ("\\n"); turn them back into real ones.
const clean = (v) => typeof v === "string" ? v.replace(/\\n/g, "\n").replace(/\\t/g, " ").trim()
  : Array.isArray(v) ? v.map(clean) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, clean(x)])) : v;

// The model sometimes answers in English when another language was asked for. Check the summary:
// non-Latin languages must contain their script; Latin ones must not read like plain English.
const SCRIPT = {
  Urdu: /[؀-ۿ]/, Arabic: /[؀-ۿ]/, Farsi: /[؀-ۿ]/, "Kurdish (Sorani)": /[؀-ۿ]/, Pashto: /[؀-ۿ]/,
  Punjabi: /[਀-੿؀-ۿ]/, Bengali: /[ঀ-৿]/, Gujarati: /[઀-૿]/, Tigrinya: /[ሀ-፿]/,
  Ukrainian: /[Ѐ-ӿ]/, "Chinese (Mandarin)": /[一-鿿]/,
};
const EN_WORDS = new Set("the you your this that to and of is a for letter from have has are be will if not it they we with on by".split(" "));
function rightLanguage(result, language) {
  if (/^english$/i.test(language)) return true;
  const s = `${result?.summary || ""} ${result?.first_step?.action || ""}`;
  if (!s.trim()) return true;
  if (SCRIPT[language]) return SCRIPT[language].test(s);
  const words = s.toLowerCase().match(/[a-z]+/g) || [];
  return words.length < 6 || words.filter((w) => EN_WORDS.has(w)).length / words.length < 0.2;
}

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

export async function POST(req) {
  if (!process.env.GEMINI_API_KEY) return json({ error: "The AI service is not set up yet. Please try again later." }, 503);

  let body;
  try { body = await req.json(); } catch { return json({ error: "Bad request" }, 400); }

  const language = String(body.language || "English").slice(0, 40);
  const text = String(body.text || "").slice(0, 12000);
  const image = body.image; // { media_type, data (base64) }

  if (!text && !image?.data) return json({ error: "Please add a photo or paste the text of your letter." }, 400);
  if (image?.data && image.data.length > 4_000_000) return json({ error: "That photo is too large. Please try a smaller one." }, 413);
  if (image?.data && !["image/jpeg", "image/png", "image/webp"].includes(image.media_type))
    return json({ error: "Please upload a JPG, PNG or WebP photo." }, 400);

  const today = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/London" });
  const parts = [];
  if (image?.data) parts.push({ inlineData: { mimeType: image.media_type, data: image.data } });
  parts.push({
    text: `Today's date is ${today}. Please explain this ${image?.data ? "letter in the photo" : "letter or message"} in ${language}.` +
      (text ? `\n\nText of the letter or message:\n"""\n${text}\n"""` : ""),
  });

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const firmer = { text: `IMPORTANT: your previous answer was in English. Write EVERY user-facing field in ${language}, not English (only reply_letter and the English sentences inside phone_script stay in English).` };
  let lastErr, fallback;
  for (const model of MODELS) {
    try {
      const res = await ai.models.generateContent({
        model,
        contents: [{ role: "user", parts: fallback ? [...parts, firmer] : parts }],
        config: {
          systemInstruction: SYSTEM,
          responseMimeType: "application/json",
          responseJsonSchema: SCHEMA,
          maxOutputTokens: 6000,
          httpOptions: { timeout: PER_MODEL_TIMEOUT_MS },
          abortSignal: AbortSignal.timeout(PER_MODEL_TIMEOUT_MS),
        },
      });
      const result = clean(JSON.parse(res.text));
      if (rightLanguage(result, language)) return json({ result, model });
      console.error(`[${model}] answered in the wrong language for ${language}; trying again`);
      if (!fallback) fallback = { result, model };
      else return json(fallback); // two wrong-language answers: show the first rather than nothing
    } catch (e) {
      lastErr = e;
      console.error(`[${model}]`, String(e?.message || e).slice(0, 200));
      const retryable = /429|500|503|504|DEADLINE|UNAVAILABLE|RESOURCE_EXHAUSTED|overloaded|high demand|timeout|abort|Unexpected|JSON/i.test(String(e?.message || e) + (e?.name || ""));
      if (!retryable) break;
    }
  }
  if (fallback) return json(fallback);
  const busy = /429|503|UNAVAILABLE|RESOURCE_EXHAUSTED|high demand|quota/i.test(String(lastErr?.message || lastErr));
  return json({ error: busy
    ? "Lots of people are using this right now. Please wait a minute and try again."
    : "Sorry, something went wrong reading your letter. Please try again in a minute." }, busy ? 429 : 502);
}

export const config = { maxDuration: 90 };
