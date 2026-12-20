import type { Difficulty, QuestionType, Subject } from "@/types";
import type { QuestionSeed } from "@/db/questions-physics";

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function buildUniqueMcq(
  correctText: string,
  candidateDistractors: string[]
): { options: string[]; correctIndex: string } {
  const unique = new Set<string>([correctText]);
  for (const d of candidateDistractors) {
    if (d && d !== correctText) unique.add(d);
    if (unique.size === 4) break;
  }

  // Fallback padding if any distractors collided mathematically
  let step = 1;
  while (unique.size < 4) {
    const numMatch = correctText.match(/(-?\d+(?:\.\d+)?)/);
    let padded: string;
    if (numMatch) {
      const baseNum = Number(numMatch[1]);
      const shifted = Number((baseNum + step * 3 + 2).toFixed(2));
      padded = correctText.replace(numMatch[1], String(shifted));
    } else {
      padded = `${correctText} (Variant ${step})`;
    }
    if (!unique.has(padded)) unique.add(padded);
    step++;
  }

  const options = Array.from(unique);
  // Shuffle options
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  const idx = options.indexOf(correctText);
  return { options, correctIndex: String(idx) };
}

type TemplateFn = () => QuestionSeed;

const PHYSICS_TEMPLATES: TemplateFn[] = [
  // 1. Projectile max height
  () => {
    const u = pick([10, 20, 30, 40, 50]);
    const angle = pick([30, 45, 60]);
    const sinSq = angle === 30 ? 0.25 : angle === 45 ? 0.5 : 0.75;
    const h = (u * u * sinSq) / 20;
    const correct = `$${h}\\text{ m}$`;
    const mcq = buildUniqueMcq(correct, [
      `$${h * 2}\\text{ m}$`,
      `$${h / 2}\\text{ m}$`,
      `$${h + 5}\\text{ m}$`,
      `$${h + 10}\\text{ m}$`,
    ]);
    return {
      subject: "Physics",
      chapter: "Kinematics",
      topic: "Projectile Motion",
      difficulty: "Easy",
      type: mcq ? "MCQ" : "NUMERICAL",
      year: null,
      shift: "Dynamic Mock Variant",
      question_text: `A projectile is launched with speed $${u}\\text{ m/s}$ at an angle of $${angle}^\\circ$ with the horizontal. Find the maximum height reached ($g = 10\\text{ m/s}^2$).`,
      options: mcq ? mcq.options : null,
      correct_answer: mcq ? mcq.correctIndex : String(h),
      formula_hint: "$H_{\\max} = \\frac{u^2 \\sin^2\\theta}{2g}$",
      solution_steps:
        `1. $H_{\\max} = \\frac{u^2 \\sin^2\\theta}{2g}$.\n` +
        `2. For $u = ${u}\\text{ m/s}$, $\\theta = ${angle}^\\circ$, $\\sin^2\\theta = ${sinSq}$.\n` +
        `3. $H_{\\max} = \\frac{${u * u} \\times ${sinSq}}{20} = ${h}\\text{ m}$.`,
      source: "JEE Dynamic Variation",
    };
  },
  // 2. Atwood pulley tension
  () => {
    const m1 = randInt(2, 7);
    const m2 = m1 + randInt(2, 6);
    // T = 2 m1 m2 g / (m1 + m2); choose pairs where (2*m1*m2*10) % (m1+m2) === 0
    const pairs: Array<[number, number]> = [
      [2, 3],
      [3, 7],
      [4, 6],
      [2, 8],
      [5, 5],
      [4, 16],
      [6, 14],
      [8, 12],
      [5, 15],
    ];
    const [a, b] = pick(pairs);
    void m1;
    void m2;
    const T = (2 * a * b * 10) / (a + b);
    return {
      subject: "Physics",
      chapter: "Laws of Motion",
      topic: "Pulley & Tension",
      difficulty: "Easy",
      type: "NUMERICAL",
      year: null,
      shift: "Dynamic Mock Variant",
      question_text: `Two blocks of masses $${a}\\text{ kg}$ and $${b}\\text{ kg}$ are connected by a light inextensible string over a smooth massless pulley. Find the tension (in $\\text{N}$) in the string. ($g = 10\\text{ m/s}^2$)`,
      options: null,
      correct_answer: String(T),
      formula_hint: "$T = \\frac{2m_1 m_2 g}{m_1 + m_2}$",
      solution_steps:
        `1. Acceleration $a = \\frac{(m_2 - m_1)g}{m_1 + m_2} = \\frac{(${b} - ${a}) \\times 10}{${a + b}}$ m/s$^2$.\n` +
        `2. Tension $T = \\frac{2 \\times ${a} \\times ${b} \\times 10}{${a + b}} = ${T}\\text{ N}$.`,
      source: "JEE Dynamic Variation",
    };
  },
  // 3. Spring extension work
  () => {
    const k = pick([200, 400, 600, 800, 1000]);
    const x1cm = pick([2, 4, 5, 6]);
    const x2cm = x1cm + pick([4, 5, 6, 10]);
    const W = 0.5 * k * ((x2cm / 100) ** 2 - (x1cm / 100) ** 2);
    const wClean = Number(W.toFixed(2));
    const mcq = buildUniqueMcq(`$${wClean}\\text{ J}$`, [
      `$${Number((wClean * 2).toFixed(2))}\\text{ J}$`,
      `$${Number((wClean / 2).toFixed(2))}\\text{ J}$`,
      `$${Number((wClean + 4).toFixed(2))}\\text{ J}$`,
      `$${Number((wClean + 8).toFixed(2))}\\text{ J}$`,
    ])!;
    return {
      subject: "Physics",
      chapter: "Work, Energy and Power",
      topic: "Spring Potential Energy",
      difficulty: "Medium",
      type: "MCQ",
      year: null,
      shift: "Dynamic Mock Variant",
      question_text: `A spring with spring constant $k = ${k}\\text{ N/m}$ is stretched from $${x1cm}\\text{ cm}$ to $${x2cm}\\text{ cm}$. What is the work done in this process?`,
      options: mcq.options,
      correct_answer: mcq.correctIndex,
      formula_hint: "$W = \\frac{1}{2}k(x_2^2 - x_1^2)$",
      solution_steps:
        `1. $x_1 = ${x1cm / 100}\\text{ m}$, $x_2 = ${x2cm / 100}\\text{ m}$.\n` +
        `2. $W = \\frac{1}{2} \\times ${k} \\times (${(x2cm / 100).toFixed(2)}^2 - ${(x1cm / 100).toFixed(2)}^2) = ${wClean}\\text{ J}$.`,
      source: "JEE Dynamic Variation",
    };
  },
  // 4. Carnot efficiency
  () => {
    const tSinkC = pick([27, 77, 127]);
    const tSinkK = tSinkC + 273;
    const factor = pick([2, 3, 4, 5]);
    const tSourceK = tSinkK * factor;
    const tSourceC = tSourceK - 273;
    const eff = Math.round((1 - 1 / factor) * 100);
    return {
      subject: "Physics",
      chapter: "Thermodynamics",
      topic: "Carnot Engine",
      difficulty: "Easy",
      type: "NUMERICAL",
      year: null,
      shift: "Dynamic Mock Variant",
      question_text: `A Carnot heat engine operates between a source at $${tSourceC}^\\circ\\text{C}$ and a sink at $${tSinkC}^\\circ\\text{C}$. Calculate its efficiency in percentage (%).`,
      options: null,
      correct_answer: String(eff),
      formula_hint: "$\\eta = \\left(1 - \\frac{T_2}{T_1}\\right)\\times 100\\%$",
      solution_steps:
        `1. $T_1 = ${tSourceC} + 273 = ${tSourceK}\\text{ K}$, $T_2 = ${tSinkC} + 273 = ${tSinkK}\\text{ K}$.\n` +
        `2. $\\eta = \\left(1 - \\frac{${tSinkK}}{${tSourceK}}\\right)\\times 100\\% = ${eff}\\%$.`,
      source: "JEE Dynamic Variation",
    };
  },
  // 5. Parallel capacitors common potential
  () => {
    const c1 = pick([2, 3, 4, 6]);
    const c2 = pick([2, 4, 6, 8]);
    const mult = pick([10, 20, 25, 30]);
    const v1 = (c1 + c2) * mult / c1; // ensures integer V_common = mult
    if (!Number.isInteger(v1)) {
      const safeV1 = (c1 + c2) * 10;
      const vCommon = c1 * 10;
      return {
        subject: "Physics",
        chapter: "Electrostatics",
        topic: "Capacitors",
        difficulty: "Hard",
        type: "NUMERICAL",
        year: null,
        shift: "Dynamic Mock Variant",
        question_text: `A $${c1}\\,\\mu\\text{F}$ capacitor charged to $${safeV1}\\text{ V}$ is disconnected from the source and connected in parallel to an uncharged $${c2}\\,\\mu\\text{F}$ capacitor. Find the common potential (in Volts).`,
        options: null,
        correct_answer: String(vCommon),
        formula_hint: "$V = \\frac{C_1 V_1}{C_1 + C_2}$",
        solution_steps:
          `1. Total charge $Q = ${c1} \\times ${safeV1} = ${c1 * safeV1}\\,\\mu\\text{C}$.\n` +
          `2. Total capacitance $C_{\\text{eq}} = ${c1} + ${c2} = ${c1 + c2}\\,\\mu\\text{F}$.\n` +
          `3. Common potential $V = \\frac{${c1 * safeV1}}{${c1 + c2}} = ${vCommon}\\text{ V}$.`,
        source: "JEE Dynamic Variation",
      };
    }
    return {
      subject: "Physics",
      chapter: "Electrostatics",
      topic: "Capacitors",
      difficulty: "Hard",
      type: "NUMERICAL",
      year: null,
      shift: "Dynamic Mock Variant",
      question_text: `A $${c1}\\,\\mu\\text{F}$ capacitor charged to $${v1}\\text{ V}$ is disconnected from the battery and connected in parallel across an uncharged $${c2}\\,\\mu\\text{F}$ capacitor. Find the common potential (in Volts).`,
      options: null,
      correct_answer: String(mult),
      formula_hint: "$V = \\frac{C_1 V_1}{C_1 + C_2}$",
      solution_steps:
        `1. Initial charge $Q = ${c1} \\times ${v1} = ${c1 * v1}\\,\\mu\\text{C}$.\n` +
        `2. $C_{\\text{eq}} = ${c1} + ${c2} = ${c1 + c2}\\,\\mu\\text{F}$.\n` +
        `3. $V = \\frac{${c1 * v1}}{${c1 + c2}} = ${mult}\\text{ V}$.`,
      source: "JEE Dynamic Variation",
    };
  },
  // 6. Wire stretching resistance
  () => {
    const r0 = pick([4, 6, 8, 10, 12, 15]);
    const n = pick([2, 3, 4]);
    const rNew = r0 * n * n;
    const mcq = buildUniqueMcq(`$${rNew}\\,\\Omega$`, [
      `$${r0 * n}\\,\\Omega$`,
      `$${r0 * (n + 1)}\\,\\Omega$`,
      `$${Math.round(r0 / n)}\\,\\Omega$`,
      `$${rNew + r0}\\,\\Omega$`,
    ])!;
    return {
      subject: "Physics",
      chapter: "Current Electricity",
      topic: "Resistance & Stretching",
      difficulty: "Easy",
      type: "MCQ",
      year: null,
      shift: "Dynamic Mock Variant",
      question_text: `A uniform wire of resistance $${r0}\\,\\Omega$ is stretched uniformly to $${n}$ times its original length at constant volume. What is its new resistance?`,
      options: mcq.options,
      correct_answer: mcq.correctIndex,
      formula_hint: "$R' = n^2 R$ when length becomes $n$ times at constant volume",
      solution_steps:
        `1. Since volume $V = Al$ is constant, if $l' = ${n}l$, then $A' = A/${n}$.\n` +
        `2. $R' = \\rho\\frac{l'}{A'} = ${n}^2 R = ${n * n} \\times ${r0} = ${rNew}\\,\\Omega$.`,
      source: "JEE Dynamic Variation",
    };
  },
  // 7. Photoelectric stopping potential
  () => {
    const phi = pick([1.5, 2.0, 2.5, 3.0, 3.5]);
    const v0 = pick([1.5, 2.0, 2.5, 3.0, 4.0]);
    const ePhoton = Number((phi + v0).toFixed(1));
    const mcq = buildUniqueMcq(`$${v0.toFixed(1)}\\text{ V}$`, [
      `$${(ePhoton + phi).toFixed(1)}\\text{ V}$`,
      `$${ePhoton.toFixed(1)}\\text{ V}$`,
      `$${(v0 + 1).toFixed(1)}\\text{ V}$`,
      `$${(phi + 0.5).toFixed(1)}\\text{ V}$`,
    ])!;
    return {
      subject: "Physics",
      chapter: "Modern Physics",
      topic: "Photoelectric Effect",
      difficulty: "Easy",
      type: "MCQ",
      year: null,
      shift: "Dynamic Mock Variant",
      question_text: `Light of photon energy $${ePhoton}\\text{ eV}$ strikes a metal plate of work function $${phi.toFixed(1)}\\text{ eV}$. What is the stopping potential?`,
      options: mcq.options,
      correct_answer: mcq.correctIndex,
      formula_hint: "$eV_0 = E - \\phi_0$",
      solution_steps:
        `1. $eV_0 = E - \\phi_0 = ${ePhoton} - ${phi.toFixed(1)} = ${v0.toFixed(1)}\\text{ eV}$.\n` +
        `2. Therefore stopping potential $V_0 = ${v0.toFixed(1)}\\text{ V}$.`,
      source: "JEE Dynamic Variation",
    };
  },
  // 8. YDSE Intensity Ratio
  () => {
    const k = pick([2, 3, 4, 5]); // sqrt(I1/I2) = k
    const ratio = k * k;
    const ans = ((k + 1) / (k - 1)) ** 2;
    const cleanAns = Number.isInteger(ans) ? String(ans) : null;
    if (cleanAns) {
      return {
        subject: "Physics",
        chapter: "Ray and Wave Optics",
        topic: "Young's Double Slit Experiment (YDSE)",
        difficulty: "Hard",
        type: "NUMERICAL",
        year: null,
        shift: "Dynamic Mock Variant",
        question_text: `In a Young's double-slit experiment, the ratio of intensities of the two interfering waves is $${ratio} : 1$. Find $\\frac{I_{\\max}}{I_{\\min}}$.`,
        options: null,
        correct_answer: cleanAns,
        formula_hint: "$\\frac{I_{\\max}}{I_{\\min}} = \\left(\\frac{\\sqrt{I_1/I_2}+1}{\\sqrt{I_1/I_2}-1}\\right)^2$",
        solution_steps:
          `1. $\\sqrt{I_1/I_2} = \\sqrt{${ratio}} = ${k}$.\n` +
          `2. $\\frac{I_{\\max}}{I_{\\min}} = \\left(\\frac{${k}+1}{${k}-1}\\right)^2 = ${cleanAns}$.`,
        source: "JEE Dynamic Variation",
      };
    }
    const num = (k + 1) * (k + 1);
    const den = (k - 1) * (k - 1);
    const mcq = buildUniqueMcq(`$${num} : ${den}$`, [
      `$${k + 1} : ${k - 1}$`,
      `$${ratio} : 1$`,
      `$${num + 2} : ${den}$`,
      `$${den} : ${num}$`,
    ])!;
    return {
      subject: "Physics",
      chapter: "Ray and Wave Optics",
      topic: "Young's Double Slit Experiment (YDSE)",
      difficulty: "Medium",
      type: "MCQ",
      year: null,
      shift: "Dynamic Mock Variant",
      question_text: `Two coherent waves of intensity ratio $${ratio} : 1$ interfere in YDSE. What is the ratio $I_{\\max} : I_{\\min}$?`,
      options: mcq.options,
      correct_answer: mcq.correctIndex,
      formula_hint: "$\\frac{I_{\\max}}{I_{\\min}} = \\left(\\frac{\\sqrt{I_1}+\\sqrt{I_2}}{\\sqrt{I_1}-\\sqrt{I_2}}\\right)^2$",
      solution_steps:
        `1. $\\sqrt{I_1} : \\sqrt{I_2} = ${k} : 1$.\n` +
        `2. $I_{\\max} : I_{\\min} = (${k}+1)^2 : (${k}-1)^2 = ${num} : ${den}$.`,
      source: "JEE Dynamic Variation",
    };
  },
  // 9. Radioactive decay
  () => {
    const halfLife = pick([5, 10, 15, 20, 30]);
    const nHalves = pick([2, 3, 4]);
    const decayedPct = (1 - 1 / 2 ** nHalves) * 100;
    const totalTime = halfLife * nHalves;
    return {
      subject: "Physics",
      chapter: "Modern Physics",
      topic: "Radioactivity & Half-life",
      difficulty: "Medium",
      type: "NUMERICAL",
      year: null,
      shift: "Dynamic Mock Variant",
      question_text: `A radioactive isotope has a half-life of $${halfLife}\\text{ minutes}$. How many minutes will it take for $${decayedPct}\\%$ of the sample to decay?`,
      options: null,
      correct_answer: String(totalTime),
      formula_hint: "$N = N_0 (1/2)^{t/T_{1/2}}$",
      solution_steps:
        `1. Remaining fraction $= 100\\% - ${decayedPct}\\% = ${100 - decayedPct}\\% = \\frac{1}{${2 ** nHalves}} = (1/2)^${nHalves}$.\n` +
        `2. Elapsed time $t = ${nHalves} \\times ${halfLife} = ${totalTime}\\text{ minutes}$.`,
      source: "JEE Dynamic Variation",
    };
  },
  // 10. Faraday's law induced EMF
  () => {
    const a = randInt(2, 6);
    const b = randInt(2, 8);
    const c = randInt(1, 9);
    const t = randInt(1, 4);
    const emf = 2 * a * t + b;
    const mcq = buildUniqueMcq(`$${emf}\\text{ mV}$`, [
      `$${emf + 4}\\text{ mV}$`,
      `$${a * t * t + b * t + c}\\text{ mV}$`,
      `$${2 * a * t}\\text{ mV}$`,
      `$${emf - 2}\\text{ mV}$`,
    ])!;
    return {
      subject: "Physics",
      chapter: "Electromagnetic Induction & AC",
      topic: "Faraday's Law",
      difficulty: "Easy",
      type: "MCQ",
      year: null,
      shift: "Dynamic Mock Variant",
      question_text: `The magnetic flux through a coil varies with time as $\\phi(t) = ${a}t^2 + ${b}t + ${c}$ (in $\\text{mWb}$). Find the magnitude of induced EMF at $t = ${t}\\text{ s}$.`,
      options: mcq.options,
      correct_answer: mcq.correctIndex,
      formula_hint: "$|e| = \\left|\\frac{d\\phi}{dt}\\right|$",
      solution_steps:
        `1. $\\frac{d\\phi}{dt} = ${2 * a}t + ${b}$.\n` +
        `2. At $t = ${t}\\text{ s}$: $|e| = ${2 * a}(${t}) + ${b} = ${emf}\\text{ mV}$.`,
      source: "JEE Dynamic Variation",
    };
  },
];

const CHEMISTRY_TEMPLATES: TemplateFn[] = [
  // 1. Dilution M1V1 = M2V2
  () => {
    const m1 = pick([2, 4, 5, 10]);
    const v2 = pick([200, 400, 500, 1000]);
    const m2 = pick([0.2, 0.4, 0.5, 1.0]);
    const v1 = Math.round((m2 * v2) / m1);
    return {
      subject: "Chemistry",
      chapter: "Mole Concept & Stoichiometry",
      topic: "Molarity & Dilution",
      difficulty: "Easy",
      type: "NUMERICAL",
      year: null,
      shift: "Dynamic Mock Variant",
      question_text: `What volume (in $\\text{mL}$) of $${m1}\\text{ M}$ $\\text{HCl}$ is needed to prepare $${v2}\\text{ mL}$ of $${m2}\\text{ M}$ $\\text{HCl}$ solution?`,
      options: null,
      correct_answer: String(v1),
      formula_hint: "$M_1 V_1 = M_2 V_2$",
      solution_steps:
        `1. Using dilution equation $M_1 V_1 = M_2 V_2$.\n` +
        `2. $${m1} \\times V_1 = ${m2} \\times ${v2} \\implies V_1 = ${v1}\\text{ mL}$.`,
      source: "JEE Dynamic Variation",
    };
  },
  // 2. First-order kinetics
  () => {
    const tHalf = pick([10, 12, 15, 20, 25, 30]);
    const halves = pick([2, 3, 4]);
    const pct = (1 - 1 / 2 ** halves) * 100;
    const ans = tHalf * halves;
    return {
      subject: "Chemistry",
      chapter: "Chemical Kinetics",
      topic: "First Order Reactions",
      difficulty: "Medium",
      type: "NUMERICAL",
      year: null,
      shift: "Dynamic Mock Variant",
      question_text: `A first-order reaction is $50\\%$ complete in $${tHalf}\\text{ minutes}$. In how many minutes will it be $${pct}\\%$ complete?`,
      options: null,
      correct_answer: String(ans),
      formula_hint: "$t = n \\times t_{1/2}$ where remaining fraction is $(1/2)^n$",
      solution_steps:
        `1. $${pct}\\%$ completion leaves $${100 - pct}\\% = (1/2)^${halves}$ of reactant.\n` +
        `2. Time required $= ${halves} \\times ${tHalf} = ${ans}\\text{ minutes}$.`,
      source: "JEE Dynamic Variation",
    };
  },
  // 3. Raoult's law ideal solution
  () => {
    const pA = pick([80, 100, 120, 160, 200]);
    const pB = pick([140, 200, 240, 300, 320]);
    const xA = pick([0.25, 0.5, 0.75]);
    const xB = Number((1 - xA).toFixed(2));
    const pTot = Math.round(xA * pA + xB * pB);
    const mcq = buildUniqueMcq(`$${pTot}\\text{ mmHg}$`, [
      `$${pA + pB}\\text{ mmHg}$`,
      `$${Math.round((pA + pB) / 2) + 20}\\text{ mmHg}$`,
      `$${Math.abs(pB - pA)}\\text{ mmHg}$`,
      `$${pTot + 25}\\text{ mmHg}$`,
    ])!;
    return {
      subject: "Chemistry",
      chapter: "Solutions & Colligative Properties",
      topic: "Raoult's Law",
      difficulty: "Medium",
      type: "MCQ",
      year: null,
      shift: "Dynamic Mock Variant",
      question_text: `Liquids $A$ ($P_A^\\circ = ${pA}\\text{ mmHg}$) and $B$ ($P_B^\\circ = ${pB}\\text{ mmHg}$) form an ideal solution. Find the total vapour pressure of a mixture with mole fraction $x_A = ${xA}$.`,
      options: mcq.options,
      correct_answer: mcq.correctIndex,
      formula_hint: "$P_{\\text{total}} = x_A P_A^\\circ + x_B P_B^\\circ$",
      solution_steps:
        `1. $x_B = 1 - ${xA} = ${xB}$.\n` +
        `2. $P_{\\text{total}} = (${xA})(${pA}) + (${xB})(${pB}) = ${pTot}\\text{ mmHg}$.`,
      source: "JEE Dynamic Variation",
    };
  },
  // 4. Gibbs free energy delta G
  () => {
    const temp = pick([300, 400, 500]);
    const dS = pick([-100, -50, 100, 150]); // J/mol K
    const dH = pick([-40, -20, 20, 40]); // kJ/mol
    const dG = dH - (temp * dS) / 1000;
    const gStr = `${dG > 0 ? "+" : ""}${dG}\\text{ kJ/mol}`;
    const alt1 = dH + (temp * dS) / 1000;
    const mcq = buildUniqueMcq(`$${gStr}$`, [
      `$${alt1 > 0 ? "+" : ""}${alt1}\\text{ kJ/mol}$`,
      `$${dH - dS}\\text{ kJ/mol}$`,
      `$${dG + 15 > 0 ? "+" : ""}${dG + 15}\\text{ kJ/mol}$`,
      `$${dG - 15}\\text{ kJ/mol}$`,
    ]);
    return {
      subject: "Chemistry",
      chapter: "Chemical Thermodynamics",
      topic: "Gibbs Free Energy",
      difficulty: "Medium",
      type: "MCQ",
      year: null,
      shift: "Dynamic Mock Variant",
      question_text: `For a reaction at $${temp}\\text{ K}$, $\\Delta H = ${dH}\\text{ kJ/mol}$ and $\\Delta S = ${dS}\\text{ J/(mol K)}$. What is the value of $\\Delta G$?`,
      options: mcq.options,
      correct_answer: mcq.correctIndex,
      formula_hint: "$\\Delta G = \\Delta H - T\\Delta S$",
      solution_steps:
        `1. Convert $\\Delta S = ${dS / 1000}\\text{ kJ/(mol K)}$.\n` +
        `2. $\\Delta G = ${dH} - (${temp})(${dS / 1000}) = ${dG}\\text{ kJ/mol}$.`,
      source: "JEE Dynamic Variation",
    };
  },
  // 5. Bohr orbit radius ratio
  () => {
    const n2 = pick([2, 3, 4, 5]);
    const n1 = pick([1, 2]);
    if (n2 <= n1) {
      return {
        subject: "Chemistry",
        chapter: "Atomic Structure",
        topic: "Bohr Radius",
        difficulty: "Easy",
        type: "NUMERICAL",
        year: null,
        shift: "Dynamic Mock Variant",
        question_text: `What is the ratio of the radius of the $4^\\text{th}$ Bohr orbit to the $2^\\text{nd}$ Bohr orbit in a Hydrogen atom?`,
        options: null,
        correct_answer: "4",
        formula_hint: "$r_n \\propto n^2$",
        solution_steps: `1. $r_n \\propto n^2/Z \\implies r_4/r_2 = 16/4 = 4$.`,
        source: "JEE Dynamic Variation",
      };
    }
    const val = Number(((n2 * n2) / (n1 * n1)).toFixed(2));
    return {
      subject: "Chemistry",
      chapter: "Atomic Structure",
      topic: "Bohr Radius",
      difficulty: "Easy",
      type: "NUMERICAL",
      year: null,
      shift: "Dynamic Mock Variant",
      question_text: `Find the ratio $r_${n2} / r_${n1}$ of the radii of the $${n2}^\\text{nd/th}$ and $${n1}^\\text{st/nd}$ Bohr orbits in a Hydrogen atom.`,
      options: null,
      correct_answer: String(val),
      formula_hint: "$r_n \\propto \\frac{n^2}{Z}$",
      solution_steps:
        `1. For Hydrogen ($Z=1$), $r_n \\propto n^2$.\n` +
        `2. $\\frac{r_${n2}}{r_${n1}} = \\frac{${n2}^2}{${n1}^2} = \\frac{${n2 * n2}}{${n1 * n1}} = ${val}$.`,
      source: "JEE Dynamic Variation",
    };
  },
  // 6. Faraday electrolysis moles
  () => {
    const moles = pick([2, 3, 4]);
    const ans = moles * 5;
    return {
      subject: "Chemistry",
      chapter: "Electrochemistry",
      topic: "Faraday's Laws",
      difficulty: "Medium",
      type: "NUMERICAL",
      year: null,
      shift: "Dynamic Mock Variant",
      question_text: `How many Faradays of charge are required to reduce $${moles}\\text{ moles}$ of $\\text{MnO}_4^-$ to $\\text{Mn}^{2+}$ in acidic medium?`,
      options: null,
      correct_answer: String(ans),
      formula_hint: "$\\text{MnO}_4^- + 8\\text{H}^+ + 5e^- \\rightarrow \\text{Mn}^{2+} + 4\\text{H}_2\\text{O}$",
      solution_steps:
        `1. $1\\text{ mol}$ of $\\text{MnO}_4^-$ requires $5\\text{ Faradays}$.\n` +
        `2. $${moles}\\text{ mol}$ requires $${moles} \\times 5 = ${ans}\\text{ Faradays}$.`,
      source: "JEE Dynamic Variation",
    };
  },
  // 7. de Broglie wavelength scaling
  () => {
    const kFactor = pick([4, 9, 16, 25]);
    const root = Math.sqrt(kFactor);
    const mcq = buildUniqueMcq(`$\\frac{\\lambda}{${root}}$`, [
      `$${root}\\lambda$`,
      `$\\frac{\\lambda}{${kFactor}}$`,
      `$${kFactor}\\lambda$`,
      `$\\frac{\\lambda}{${root + 1}}$`,
    ])!;
    return {
      subject: "Chemistry",
      chapter: "Atomic Structure",
      topic: "de Broglie Wavelength",
      difficulty: "Medium",
      type: "MCQ",
      year: null,
      shift: "Dynamic Mock Variant",
      question_text: `An electron has de Broglie wavelength $\\lambda$. If its kinetic energy is increased by a factor of $${kFactor}$, its new de Broglie wavelength becomes:`,
      options: mcq.options,
      correct_answer: mcq.correctIndex,
      formula_hint: "$\\lambda = \\frac{h}{\\sqrt{2mK}} \\propto \\frac{1}{\\sqrt{K}}$",
      solution_steps:
        `1. $\\lambda \\propto \\frac{1}{\\sqrt{K}}$.\n` +
        `2. $\\lambda' = \\frac{\\lambda}{\\sqrt{${kFactor}}} = \\frac{\\lambda}{${root}}$.`,
      source: "JEE Dynamic Variation",
    };
  },
  // 8. Buffer pH
  () => {
    const pka = pick([4.76, 4.74, 3.75]);
    const ratio = pick([1, 10, 0.1]);
    const logVal = ratio === 1 ? 0 : ratio === 10 ? 1 : -1;
    const ph = Number((pka + logVal).toFixed(2));
    const mcq = buildUniqueMcq(`$${ph}$`, [
      `$${Number((pka - logVal + (logVal === 0 ? 1 : 0)).toFixed(2))}$`,
      `$${Number((14 - ph).toFixed(2))}$`,
      `$${Number((ph + 1.5).toFixed(2))}$`,
      `$${Number((ph - 1.5).toFixed(2))}$`,
    ])!;
    return {
      subject: "Chemistry",
      chapter: "Chemical & Ionic Equilibrium",
      topic: "Buffer Solutions",
      difficulty: "Hard",
      type: "MCQ",
      year: null,
      shift: "Dynamic Mock Variant",
      question_text: `An acidic buffer contains weak acid ($pK_a = ${pka}$) and its conjugate salt such that $\\frac{[\\text{Salt}]}{[\\text{Acid}]} = ${ratio}$. What is the pH of the buffer?`,
      options: mcq.options,
      correct_answer: mcq.correctIndex,
      formula_hint: "$\\text{pH} = pK_a + \\log\\frac{[\\text{Salt}]}{[\\text{Acid}]}$",
      solution_steps:
        `1. $\\text{pH} = ${pka} + \\log(${ratio}) = ${pka} + (${logVal}) = ${ph}$.`,
      source: "JEE Dynamic Variation",
    };
  },
  // 9. Inorganic: Coordination spin-only magnetic moment
  () => {
    const cases = [
      { complex: "[\\text{Fe(CN)}_6]^{3-}", n: 1, bm: "1.73" },
      { complex: "[\\text{FeF}_6]^{3-}", n: 5, bm: "5.92" },
      { complex: "[\\text{Cr(NH}_3)_6]^{3+}", n: 3, bm: "3.87" },
      { complex: "[\\text{Ni(H}_2\\text{O)}_6]^{2+}", n: 2, bm: "2.83" },
      { complex: "[\\text{CoF}_6]^{3-}", n: 4, bm: "4.90" },
    ];
    const chosen = pick(cases);
    const mcq = buildUniqueMcq(`$${chosen.bm}\\text{ BM}$`, [
      "$0\\text{ BM}$",
      "$1.73\\text{ BM}$",
      "$2.83\\text{ BM}$",
      "$3.87\\text{ BM}$",
      "$4.90\\text{ BM}$",
      "$5.92\\text{ BM}$",
    ])!;
    return {
      subject: "Chemistry",
      chapter: "Coordination Compounds",
      topic: "Magnetic Moment",
      difficulty: "Medium",
      type: "MCQ",
      year: null,
      shift: "Dynamic Mock Variant",
      question_text: `What is the spin-only magnetic moment of the coordination complex $${chosen.complex}$?`,
      options: mcq.options,
      correct_answer: mcq.correctIndex,
      formula_hint: "$\\mu = \\sqrt{n(n+2)}\\text{ BM}$",
      solution_steps:
        `1. Determine the $d$-electron count and ligand field strength for $${chosen.complex}$.\n` +
        `2. Number of unpaired electrons $n = ${chosen.n}$.\n` +
        `3. $\\mu = \\sqrt{${chosen.n}(${chosen.n} + 2)} = ${chosen.bm}\\text{ BM}$.`,
      source: "JEE Dynamic Variation",
    };
  },
  // 10. Organic: Degree of unsaturation (DBE) - MCQ & NUMERICAL
  () => {
    const c = randInt(4, 12);
    const dbe = randInt(1, 5);
    const h = 2 * c + 2 - 2 * dbe;
    const isMcq = Math.random() < 0.6;
    const mcq = isMcq
      ? buildUniqueMcq(`$${dbe}$`, [`$${dbe + 1}$`, `$${dbe + 2}$`, `$${Math.max(0, dbe - 1)}$`])
      : null;
    return {
      subject: "Chemistry",
      chapter: "General Organic Chemistry (GOC)",
      topic: "Degree of Unsaturation",
      difficulty: pick(["Easy", "Medium"]),
      type: mcq ? "MCQ" : "NUMERICAL",
      year: null,
      shift: "Dynamic Mock Variant",
      question_text: `Calculate the Degree of Unsaturation (Double Bond Equivalent) for a hydrocarbon with molecular formula $\\text{C}_{${c}}\\text{H}_{${h}}$.`,
      options: mcq ? mcq.options : null,
      correct_answer: mcq ? mcq.correctIndex : String(dbe),
      formula_hint: "$\\text{DBE} = C + 1 - \\frac{H}{2}$",
      solution_steps:
        `1. $\\text{DBE} = ${c} + 1 - \\frac{${h}}{2} = ${c + 1} - ${h / 2} = ${dbe}$.`,
      source: "JEE Dynamic Variation",
    };
  },
  // 11. Organic: Complete combustion of alkane O2 stoichiometry (MCQ & Numerical)
  () => {
    const n = randInt(2, 10);
    const h = 2 * n + 2;
    const molesAlkane = pick([1, 2, 4]);
    const o2PerMol = (3 * n + 1) / 2;
    const totalO2 = molesAlkane * o2PerMol;
    const diff: Difficulty = molesAlkane === 1 ? "Easy" : "Medium";
    const isMcq = !Number.isInteger(totalO2) || Math.random() < 0.65;
    const mcq = isMcq
      ? buildUniqueMcq(`$${totalO2}\\text{ mol}$`, [
          `$${totalO2 + 2}\\text{ mol}$`,
          `$${Math.max(1, totalO2 - 1)}\\text{ mol}$`,
          `$${n * molesAlkane}\\text{ mol}$`,
        ])
      : null;
    return {
      subject: "Chemistry",
      chapter: "Hydrocarbons & Haloalkanes",
      topic: "Combustion of Hydrocarbons",
      difficulty: diff,
      type: mcq ? "MCQ" : "NUMERICAL",
      year: null,
      shift: "Dynamic Mock Variant",
      question_text: `How many moles of $\\text{O}_2(\\text{g})$ are required for the complete combustion of $${molesAlkane}\\text{ mol}$ of alkane $\\text{C}_{${n}}\\text{H}_{${h}}$?`,
      options: mcq ? mcq.options : null,
      correct_answer: mcq ? mcq.correctIndex : String(totalO2),
      formula_hint: "$\\text{C}_n\\text{H}_{2n+2} + \\left(\\frac{3n+1}{2}\\right)\\text{O}_2 \\rightarrow n\\text{CO}_2 + (n+1)\\text{H}_2\\text{O}$",
      solution_steps:
        `1. Each mole of $\\text{C}_{${n}}\\text{H}_{${h}}$ needs $\\frac{3(${n})+1}{2} = ${o2PerMol}\\text{ mol}$ of $\\text{O}_2$.\n` +
        `2. For $${molesAlkane}\\text{ mol}$: $${molesAlkane} \\times ${o2PerMol} = ${totalO2}\\text{ mol}$ of $\\text{O}_2$.`,
      source: "JEE Dynamic Variation",
    };
  },
  // 12. Organic: Acetylation of polyhydroxy alcohol (mass increase = 42 * k)
  () => {
    const baseMass = pick([62, 76, 92, 108, 122, 136, 150, 182]);
    const k = randInt(1, 5);
    const finalMass = baseMass + 42 * k;
    const isMcq = Math.random() < 0.7;
    const mcq = isMcq
      ? buildUniqueMcq(`$${k}$`, [`$${k + 1}$`, `$${k + 2}$`, `$${Math.max(1, k - 1)}$`])
      : null;
    return {
      subject: "Chemistry",
      chapter: "Alcohols, Phenols and Ethers",
      topic: "Acetylation & Number of -OH Groups",
      difficulty: "Hard",
      type: mcq ? "MCQ" : "NUMERICAL",
      year: null,
      shift: "Dynamic Mock Variant",
      question_text: `An organic compound of molar mass $${baseMass}\\text{ g/mol}$ upon complete acetylation with excess $\\text{CH}_3\\text{COCl}$ gives a derivative of molar mass $${finalMass}\\text{ g/mol}$. How many $-\\text{OH}$ groups are present in one molecule of the compound?`,
      options: mcq ? mcq.options : null,
      correct_answer: mcq ? mcq.correctIndex : String(k),
      formula_hint: "Each $-\\text{OH} \\rightarrow -\\text{OCOCH}_3$ increases molar mass by $42\\text{ g/mol}$",
      solution_steps:
        `1. Replacing each $-\\text{H}$ ($1\\text{ g/mol}$) with $-\\text{COCH}_3$ ($43\\text{ g/mol}$) increases molar mass by $42\\text{ g/mol}$.\n` +
        `2. Total mass increase $= ${finalMass} - ${baseMass} = ${42 * k}\\text{ g/mol}$.\n` +
        `3. Number of $-\\text{OH}$ groups $= \\frac{${42 * k}}{42} = ${k}$.`,
      source: "JEE Dynamic Variation",
    };
  },
  // 13. Organic: Alpha-hydrogens in ketone/aldehyde (Aldol count)
  () => {
    const cases = [
      { name: "Propanone ($\\text{CH}_3\\text{COCH}_3$)", alpha: 6 },
      { name: "Butan-$2$-one ($\\text{CH}_3\\text{COCH}_2\\text{CH}_3$)", alpha: 5 },
      { name: "Pentan-$3$-one ($\\text{CH}_3\\text{CH}_2\\text{COCH}_2\\text{CH}_3$)", alpha: 4 },
      { name: "$2$-Methylpropanal ($(\\text{CH}_3)_2\\text{CHCHO}$)", alpha: 1 },
      { name: "Cyclohexanone", alpha: 4 },
      { name: "Acetophenone ($\\text{C}_6\\text{H}_5\\text{COCH}_3$)", alpha: 3 },
      { name: "$2,2$-Dimethylpropanal", alpha: 0 },
      { name: "Ethanal ($\\text{CH}_3\\text{CHO}$)", alpha: 3 },
    ];
    const ch = pick(cases);
    const mult = randInt(1, 3);
    const total = ch.alpha * mult;
    const isMcq = Math.random() < 0.7;
    const mcq = isMcq
      ? buildUniqueMcq(`$${total}$`, [`$${total + 2}$`, `$${total + 4}$`, `$${Math.max(0, total - 1)}$`])
      : null;
    return {
      subject: "Chemistry",
      chapter: "Aldehydes, Ketones and Carboxylic Acids",
      topic: "Alpha-Hydrogen & Aldol Chemistry",
      difficulty: "Medium",
      type: mcq ? "MCQ" : "NUMERICAL",
      year: null,
      shift: "Dynamic Mock Variant",
      question_text:
        mult === 1
          ? `How many $\\alpha$-hydrogen atoms are present in ${ch.name}?`
          : `Find $N = ${mult} \\times (\\text{number of } \\alpha\\text{-hydrogens in } \\text{${ch.name.replace(/\$/g, "")}})$.`,
      options: mcq ? mcq.options : null,
      correct_answer: mcq ? mcq.correctIndex : String(total),
      formula_hint: "$\\alpha$-hydrogens are $\\text{H}$ atoms on $sp^3$ carbons directly adjacent to $>\\text{C}=\\text{O}$",
      solution_steps:
        `1. Number of $\\alpha$-hydrogens in one molecule of ${ch.name} is $${ch.alpha}$.\n` +
        (mult === 1
          ? `2. Thus the answer is $${total}$.`
          : `2. Multiplying by $${mult}$ gives $${mult} \\times ${ch.alpha} = ${total}$.`),
      source: "JEE Dynamic Variation",
    };
  },
  // 14. Organic: Peptide bonds in polypeptide
  () => {
    const n = randInt(4, 25);
    const bonds = n - 1;
    const mcq = buildUniqueMcq(`$${bonds}$`, [`$${n}$`, `$${n + 1}$`, `$${bonds - 1}$`]);
    return {
      subject: "Chemistry",
      chapter: "Biomolecules",
      topic: "Peptide Linkages & Proteins",
      difficulty: "Easy",
      type: "MCQ",
      year: null,
      shift: "Dynamic Mock Variant",
      question_text: `How many peptide bonds ($-\\text{CONH}-$) are present in a linear polypeptide chain formed by condensing $${n}$ $\\alpha$-amino acid molecules?`,
      options: mcq.options,
      correct_answer: mcq.correctIndex,
      formula_hint: "Number of peptide linkages $= n - 1$ for $n$ amino acids",
      solution_steps:
        `1. Each peptide bond links two adjacent amino acids with loss of $1\\text{ H}_2\\text{O}$ molecule.\n` +
        `2. For $${n}$ amino acids, number of peptide bonds $= ${n} - 1 = ${bonds}$.`,
      source: "JEE Dynamic Variation",
    };
  },
  // 15. Organic: Sigma & Pi bonds in hydrocarbon
  () => {
    const c = randInt(3, 9);
    const pi = randInt(1, 3);
    // For acyclic hydrocarbon with c carbons and pi double/triple bonds (DBE = pi): H = 2c + 2 - 2*pi
    const h = 2 * c + 2 - 2 * pi;
    // Total sigma bonds in acyclic molecule = total atoms - 1 = c + h - 1
    const sigma = c + h - 1;
    const isMcq = Math.random() < 0.7;
    const mcq = isMcq
      ? buildUniqueMcq(`$${sigma}\\text{ }\\sigma,\\,${pi}\\text{ }\\pi$`, [
          `$${sigma - 1}\\text{ }\\sigma,\\,${pi}\\text{ }\\pi$`,
          `$${sigma + 2}\\text{ }\\sigma,\\,${pi + 1}\\text{ }\\pi$`,
          `$${c + h}\\text{ }\\sigma,\\,${pi}\\text{ }\\pi$`,
        ])
      : null;
    return {
      subject: "Chemistry",
      chapter: "General Organic Chemistry (GOC)",
      topic: "Sigma & Pi Bond Counting",
      difficulty: "Hard",
      type: mcq ? "MCQ" : "NUMERICAL",
      year: null,
      shift: "Dynamic Mock Variant",
      question_text: mcq
        ? `An acyclic hydrocarbon has molecular formula $\\text{C}_{${c}}\\text{H}_{${h}}$. What are the numbers of $\\sigma$ and $\\pi$ bonds in one molecule?`
        : `An acyclic hydrocarbon has molecular formula $\\text{C}_{${c}}\\text{H}_{${h}}$. Find the total number of $\\sigma$ bonds in one molecule.`,
      options: mcq ? mcq.options : null,
      correct_answer: mcq ? mcq.correctIndex : String(sigma),
      formula_hint: "In any acyclic molecule, $\\sigma\\text{-bonds} = (\\text{total atoms}) - 1$ and $\\pi\\text{-bonds} = \\text{DBE}$",
      solution_steps:
        `1. Total atoms $= ${c} + ${h} = ${c + h}$. For an acyclic molecule, $\\sigma\\text{-bonds} = (${c + h}) - 1 = ${sigma}$.\n` +
        `2. $\\text{DBE} = ${c} + 1 - \\frac{${h}}{2} = ${pi}$, so there are $${pi}$ $\\pi$-bonds.`,
      source: "JEE Dynamic Variation",
    };
  },
];

const MATH_TEMPLATES: TemplateFn[] = [
  // 1. Quadratic roots alpha^2 + beta^2
  () => {
    const r1 = randInt(1, 6);
    const r2 = randInt(2, 7);
    const s = r1 + r2;
    const p = r1 * r2;
    const ans = r1 * r1 + r2 * r2;
    const mcq = buildUniqueMcq(`$${ans}$`, [
      `$${s * s}$`,
      `$${ans + 2 * p}$`,
      `$${Math.abs(ans - p)}$`,
      `$${ans + 4}$`,
    ])!;
    return {
      subject: "Mathematics",
      chapter: "Quadratic Equations",
      topic: "Symmetric Functions of Roots",
      difficulty: "Easy",
      type: "MCQ",
      year: null,
      shift: "Dynamic Mock Variant",
      question_text: `If $\\alpha$ and $\\beta$ are the roots of $x^2 - ${s}x + ${p} = 0$, find the value of $\\alpha^2 + \\beta^2$.`,
      options: mcq.options,
      correct_answer: mcq.correctIndex,
      formula_hint: "$\\alpha^2 + \\beta^2 = (\\alpha + \\beta)^2 - 2\\alpha\\beta$",
      solution_steps:
        `1. $\\alpha + \\beta = ${s}$, $\\alpha\\beta = ${p}$.\n` +
        `2. $\\alpha^2 + \\beta^2 = ${s}^2 - 2(${p}) = ${s * s} - ${2 * p} = ${ans}$.`,
      source: "JEE Dynamic Variation",
    };
  },
  // 2. Definite integral area under y = x^2
  () => {
    const b = pick([3, 6, 9]);
    const area = (b * b * b) / 3;
    return {
      subject: "Mathematics",
      chapter: "Indefinite & Definite Integration",
      topic: "Area Under Curves",
      difficulty: "Medium",
      type: "NUMERICAL",
      year: null,
      shift: "Dynamic Mock Variant",
      question_text: `Find the area (in square units) bounded by the curve $y = x^2$, the $x$-axis, and the lines $x = 0$ and $x = ${b}$.`,
      options: null,
      correct_answer: String(area),
      formula_hint: "$\\text{Area} = \\int_0^b x^2\\,dx$",
      solution_steps:
        `1. $\\text{Area} = \\int_0^{${b}} x^2\\,dx = \\left[\\frac{x^3}{3}\\right]_0^{${b}} = \\frac{${b}^3}{3} = ${area}$.`,
      source: "JEE Dynamic Variation",
    };
  },
  // 3. Adjoint determinant |adj(A)| = |A|^(n-1)
  () => {
    const det = pick([2, 3, 4, 5, 6, 7]);
    const ans = det * det;
    const mcq = buildUniqueMcq(`$${ans}$`, [
      `$${det}$`,
      `$${det * det * det}$`,
      `$${det * 3}$`,
      `$${ans + det}$`,
    ])!;
    return {
      subject: "Mathematics",
      chapter: "Matrices and Determinants",
      topic: "Properties of Adjoint",
      difficulty: "Medium",
      type: "MCQ",
      year: null,
      shift: "Dynamic Mock Variant",
      question_text: `If $A$ is a $3 \\times 3$ matrix with determinant $|A| = ${det}$, what is the value of $|\\text{adj}(A)|$?`,
      options: mcq.options,
      correct_answer: mcq.correctIndex,
      formula_hint: "$|\\text{adj}(A)| = |A|^{n-1}$",
      solution_steps:
        `1. For order $n = 3$, $|\\text{adj}(A)| = |A|^{3-1} = |A|^2$.\n` +
        `2. $|\\text{adj}(A)| = ${det}^2 = ${ans}$.`,
      source: "JEE Dynamic Variation",
    };
  },
  // 4. Continuity sin(kx)/x
  () => {
    const k = randInt(2, 12);
    return {
      subject: "Mathematics",
      chapter: "Limits, Continuity and Differentiability",
      topic: "Continuity & Standard Limits",
      difficulty: "Easy",
      type: "NUMERICAL",
      year: null,
      shift: "Dynamic Mock Variant",
      question_text: `If $f(x) = \\begin{cases} \\frac{\\sin ${k}x}{x}, & x \\ne 0 \\\\ m, & x = 0 \\end{cases}$ is continuous at $x = 0$, find the value of $m$.`,
      options: null,
      correct_answer: String(k),
      formula_hint: "$\\lim_{x\\to 0}\\frac{\\sin kx}{x} = k$",
      solution_steps:
        `1. $m = \\lim_{x \\to 0} \\frac{\\sin ${k}x}{x} = ${k} \\lim_{x \\to 0} \\frac{\\sin ${k}x}{${k}x} = ${k}$.`,
      source: "JEE Dynamic Variation",
    };
  },
  // 5. AM-GM max product
  () => {
    const half = randInt(4, 15);
    const sum = 2 * half;
    const maxProd = half * half;
    return {
      subject: "Mathematics",
      chapter: "Sequences and Series",
      topic: "AM-GM Inequality",
      difficulty: "Medium",
      type: "NUMERICAL",
      year: null,
      shift: "Dynamic Mock Variant",
      question_text: `If $a, b > 0$ satisfy $a + b = ${sum}$, find the maximum possible value of $ab$.`,
      options: null,
      correct_answer: String(maxProd),
      formula_hint: "$\\frac{a+b}{2} \\ge \\sqrt{ab}$",
      solution_steps:
        `1. By AM-GM: $\\sqrt{ab} \\le \\frac{${sum}}{2} = ${half}$.\n` +
        `2. Squaring: $ab \\le ${half}^2 = ${maxProd}$.`,
      source: "JEE Dynamic Variation",
    };
  },
  // 6. Perpendicular vectors dot product
  () => {
    const a1 = randInt(1, 5);
    const b2 = randInt(1, 4);
    const lam = randInt(2, 6);
    const a3 = randInt(1, 5);
    // a1*1 + lam*(-b2) + a3*b3 = 0 -> choose b3 = 1, a3 = lam*b2 - a1
    const neededA3 = lam * b2 - a1;
    if (neededA3 === 0) {
      return {
        subject: "Mathematics",
        chapter: "Vectors and 3D Geometry",
        topic: "Dot Product",
        difficulty: "Easy",
        type: "NUMERICAL",
        year: null,
        shift: "Dynamic Mock Variant",
        question_text: `If $\\vec{a} = 3\\hat{i} + \\lambda\\hat{j} + 2\\hat{k}$ and $\\vec{b} = 2\\hat{i} - 3\\hat{j} + 3\\hat{k}$ are perpendicular, find $\\lambda$.`,
        options: null,
        correct_answer: "4",
        formula_hint: "$\\vec{a} \\cdot \\vec{b} = 0$",
        solution_steps: `1. $6 - 3\\lambda + 6 = 0 \\implies 3\\lambda = 12 \\implies \\lambda = 4$.`,
        source: "JEE Dynamic Variation",
      };
    }
    return {
      subject: "Mathematics",
      chapter: "Vectors and 3D Geometry",
      topic: "Dot Product",
      difficulty: "Easy",
      type: "NUMERICAL",
      year: null,
      shift: "Dynamic Mock Variant",
      question_text: `If $\\vec{a} = ${a1}\\hat{i} + \\lambda\\hat{j} + (${neededA3})\\hat{k}$ and $\\vec{b} = \\hat{i} - ${b2}\\hat{j} + \\hat{k}$ are orthogonal, find $\\lambda$.`,
      options: null,
      correct_answer: String(lam),
      formula_hint: "$\\vec{a} \\cdot \\vec{b} = 0$",
      solution_steps:
        `1. $\\vec{a}\\cdot\\vec{b} = ${a1}(1) - ${b2}\\lambda + (${neededA3})(1) = 0$.\n` +
        `2. $${b2}\\lambda = ${a1 + neededA3} \\implies \\lambda = ${lam}$.`,
      source: "JEE Dynamic Variation",
    };
  },
  // 7. Parabola latus rectum
  () => {
    const lr = pick([4, 8, 12, 16, 20, 24]);
    const axis = pick(["x", "y"]);
    const eq = axis === "x" ? `y^2 = ${lr}x` : `x^2 = ${lr}y`;
    return {
      subject: "Mathematics",
      chapter: "Conic Sections",
      topic: "Parabola Latus Rectum",
      difficulty: "Easy",
      type: "NUMERICAL",
      year: null,
      shift: "Dynamic Mock Variant",
      question_text: `Find the length of the latus rectum of the parabola $${eq}$.`,
      options: null,
      correct_answer: String(lr),
      formula_hint: "Length of latus rectum $= 4a$",
      solution_steps: `1. Comparing with standard parabola ($4a = ${lr}$), the latus rectum length is $${lr}$.`,
      source: "JEE Dynamic Variation",
    };
  },
  // 8. Minimum of quadratic function f(x) = x^2 - 2hx + c
  () => {
    const h = randInt(2, 7);
    const minVal = randInt(1, 12);
    const c = h * h + minVal;
    const mcq = buildUniqueMcq(`$${minVal}$`, [
      `$${h}$`,
      `$${c}$`,
      `$${minVal + h}$`,
      `$${Math.max(0, minVal - h)}$`,
    ])!;
    return {
      subject: "Mathematics",
      chapter: "Application of Derivatives",
      topic: "Maxima & Minima",
      difficulty: "Medium",
      type: "MCQ",
      year: null,
      shift: "Dynamic Mock Variant",
      question_text: `Find the global minimum value of $f(x) = x^2 - ${2 * h}x + ${c}$ for $x \\in \\mathbb{R}$.`,
      options: mcq.options,
      correct_answer: mcq.correctIndex,
      formula_hint: "$f'(x) = 0$ at minimum",
      solution_steps:
        `1. $f'(x) = 2x - ${2 * h} = 0 \\implies x = ${h}$.\n` +
        `2. $f(${h}) = (${h})^2 - ${2 * h}(${h}) + ${c} = ${minVal}$.`,
      source: "JEE Dynamic Variation",
    };
  },
  // 9. Variance of AP observations
  () => {
    const d = pick([1, 2, 3, 4]);
    const start = randInt(1, 6);
    const obs = [0, 1, 2, 3, 4].map((i) => start + i * d);
    // Deviations from mean (obs[2]): -2d, -d, 0, d, 2d -> sum sq = 10 d^2 -> variance = 2 d^2
    const variance = 2 * d * d;
    return {
      subject: "Mathematics",
      chapter: "Probability and Statistics",
      topic: "Variance & Standard Deviation",
      difficulty: "Medium",
      type: "NUMERICAL",
      year: null,
      shift: "Dynamic Mock Variant",
      question_text: `Find the variance of the five observations: $${obs.join(", ")}$.`,
      options: null,
      correct_answer: String(variance),
      formula_hint: "$\\sigma^2 = \\frac{\\sum (x_i - \\bar{x})^2}{N}$",
      solution_steps:
        `1. Mean $\\bar{x} = ${obs[2]}$.\n` +
        `2. Deviations: $${-2 * d}, ${-d}, 0, ${d}, ${2 * d}$.\n` +
        `3. Variance $= \\frac{${10 * d * d}}{5} = ${variance}$.`,
      source: "JEE Dynamic Variation",
    };
  },
  // 10. Infinite GP sum
  () => {
    const a = pick([2, 3, 4, 5, 6]);
    const den = pick([2, 3, 4, 5]);
    // S = a / (1 - 1/den) = a * den / (den - 1)
    const num = a * den;
    const d = den - 1;
    const ansText = num % d === 0 ? `$${num / d}$` : `$\\frac{${num}}{${d}}$`;
    const mcq = buildUniqueMcq(ansText, [
      `$\\frac{${a}}{${d}}$`,
      `$${num}$`,
      `$\\frac{${num + 1}}{${d}}$`,
      `$${a * 2}$`,
    ])!;
    return {
      subject: "Mathematics",
      chapter: "Sequences and Series",
      topic: "Infinite Geometric Series",
      difficulty: "Easy",
      type: "MCQ",
      year: null,
      shift: "Dynamic Mock Variant",
      question_text: `Find the sum of the infinite geometric series $${a} + \\frac{${a}}{${den}} + \\frac{${a}}{${den * den}} + \\frac{${a}}{${den * den * den}} + \\cdots$.`,
      options: mcq.options,
      correct_answer: mcq.correctIndex,
      formula_hint: "$S_\\infty = \\frac{a}{1 - r}$ for $|r| < 1$",
      solution_steps:
        `1. $a = ${a}$, $r = \\frac{1}{${den}}$.\n` +
        `2. $S_\\infty = \\frac{${a}}{1 - 1/${den}} = \\frac{${num}}{${d}}${num % d === 0 ? ` = ${num / d}` : ""}.`,
      source: "JEE Dynamic Variation",
    };
  },
  // 11. Trigonometry: k * sin(theta)cos(theta)
  () => {
    const k = pick([4, 8, 12, 16, 20, 24, 28, 32]);
    const angle = pick([15, 75]);
    const val = k / 4; // k * sin(15)*cos(15) = (k/2)*sin(30) = k/4
    return {
      subject: "Mathematics",
      chapter: "Trigonometry",
      topic: "Multiple Angles",
      difficulty: "Easy",
      type: "NUMERICAL",
      year: null,
      shift: "Dynamic Mock Variant",
      question_text: `Find the exact value of $${k}\\sin ${angle}^\\circ \\cos ${angle}^\\circ$.`,
      options: null,
      correct_answer: String(val),
      formula_hint: "$2\\sin\\theta\\cos\\theta = \\sin 2\\theta$",
      solution_steps:
        `1. $${k}\\sin ${angle}^\\circ \\cos ${angle}^\\circ = \\frac{${k}}{2}\\sin(${2 * angle}^\\circ)$.\n` +
        `2. Since $\\sin ${2 * angle}^\\circ = \\frac{1}{2}$, the value is $\\frac{${k}}{4} = ${val}$.`,
      source: "JEE Dynamic Variation",
    };
  },
  // 12. Trigonometry: k * (sin^2(theta) + cos^2(theta)) + m * sec^2 - tan^2
  () => {
    const a = randInt(2, 9);
    const b = randInt(2, 9);
    const angle = pick([17, 23, 35, 42, 55, 68]);
    const val = a + b;
    const mcq = buildUniqueMcq(`$${val}$`, [
      `$${a - b === 0 ? a + 1 : Math.abs(a - b)}$`,
      `$${a * b}$`,
      `$${val + 2}$`,
      `$${val - 1}$`,
    ])!;
    return {
      subject: "Mathematics",
      chapter: "Trigonometry",
      topic: "Trigonometric Identities",
      difficulty: "Medium",
      type: "MCQ",
      year: null,
      shift: "Dynamic Mock Variant",
      question_text: `Evaluate $${a}(\\sin^2 ${angle}^\\circ + \\cos^2 ${angle}^\\circ) + ${b}(\\sec^2 ${angle}^\\circ - \\tan^2 ${angle}^\\circ)$.`,
      options: mcq.options,
      correct_answer: mcq.correctIndex,
      formula_hint: "$\\sin^2\\theta + \\cos^2\\theta = 1$ and $\\sec^2\\theta - \\tan^2\\theta = 1$",
      solution_steps:
        `1. Since $\\sin^2\\theta + \\cos^2\\theta = 1$ and $\\sec^2\\theta - \\tan^2\\theta = 1$ for all valid $\\theta$:\n` +
        `2. Value $= ${a}(1) + ${b}(1) = ${val}$.`,
      source: "JEE Dynamic Variation",
    };
  },
  // 13. Calculus: Hard Definite Integral int_0^a x^n dx
  () => {
    const n = pick([2, 3, 4]);
    const a = pick([2, 3, 4]);
    const mult = n + 1;
    const val = Math.pow(a, n + 1);
    const mcq = buildUniqueMcq(`$${val}$`, [
      `$${val * mult}$`,
      `$${Math.round(val / a)}$`,
      `$${val + a}$`,
    ]);
    return {
      subject: "Mathematics",
      chapter: "Indefinite & Definite Integration",
      topic: "Definite Integrals",
      difficulty: "Hard",
      type: "MCQ",
      year: null,
      shift: "Dynamic Mock Variant",
      question_text: `Evaluate the definite integral $${mult} \\int_0^{${a}} x^{${n}}\\,dx$.`,
      options: mcq.options,
      correct_answer: mcq.correctIndex,
      formula_hint: "$\\int_0^a x^n\\,dx = \\frac{a^{n+1}}{n+1}$",
      solution_steps:
        `1. $${mult}\\left[\\frac{x^{${n + 1}}}{${n + 1}}\\right]_0^{${a}} = ${a}^{${n + 1}} = ${val}$.`,
      source: "JEE Dynamic Variation",
    };
  },
  // 14. Matrices: Hard |kA| = k^n |A|
  () => {
    const n = pick([2, 3]);
    const k = pick([2, 3, 4]);
    const detA = randInt(2, 6);
    const val = Math.pow(k, n) * detA;
    const mcq = buildUniqueMcq(`$${val}$`, [
      `$${k * detA}$`,
      `$${Math.pow(k, n - 1) * detA}$`,
      `$${val + k}$`,
    ]);
    return {
      subject: "Mathematics",
      chapter: "Matrices and Determinants",
      topic: "Scalar Multiple Determinant",
      difficulty: "Hard",
      type: "MCQ",
      year: null,
      shift: "Dynamic Mock Variant",
      question_text: `If $A$ is a $${n} \\times ${n}$ square matrix with $|A| = ${detA}$, find $|${k}A|$.`,
      options: mcq.options,
      correct_answer: mcq.correctIndex,
      formula_hint: "$|kA| = k^n |A|$ for an $n \\times n$ matrix",
      solution_steps:
        `1. Using $|kA| = k^n |A|$ with $n = ${n}$ and $k = ${k}$:\n` +
        `2. $|${k}A| = ${k}^{${n}} \\times ${detA} = ${Math.pow(k, n)} \\times ${detA} = ${val}$.`,
      source: "JEE Dynamic Variation",
    };
  },
];

const TEMPLATES_BY_SUBJECT: Record<Subject, TemplateFn[]> = {
  Physics: PHYSICS_TEMPLATES,
  Chemistry: CHEMISTRY_TEMPLATES,
  Mathematics: MATH_TEMPLATES,
};

export function generateDynamicQuestions(params: {
  subjects: Subject[];
  difficulties: Difficulty[];
  questionTypes: QuestionType[];
  chapters: string[];
  existingTexts: Set<string>;
  neededCountBySubject: Partial<Record<Subject, number>>;
}): QuestionSeed[] {
  const generated: QuestionSeed[] = [];

  for (const subj of params.subjects) {
    const needed = params.neededCountBySubject[subj] ?? 0;
    if (needed <= 0) continue;
    const templates = TEMPLATES_BY_SUBJECT[subj];
    let attempts = 0;
    let added = 0;
    const maxAttempts = Math.max(2500, needed * 150);

    while (added < needed && attempts < maxAttempts) {
      attempts++;
      const q = pick(templates)();
      if (!params.difficulties.includes(q.difficulty)) continue;
      if (!params.questionTypes.includes(q.type)) continue;
      if (params.chapters.length > 0 && !params.chapters.includes(q.chapter)) continue;
      if (q.type === "MCQ" && (!q.options || new Set(q.options).size !== 4)) continue;
      if (params.existingTexts.has(q.question_text)) continue;

      params.existingTexts.add(q.question_text);
      generated.push(q);
      added++;
    }
  }

  return generated;
}
