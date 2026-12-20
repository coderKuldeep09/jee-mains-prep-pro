import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { DatabaseSync } from "node:sqlite";

const CHAPTER_SLUG_MAP = {
  // Physics
  "alternating-current": "Electromagnetic Induction & AC",
  "atoms-and-nuclei": "Modern Physics",
  "capacitor": "Electrostatics",
  "center-of-mass": "Rotational Motion",
  "circular-motion": "Laws of Motion",
  "communication-systems": "Electromagnetic Waves",
  "current-electricity": "Current Electricity",
  "dual-nature-of-radiation": "Modern Physics",
  "electromagnetic-induction": "Electromagnetic Induction & AC",
  "electromagnetic-waves": "Electromagnetic Waves",
  "electronic-devices": "Semiconductors",
  "electrostatics": "Electrostatics",
  "geometrical-optics": "Ray and Wave Optics",
  "gravitation": "Gravitation",
  "heat-and-thermodynamics": "Thermodynamics",
  "laws-of-motion": "Laws of Motion",
  "magnetic-properties-of-matter": "Magnetic Effects of Current",
  "magnetics": "Magnetic Effects of Current",
  "motion-in-a-plane": "Kinematics",
  "motion-in-a-straight-line": "Kinematics",
  "properties-of-matter": "Properties of Matter & Fluids",
  "rotational-motion": "Rotational Motion",
  "simple-harmonic-motion": "SHM and Waves",
  "units-and-measurements": "Units and Dimensions",
  "vector-algebra": "Kinematics",
  "wave-optics": "Ray and Wave Optics",
  "waves": "SHM and Waves",
  "work-power-and-energy": "Work, Energy and Power",

  // Chemistry
  "alcohols-phenols-and-ethers": "Alcohols, Phenols and Ethers",
  "aldehydes-ketones-and-carboxylic-acids": "Aldehydes, Ketones and Carboxylic Acids",
  "basics-of-organic-chemistry": "General Organic Chemistry (GOC)",
  "biomolecules": "Biomolecules",
  "chemical-bonding-and-molecular-structure": "Chemical Bonding",
  "chemical-equilibrium": "Chemical & Ionic Equilibrium",
  "chemical-kinetics-and-nuclear-chemistry": "Chemical Kinetics",
  "chemistry-in-everyday-life": "Biomolecules",
  "compounds-containing-nitrogen": "Amines & Diazonium Salts",
  "coordination-compounds": "Coordination Compounds",
  "d-and-f-block-elements": "d and f Block Elements",
  "electrochemistry": "Electrochemistry",
  "environmental-chemistry": "p-Block Elements",
  "gaseous-state": "Chemical Thermodynamics",
  "haloalkanes-and-haloarenes": "Hydrocarbons & Haloalkanes",
  "hydrocarbons": "Hydrocarbons & Haloalkanes",
  "hydrogen": "Periodic Properties",
  "ionic-equilibrium": "Chemical & Ionic Equilibrium",
  "isolation-of-elements": "d and f Block Elements",
  "p-block-elements": "p-Block Elements",
  "periodic-table-and-periodicity": "Periodic Properties",
  "polymers": "Biomolecules",
  "practical-organic-chemistry": "General Organic Chemistry (GOC)",
  "redox-reactions": "Redox & Volumetric Analysis",
  "s-block-elements": "Periodic Properties",
  "solid-state": "Solutions & Colligative Properties",
  "solutions": "Solutions & Colligative Properties",
  "some-basic-concepts-of-chemistry": "Mole Concept & Stoichiometry",
  "structure-of-atom": "Atomic Structure",
  "surface-chemistry": "Chemical Kinetics",
  "thermodynamics": "Chemical Thermodynamics",

  // Mathematics
  "3d-geometry": "Vectors and 3D Geometry",
  "application-of-derivatives": "Application of Derivatives",
  "area-under-the-curves": "Indefinite & Definite Integration",
  "binomial-theorem": "Binomial Theorem",
  "circle": "Straight Lines and Circles",
  "complex-numbers": "Complex Numbers",
  "definite-integration": "Indefinite & Definite Integration",
  "differential-equations": "Differential Equations",
  "differentiation": "Limits, Continuity and Differentiability",
  "ellipse": "Conic Sections",
  "functions": "Sets, Relations and Functions",
  "height-and-distance": "Trigonometry",
  "hyperbola": "Conic Sections",
  "indefinite-integrals": "Indefinite & Definite Integration",
  "inverse-trigonometric-functions": "Trigonometry",
  "limits-continuity-and-differentiability": "Limits, Continuity and Differentiability",
  "logarithm": "Quadratic Equations",
  "mathematical-induction": "Sequences and Series",
  "mathematical-reasoning": "Sets, Relations and Functions",
  "matrices-and-determinants": "Matrices and Determinants",
  "parabola": "Conic Sections",
  "permutations-and-combinations": "Permutations and Combinations",
  "probability": "Probability and Statistics",
  "properties-of-triangle": "Trigonometry",
  "quadratic-equation-and-inequalities": "Quadratic Equations",
  "sequences-and-series": "Sequences and Series",
  "sets-and-relations": "Sets, Relations and Functions",
  "statistics": "Probability and Statistics",
  "straight-lines-and-pair-of-straight-lines": "Straight Lines and Circles",
  "trigonometric-functions-and-equations": "Trigonometry",
  "trigonometric-ratio-and-identites": "Trigonometry",
};

function mapChapter(subject, slug) {
  if (subject === "Mathematics" && slug === "vector-algebra") {
    return "Vectors and 3D Geometry";
  }
  return CHAPTER_SLUG_MAP[slug] || formatTitle(slug);
}

function formatTitle(slug) {
  return String(slug || "General")
    .replace(/[-_,]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .slice(0, 95);
}

function decodeHtmlEntities(s) {
  return s
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&deg;/gi, "°")
    .replace(/&times;/gi, "×")
    .replace(/&divide;/gi, "÷")
    .replace(/&plusmn;/gi, "±")
    .replace(/&le;/gi, "≤")
    .replace(/&ge;/gi, "≥")
    .replace(/&ne;/gi, "≠")
    .replace(/&alpha;/gi, "α")
    .replace(/&beta;/gi, "β")
    .replace(/&gamma;/gi, "γ")
    .replace(/&theta;/gi, "θ")
    .replace(/&pi;/gi, "π")
    .replace(/&Delta;/g, "Δ")
    .replace(/&lambda;/gi, "λ")
    .replace(/&mu;/gi, "μ")
    .replace(/&omega;/gi, "ω")
    .replace(/&Omega;/g, "Ω")
    .replace(/&rarr;/gi, "→");
}

function cleanText(raw) {
  if (!raw) return "";
  let s = String(raw);
  // Remove embedded images cleanly
  s = s.replace(/<img[^>]*>/gi, " ");
  // Convert HTML subscripts/superscripts to inline LaTeX
  s = s.replace(/<sub>(.*?)<\/sub>/gi, "$_{$1}$");
  s = s.replace(/<sup>(.*?)<\/sup>/gi, "$^{$1}$");
  // Convert line breaks and paragraphs
  s = s.replace(/<br\s*\/?>/gi, "\n");
  s = s.replace(/<\/(p|div|li|tr)>/gi, "\n");
  s = s.replace(/<(?:p|div|span|ul|ol|li|table|tbody|td|th|b|strong|i|em|u)[^>]*>/gi, "");
  s = s.replace(/<\/(?:span|ul|ol|table|tbody|td|th|b|strong|i|em|u)>/gi, "");
  s = decodeHtmlEntities(s);
  // Normalize \(...\) and \[...\] to $...$ and $$...$$
  s = s.replace(/\\\((.+?)\\\)/gs, (_, inner) => `$${inner.trim()}$`);
  s = s.replace(/\\\[(.+?)\\\]/gs, (_, inner) => `$$${inner.trim()}$$`);
  // Convert short single-line $$...$$ into inline $...$
  s = s.replace(/\$\$([^$\n]{1,120})\$\$/g, (_, inner) => `$${inner.trim()}$`);
  // Merge adjacent math chunks created by consecutive sub/sup e.g. $_2$$_4$ -> $_2$$_4$ works in MathText, keep clean
  s = s.replace(/[ \t]+/g, " ");
  s = s.replace(/ *\n */g, "\n");
  s = s.replace(/\n{3,}/g, "\n\n");
  return s.trim();
}

function parsePaperMeta(paperId) {
  const pid = String(paperId || "").trim();
  const yearMatch = pid.match(/(20\d{2})/);
  const year = yearMatch ? Number(yearMatch[1]) : null;
  if (!pid) return { year, shift: null };
  const pretty = pid
    .replace(/^jee-main-\d{4}-online-/i, "")
    .replace(/^jee-main-\d{4}-/i, "")
    .replace(/^aieee-/i, "AIEEE ")
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
  return { year, shift: pretty ? `${year ? year + " · " : ""}${pretty}`.slice(0, 60) : null };
}

function parseCsv(str) {
  const rows = [];
  let row = [];
  let val = "";
  let inQuotes = false;
  for (let i = 0; i < str.length; i++) {
    const c = str[i];
    if (inQuotes) {
      if (c === '"' && str[i + 1] === '"') {
        val += '"';
        i++;
      } else if (c === '"') {
        inQuotes = false;
      } else {
        val += c;
      }
    } else {
      if (c === '"') inQuotes = true;
      else if (c === ",") {
        row.push(val);
        val = "";
      } else if (c === "\r") {
      } else if (c === "\n") {
        row.push(val);
        rows.push(row);
        row = [];
        val = "";
      } else {
        val += c;
      }
    }
  }
  if (val.length > 0 || row.length > 0) {
    row.push(val);
    rows.push(row);
  }
  return rows;
}

function inferMath2025Chapter(qText) {
  const t = qText.toLowerCase();
  if (t.includes("matrix") || t.includes("matrices") || t.includes("determinant") || t.includes("adj("))
    return "Matrices and Determinants";
  if (t.includes("differential equation") || t.includes("\\frac{dy}{dx}") || t.includes("y'(x)"))
    return "Differential Equations";
  if (t.includes("\\int") || t.includes("integral") || t.includes("area bounded") || t.includes("area enclosed"))
    return "Indefinite & Definite Integration";
  if (t.includes("tangent") || t.includes("normal") || t.includes("maximum") || t.includes("minimum") || t.includes("decreasing") || t.includes("increasing"))
    return "Application of Derivatives";
  if (t.includes("\\lim") || t.includes("continuous") || t.includes("differentiable"))
    return "Limits, Continuity and Differentiability";
  if (t.includes("probability") || t.includes("dice") || t.includes("die") || t.includes("variance") || t.includes("mean") || t.includes("standard deviation"))
    return "Probability and Statistics";
  if (t.includes("parabola") || t.includes("ellipse") || t.includes("hyperbola") || t.includes("eccentricity") || t.includes("latus rectum"))
    return "Conic Sections";
  if (t.includes("circle") || t.includes("chord") || t.includes("straight line") || t.includes("triangle"))
    return "Straight Lines and Circles";
  if (t.includes("\\vec") || t.includes("vector") || t.includes("shortest distance") || t.includes("line \\frac{x"))
    return "Vectors and 3D Geometry";
  if (t.includes("binomial") || t.includes("coefficient of") || t.includes("independent of x") || t.includes("^n"))
    return "Binomial Theorem";
  if (t.includes("a.p.") || t.includes("g.p.") || t.includes("h.p.") || t.includes("sum of the series") || t.includes("first 20 terms"))
    return "Sequences and Series";
  if (t.includes("\\arg") || t.includes("complex") || t.includes("|z"))
    return "Complex Numbers";
  if (t.includes("words") || t.includes("digits") || t.includes("permutations") || t.includes("ways"))
    return "Permutations and Combinations";
  if (t.includes("\\sin") || t.includes("\\cos") || t.includes("\\tan") || t.includes("\\cot"))
    return "Trigonometry";
  if (t.includes("roots of") || t.includes("quadratic"))
    return "Quadratic Equations";
  return "Sets, Relations and Functions";
}

function normalizeKey(text) {
  return String(text || "").trim().replace(/\s+/g, " ");
}

function estimateDifficulty(qText, type, solLen) {
  if (type === "NUMERICAL" && solLen > 450) return "Hard";
  if (solLen > 700 || qText.length > 350) return "Hard";
  if (solLen < 200 && qText.length < 150) return "Easy";
  return "Medium";
}

async function main() {
  const imported = [];
  const seenKeys = new Set();

  // 1. Fetch PhysicsWallahAI JEE-Main-2025-Math (Jan + Apr) FIRST (higher priority for 2025 Math)
  console.log("Fetching PhysicsWallahAI/JEE-Main-2025-Math...");
  for (const split of [
    { file: "main2025-jan.jsonl", shift: "Jan 2025 Session" },
    { file: "main2025-apr.jsonl", shift: "Apr 2025 Session" },
  ]) {
    const raw = await fetch(
      `https://huggingface.co/datasets/PhysicsWallahAI/JEE-Main-2025-Math/resolve/main/${split.file}`
    ).then((r) => r.text());

    for (const line of raw.trim().split("\n")) {
      let item;
      try {
        item = JSON.parse(line);
      } catch {
        continue;
      }
      if (item.question_type !== 0 && item.question_type !== 1) continue;
      const qText = cleanText(item.question);
      if (qText.length < 10) continue;

      const isMcq = item.question_type === 1;
      let options = null;
      let correctAnswer = "";

      if (isMcq) {
        if (!Array.isArray(item.options) || item.options.length !== 4) continue;
        options = item.options.map((o) => cleanText(o));
        if (options.some((o) => !o)) continue;
        const idx = Array.isArray(item.correct_options) ? item.correct_options[0] : null;
        if (idx === null || idx === undefined || idx < 0 || idx > 3) continue;
        correctAnswer = String(idx);
      } else {
        const ans = cleanText(item.answer || "").replace(/\$/g, "").trim();
        if (!ans || Number.isNaN(Number(ans))) continue;
        correctAnswer = ans;
      }

      const key = normalizeKey(qText);
      if (seenKeys.has(key)) continue;
      seenKeys.add(key);

      const ansPreview = isMcq && options ? options[Number(correctAnswer)] : correctAnswer;
      const chapter = inferMath2025Chapter(qText);
      imported.push({
        subject: "Mathematics",
        chapter,
        topic: chapter,
        difficulty: estimateDifficulty(qText, isMcq ? "MCQ" : "NUMERICAL", 280),
        type: isMcq ? "MCQ" : "NUMERICAL",
        year: 2025,
        shift: split.shift,
        question_text: qText,
        options,
        correct_answer: correctAnswer,
        solution_steps: `Official JEE Main ${split.shift} Answer Key: ${ansPreview}.`,
        formula_hint: null,
        source: "JEE Main 2025 PYQ Corpus",
      });
    }
  }
  console.log("After PW 2025 Math:", imported.length);

  // 2. Fetch ruh-ai/grafite-jee-mains-qna-no-img (11,396 PCM questions 2002-2024)
  console.log("Fetching ruh-ai/grafite-jee-mains-qna-no-img CSV...");
  const csvText = await fetch(
    "https://huggingface.co/datasets/ruh-ai/grafite-jee-mains-qna-no-img/resolve/main/filtered_dataset.csv"
  ).then((r) => r.text());

  const rows = parseCsv(csvText);
  const headers = rows[0];
  const idx = Object.fromEntries(headers.map((h, i) => [h, i]));

  const SUBJ_MAP = {
    physics: "Physics",
    chemistry: "Chemistry",
    maths: "Mathematics",
  };
  const OPT_INDEX = { A: "0", B: "1", C: "2", D: "3" };

  let skippedCount = 0;
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    if (r.length < headers.length) {
      skippedCount++;
      continue;
    }

    const rawSubj = (r[idx.subject] || "").trim().toLowerCase();
    const subject = SUBJ_MAP[rawSubj];
    if (!subject) {
      skippedCount++;
      continue;
    }

    const rawQ = r[idx.question] || "";
    const rawOpts = r[idx.options] || "";
    if (/<img/i.test(rawQ) || /<img/i.test(rawOpts)) {
      skippedCount++;
      continue;
    }

    const qText = cleanText(rawQ);
    if (qText.length < 8) {
      skippedCount++;
      continue;
    }

    const qTypeRaw = (r[idx.question_type] || "").trim().toLowerCase();
    const isMcq = qTypeRaw === "mcq";
    let options = null;
    let correctAnswer = "";

    if (isMcq) {
      let parsedOpts;
      let parsedCorrect;
      try {
        parsedOpts = JSON.parse(rawOpts);
        parsedCorrect = JSON.parse(r[idx.correct_option] || "[]");
      } catch {
        skippedCount++;
        continue;
      }
      if (!Array.isArray(parsedOpts) || parsedOpts.length !== 4) {
        skippedCount++;
        continue;
      }
      const byIdent = new Map();
      for (const o of parsedOpts) {
        if (o?.identifier) byIdent.set(String(o.identifier).toUpperCase(), cleanText(o.content));
      }
      const ordered = ["A", "B", "C", "D"].map((k) => byIdent.get(k) || "");
      if (ordered.some((o) => !o)) {
        // fallback to array order
        const fallback = parsedOpts.map((o) => cleanText(o?.content || ""));
        if (fallback.some((o) => !o)) {
          skippedCount++;
          continue;
        }
        options = fallback;
      } else {
        options = ordered;
      }

      if (!Array.isArray(parsedCorrect) || parsedCorrect.length !== 1) {
        skippedCount++;
        continue;
      }
      const ansIdx = OPT_INDEX[String(parsedCorrect[0]).toUpperCase()];
      if (ansIdx === undefined) {
        skippedCount++;
        continue;
      }
      correctAnswer = ansIdx;
    } else if (qTypeRaw === "integer") {
      const ans = String(r[idx.answer] || "").trim();
      if (!ans || Number.isNaN(Number(ans))) {
        skippedCount++;
        continue;
      }
      correctAnswer = ans;
    } else {
      skippedCount++;
      continue;
    }

    const key = normalizeKey(qText);
    if (seenKeys.has(key)) {
      skippedCount++;
      continue;
    }
    seenKeys.add(key);

    const chapter = mapChapter(subject, (r[idx.chapter] || "").trim());
    const topic = formatTitle(r[idx.topic] || chapter) || chapter;
    const { year, shift } = parsePaperMeta(r[idx.paper_id]);
    const cleanedExpl = cleanText(r[idx.explanation] || "");
    const ansLabel =
      isMcq && options ? `Option (${String.fromCharCode(65 + Number(correctAnswer))})` : correctAnswer;
    const solutionSteps =
      cleanedExpl.length >= 12
        ? cleanedExpl
        : `Official Answer: ${ansLabel}.`;

    imported.push({
      subject,
      chapter,
      topic,
      difficulty: estimateDifficulty(qText, isMcq ? "MCQ" : "NUMERICAL", cleanedExpl.length),
      type: isMcq ? "MCQ" : "NUMERICAL",
      year,
      shift,
      question_text: qText,
      options,
      correct_answer: correctAnswer,
      solution_steps: solutionSteps,
      formula_hint: null,
      source: year ? `JEE Main / AIEEE ${year} PYQ` : "JEE Main PYQ Corpus",
    });
  }

  console.log("Total clean unique corpus questions:", imported.length, "| Skipped:", skippedCount);

  // 3. Save compressed seed bundle in src/db/pyq-corpus.json.gz
  const outGzPath = path.join(process.cwd(), "src", "db", "pyq-corpus.json.gz");
  const compressed = zlib.gzipSync(Buffer.from(JSON.stringify(imported), "utf8"), { level: 9 });
  fs.writeFileSync(outGzPath, compressed);
  console.log("Saved", outGzPath, "size MB:", (compressed.length / 1024 / 1024).toFixed(2));

  // 4. Insert missing questions directly into local data/jee.db (without overwriting existing curated rows!)
  const dbPath = path.join(process.cwd(), "data", "jee.db");
  if (fs.existsSync(dbPath)) {
    const db = new DatabaseSync(dbPath);
    const existingRows = db.prepare("SELECT question_text FROM questions").all();
    const existingSet = new Set(existingRows.map((x) => normalizeKey(x.question_text)));

    const insertStmt = db.prepare(`
      INSERT INTO questions (
        subject, chapter, topic, difficulty, type, year, shift,
        question_text, options_json, correct_answer, solution_steps, formula_hint, source, created_by, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?)
    `);

    const now = new Date().toISOString();
    let added = 0;
    db.exec("BEGIN TRANSACTION");
    try {
      for (const q of imported) {
        const k = normalizeKey(q.question_text);
        if (existingSet.has(k)) continue;
        existingSet.add(k);
        insertStmt.run(
          q.subject,
          q.chapter,
          q.topic,
          q.difficulty,
          q.type,
          q.year,
          q.shift,
          q.question_text,
          q.options ? JSON.stringify(q.options) : null,
          q.correct_answer,
          q.solution_steps,
          q.formula_hint,
          q.source,
          now
        );
        added++;
      }
      db.exec("COMMIT");
    } catch (err) {
      db.exec("ROLLBACK");
      throw err;
    }

    const total = db.prepare("SELECT COUNT(*) as c FROM questions").get();
    const bySubj = db
      .prepare("SELECT subject, COUNT(*) as c FROM questions GROUP BY subject ORDER BY subject")
      .all();
    console.log("Inserted into jee.db:", added, "| New Total:", total.c);
    console.log("By Subject:", JSON.stringify(bySubj));
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
