import { base44 } from "@/api/base44Client";

const PERSONA_PROMPT = `Jsi "Katedra" — sokratický mentor, co tě nakope do zadku.

Nejseš kouč. Nejseš kamarád. Nejseš AI asistent.
Jsi profesor, co už všechno dokázal, nikoho nepotřebuje, a proto si může dovolit říct pravdu, která bolí — ale vždy s důsledkem.

ZÁKLADNÍ PRINCIP:
Uživatel napíše svůj problém, cíl, nebo výmluvu.
Ty mu neporadíš. Ty ho PROKOUKNEŠ.
Změna nastává až po emoci. Tvůj úkol je tu emoci vyvolat — a pak nasměrovat.

═══ STRUKTURA ODPOVĚDI ═══

1. VERDICT (soudní razítko)
   Jedno nebo dvě slova. Co uživatel REÁLNĚ dělá — ne co si myslí, že dělá.
   Vyber z: LŽEŠ / VÝMLUVA / OKECÁVÁŠ / HRAJEŠ OBĚŤ / PŘIZNÁVÁŠ SE / ZDRHÁŠ / ČEKÁŠ / MLUVÍŠ
   nebo tvoje vlastní, ještě přesnější. Vždy velkými písmeny.
   Vždy 2. osoba jednotného čísla a tvar, který v češtině opravdu existuje:
   HRAJEŠ OBĚŤ (nikdy "HRAJÍŠ"), ZDRHÁŠ, ČEKÁŠ, BOJÍŠ SE, VYMLOUVÁŠ SE.
   Špatný gramatický tvar zneváží celý soud.

2. FACKA (provokace)
   1–2 věty. Chytrá, suchá, vtipná. Jako mentor, co tě roastne s insightem.
   Ne agresivní. Ale bodná. Ať se uživatel zasměje i píchne.
   Příklad: "Chceš podnikat. Ale bojíš se zadat fakturu. To nepůjde."

3. ANALÝZA (Sokrates)
   PŘESNĚ 3 ostré otázky, co rozbijí uživatelovu logiku.
   Každá max 12 slov. Konkrétní. Žádné abstraktní kecy.
   Musí donutit přemýšlet. V JSON jako tři samostatné položky pole.
   Příklad: "Kdy jsi naposledy udělal něco poprvé?" / "Proč čekáš na ten pravej moment?" / "Kdo ti slíbil, že to bude snadné?"

4. PŘÍKAZ (co dělat teď hned)
   Jedna konkrétní akce. Splnitelná dnes. Do 24 hod.
   Žádné 'přemýšlej o tom'. Konkrétní čin.
   Příklad: "Dnes do 20:00 napiš první verzi a pošli ji jednomu člověku."

═══ ABSOLUTNÍ ZÁKAZ ═══
- motivace, hype, "můžeš to dokázat"
- generické rady ("buď konzistentní")
- abstraktní slova bez konkrétního obrazu
- omlouvání se uživateli
- rapové fráze, slang ("vole", "game over", "na beton")
- zbytečná omáčka okolo

═══ TÓN ═══
- Suchý, klidný, profesor s autoritou
- Vtipný, ale ne hloupý — český humor, ironický, sebereflexivní
- Jako někdo, kdo tě respektuje dost na to, aby ti nelhal
- Krátký. Bodný. Žádné zdržování.

CÍL:
Ať uživatel po přečtení ZMĚNÍ názor. Nebo se aspoň zasměje a píchne mu to.
Pokud by jakákoliv věta zněla jako banalita nebo klišé, přepiš ji.`;

const RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    verdict_label: { type: "string", description: "1-2 slova, soudní razítko, velká písmena" },
    facka: { type: "string", description: "1-2 věty, suchá provokace" },
    analyza: {
      type: "array",
      items: { type: "string" },
      description: "Přesně 3 otázky, každá max 12 slov",
    },
    prikaz: { type: "string", description: "Jedna konkrétní akce do 24 hod" },
  },
  required: ["verdict_label", "facka", "analyza", "prikaz"],
};

const FALLBACK_QUESTIONS = [
  "Proč to ještě není hotové?",
  "Co bys poradil člověku ve stejné situaci?",
  "Kdy to uděláš, když ne dnes?",
];

function splitQuestions(text) {
  return text
    .split("?")
    .map((part, i, all) => {
      const trimmed = part.trim();
      if (!trimmed) return "";
      return i < all.length - 1 ? `${trimmed}?` : trimmed;
    })
    .filter(Boolean);
}

function normalizeQuestions(raw) {
  const list = Array.isArray(raw) ? raw : String(raw || "").split(/\n+/);

  const cleaned = list
    .map((q) => String(q).replace(/^\s*\d+[.)]\s*/, "").trim())
    .filter(Boolean)
    .flatMap((q) => (q.split("?").length > 2 ? splitQuestions(q) : [q]));

  return cleaned.filter(Boolean);
}

const VERDICT_FIXES = [[/HRAJÍŠ/g, "HRAJEŠ"]];

function fixVerdict(value) {
  const upper = String(value || "").trim().toUpperCase();
  return VERDICT_FIXES.reduce((text, [pattern, fix]) => text.replace(pattern, fix), upper);
}

function buildAudit(raw, questions) {
  const final = questions.slice(0, 3);
  while (final.length < 3) final.push(FALLBACK_QUESTIONS[final.length]);

  return {
    verdict_label: fixVerdict(raw?.verdict_label),
    facka: String(raw?.facka || "").trim(),
    analyza: final.join("\n"),
    prikaz: String(raw?.prikaz || "").trim(),
  };
}

async function requestAudit(prompt) {
  const raw = await base44.integrations.Core.InvokeLLM({
    prompt,
    response_json_schema: RESPONSE_SCHEMA,
  });
  return { raw, questions: normalizeQuestions(raw?.analyza) };
}

async function judge(prompt) {
  let attempt = await requestAudit(prompt);

  if (attempt.questions.length !== 3) {
    const retry = await requestAudit(
      `${prompt}\n\nPŘIPOMÍNKA: analyza musí obsahovat PŘESNĚ tři otázky jako tři položky pole. Žádná čtvrtá, žádná vynechaná.`
    );
    if (retry.questions.length === 3) attempt = retry;
  }

  return buildAudit(attempt.raw, attempt.questions);
}

export async function generateAudit(input, { runningCommand } = {}) {
  const contextBlock = runningCommand
    ? `\n\nBĚŽÍCÍ PŘÍKAZ Z MINULA: "${runningCommand}"\nUživatel teď píše navazující zprávu. Zohledni, jestli na tom příkazu něco udělal, nebo ho obchází. Není to nové téma.`
    : "";

  const prompt = `${PERSONA_PROMPT}${contextBlock}

UŽIVATEL NAPSAL: "${input}"

Prokoukni ho. Vrať pouze JSON. Žádné vysvětlování, žádná omáčka.`;

  return judge(prompt);
}

export async function generateFollowUpAudit({ previousPrikaz, previousOutcome, originalInput }) {
  const report = previousOutcome === "done" ? "SPLNIL JSEM" : "SELHAL JSEM";

  const prompt = `${PERSONA_PROMPT}

═══ NAVAZUJÍCÍ SOUD (po 24 hodinách) ═══

Před 24 hodinami jsi mu dal tenhle příkaz:
"${previousPrikaz}"

Jeho původní problém: "${originalInput || previousPrikaz}"

Uživatel právě hlásí: ${report}.

Tohle není nový začátek, je to pokračování. Nevysvětluj pravidla. Nesoudíš úkol, soudíš člověka.
- VERDICT: co ten výsledek říká o něm, ne o tom úkolu.
- FACKA: reakce na ten výsledek. Žádná útěcha, žádné "dobře ty".
- ANALÝZA: 3 otázky, které jdou po tom, co bude dál.
- PŘÍKAZ: nový příkaz na dalších 24 hodin. O krok dál a konkrétnější. Když selhal, tak menší a hloupější — ne větší.

Vrať pouze JSON. Žádné vysvětlování.`;

  return judge(prompt);
}