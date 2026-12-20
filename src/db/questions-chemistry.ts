import type { QuestionSeed } from "./questions-physics";

export const CHEMISTRY_QUESTIONS: QuestionSeed[] = [
  {
    subject: "Chemistry",
    chapter: "Mole Concept & Stoichiometry",
    topic: "Limiting Reagent & Molarity",
    difficulty: "Easy",
    type: "MCQ",
    year: 2024,
    shift: "27 Jan Shift 1",
    question_text:
      "How many moles of $\\text{CH}_4$ are required to produce $22\\text{ g}$ of $\\text{CO}_2(\\text{g})$ after complete combustion? (Molar mass of $\\text{CO}_2 = 44\\text{ g/mol}$)",
    options: ["$0.5\\text{ mol}$", "$1.0\\text{ mol}$", "$0.25\\text{ mol}$", "$2.0\\text{ mol}$"],
    correct_answer: "0",
    formula_hint: "$\\text{CH}_4 + 2\\text{O}_2 \\rightarrow \\text{CO}_2 + 2\\text{H}_2\\text{O}$",
    solution_steps:
      "1. Balanced combustion equation: $\\text{CH}_4 + 2\\text{O}_2 \\rightarrow \\text{CO}_2 + 2\\text{H}_2\\text{O}$.\n" +
      "2. $1\\text{ mol}$ of $\\text{CH}_4$ gives $1\\text{ mol}$ of $\\text{CO}_2$ ($44\\text{ g}$).\n" +
      "3. Moles of $\\text{CO}_2$ in $22\\text{ g}$ = $\\frac{22}{44} = 0.5\\text{ mol}$.\n" +
      "4. Hence $0.5\\text{ mol}$ of $\\text{CH}_4$ is required.",
  },
  {
    subject: "Chemistry",
    chapter: "Mole Concept & Stoichiometry",
    topic: "Molarity & Dilution",
    difficulty: "Medium",
    type: "NUMERICAL",
    year: 2023,
    shift: "29 Jan Shift 2",
    question_text:
      "What volume (in $\\text{mL}$) of $2\\text{ M}$ $\\text{HCl}$ solution is required to prepare $500\\text{ mL}$ of $0.4\\text{ M}$ $\\text{HCl}$ solution?",
    options: null,
    correct_answer: "100",
    formula_hint: "$M_1 V_1 = M_2 V_2$",
    solution_steps:
      "1. Using the dilution formula $M_1 V_1 = M_2 V_2$.\n" +
      "2. $2 \\times V_1 = 0.4 \\times 500 = 200$.\n" +
      "3. $V_1 = \\frac{200}{2} = 100\\text{ mL}$.",
  },
  {
    subject: "Chemistry",
    chapter: "Atomic Structure",
    topic: "Quantum Numbers & Orbitals",
    difficulty: "Easy",
    type: "MCQ",
    year: 2025,
    shift: "22 Jan Shift 2",
    question_text:
      "Which of the following sets of quantum numbers $(n, l, m_l, m_s)$ is NOT permissible for an electron in an atom?",
    options: [
      "$(3, 2, -2, +1/2)$",
      "$(3, 3, -1, -1/2)$",
      "$(2, 1, 0, +1/2)$",
      "$(4, 0, 0, -1/2)$",
    ],
    correct_answer: "1",
    formula_hint: "$0 \\le l \\le n - 1$, $-l \\le m_l \\le +l$",
    solution_steps:
      "1. For a given principal quantum number $n$, azimuthal quantum number $l$ can take values from $0$ to $n - 1$.\n" +
      "2. In option $(3, 3, -1, -1/2)$, $n = 3$ and $l = 3$, which violates $l \\le n - 1$ (since max $l$ for $n=3$ is $2$).\n" +
      "3. Hence $(3, 3, -1, -1/2)$ is not permissible.",
  },
  {
    subject: "Chemistry",
    chapter: "Atomic Structure",
    topic: "de Broglie Wavelength",
    difficulty: "Medium",
    type: "MCQ",
    year: 2022,
    shift: "26 Jun Shift 1",
    question_text:
      "If the kinetic energy of an electron is increased by $4$ times, its de Broglie wavelength becomes:",
    options: [
      "Half of the initial value",
      "Double of the initial value",
      "One-fourth of the initial value",
      "Four times the initial value",
    ],
    correct_answer: "0",
    formula_hint: "$\\lambda = \\frac{h}{\\sqrt{2mK}}$",
    solution_steps:
      "1. de Broglie wavelength $\\lambda = \\frac{h}{p} = \\frac{h}{\\sqrt{2mK}}$.\n" +
      "2. Thus $\\lambda \\propto \\frac{1}{\\sqrt{K}}$.\n" +
      "3. If $K' = 4K$, then $\\lambda' = \\frac{\\lambda}{\\sqrt{4}} = \\frac{\\lambda}{2}$.",
  },
  {
    subject: "Chemistry",
    chapter: "Chemical Bonding",
    topic: "VSEPR Theory & Hybridization",
    difficulty: "Easy",
    type: "MCQ",
    year: 2024,
    shift: "04 Apr Shift 1",
    question_text:
      "What are the hybridization of Xenon and the molecular shape of $\\text{XeF}_4$ respectively?",
    options: [
      "$sp^3d^2$, Square planar",
      "$sp^3d$, See-saw",
      "$sp^3$, Tetrahedral",
      "$sp^3d^2$, Octahedral",
    ],
    correct_answer: "0",
    formula_hint: "Steric number = $\\frac{1}{2}(V + M - C + A)$",
    solution_steps:
      "1. Central atom $\\text{Xe}$ has $8$ valence electrons and $4$ monovalent $\\text{F}$ atoms.\n" +
      "2. Steric number = $\\frac{8 + 4}{2} = 6 \\implies sp^3d^2$ hybridization.\n" +
      "3. Out of $6$ electron pairs, $4$ are bond pairs and $2$ are lone pairs (axial positions), giving a **Square planar** shape.",
  },
  {
    subject: "Chemistry",
    chapter: "Chemical Bonding",
    topic: "Molecular Orbital Theory",
    difficulty: "Medium",
    type: "NUMERICAL",
    year: 2023,
    shift: "08 Apr Shift 2",
    question_text:
      "Using Molecular Orbital Theory, find the bond order of $\\text{O}_2^+$ ion. (Multiply your answer by $2$, i.e. enter $2 \\times \\text{Bond Order}$)",
    options: null,
    correct_answer: "5",
    formula_hint: "$\\text{BO} = \\frac{N_b - N_a}{2}$",
    solution_steps:
      "1. $\\text{O}_2$ has $16$ electrons and bond order $= 2.0$.\n" +
      "2. $\\text{O}_2^+$ has $15$ electrons (one electron removed from antibonding $\\pi^*_{2p}$ orbital).\n" +
      "3. $N_b = 10$, $N_a = 5 \\implies \\text{Bond Order} = \\frac{10 - 5}{2} = 2.5$.\n" +
      "4. Multiplying by $2$: $2 \\times 2.5 = 5$.",
  },
  {
    subject: "Chemistry",
    chapter: "Chemical Thermodynamics",
    topic: "Enthalpy & Entropy",
    difficulty: "Medium",
    type: "MCQ",
    year: 2024,
    shift: "30 Jan Shift 1",
    question_text:
      "For a reaction at $300\\text{ K}$, $\\Delta H = -30\\text{ kJ/mol}$ and $\\Delta S = -100\\text{ J/(mol K)}$. What is the value of $\\Delta G$ and is the reaction spontaneous?",
    options: [
      "$\\Delta G = 0\\text{ kJ/mol}$, at equilibrium",
      "$\\Delta G = -60\\text{ kJ/mol}$, spontaneous",
      "$\\Delta G = +30\\text{ kJ/mol}$, non-spontaneous",
      "$\\Delta G = -10\\text{ kJ/mol}$, spontaneous",
    ],
    correct_answer: "0",
    formula_hint: "$\\Delta G = \\Delta H - T\\Delta S$",
    solution_steps:
      "1. Convert $\\Delta S$ to kJ: $\\Delta S = -100\\text{ J/(mol K)} = -0.1\\text{ kJ/(mol K)}$.\n" +
      "2. $\\Delta G = \\Delta H - T\\Delta S = -30 - 300(-0.1) = -30 + 30 = 0\\text{ kJ/mol}$.\n" +
      "3. Since $\\Delta G = 0$, the system is at equilibrium.",
  },
  {
    subject: "Chemistry",
    chapter: "Chemical & Ionic Equilibrium",
    topic: "pH & Buffer Solutions",
    difficulty: "Hard",
    type: "NUMERICAL",
    year: 2023,
    shift: "15 Apr Shift 1",
    question_text:
      "Calculate the pH of a buffer solution containing $0.1\\text{ M}$ $\\text{CH}_3\\text{COOH}$ ($pK_a = 4.76$) and $0.1\\text{ M}$ $\\text{CH}_3\\text{COONa}$. (Give answer rounded to nearest integer)",
    options: null,
    correct_answer: "5",
    formula_hint: "$\\text{pH} = pK_a + \\log\\frac{[\\text{Salt}]}{[\\text{Acid}]}$",
    solution_steps:
      "1. By Henderson-Hasselbalch equation: $\\text{pH} = pK_a + \\log\\frac{[\\text{CH}_3\\text{COONa}]}{[\\text{CH}_3\\text{COOH}]}$.\n" +
      "2. Since $[\\text{Salt}] = [\\text{Acid}] = 0.1\\text{ M}$, $\\log(0.1/0.1) = \\log(1) = 0$.\n" +
      "3. $\\text{pH} = 4.76 + 0 = 4.76 \\approx 5$ (rounded to nearest integer).",
  },
  {
    subject: "Chemistry",
    chapter: "Chemical & Ionic Equilibrium",
    topic: "Le Chatelier & Kp-Kc",
    difficulty: "Easy",
    type: "MCQ",
    year: 2022,
    shift: "27 Jun Shift 1",
    question_text:
      "For the reaction $\\text{N}_2(\\text{g}) + 3\\text{H}_2(\\text{g}) \\rightleftharpoons 2\\text{NH}_3(\\text{g})$, the relation between $K_p$ and $K_c$ is:",
    options: [
      "$K_p = K_c (RT)^{-2}$",
      "$K_p = K_c (RT)^{2}$",
      "$K_p = K_c (RT)^{-1}$",
      "$K_p = K_c$",
    ],
    correct_answer: "0",
    formula_hint: "$K_p = K_c (RT)^{\\Delta n_g}$",
    solution_steps:
      "1. $\\Delta n_g = (\\text{moles of gaseous products}) - (\\text{moles of gaseous reactants})$.\n" +
      "2. $\\Delta n_g = 2 - (1 + 3) = -2$.\n" +
      "3. Therefore, $K_p = K_c (RT)^{-2}$.",
  },
  {
    subject: "Chemistry",
    chapter: "Electrochemistry",
    topic: "Nernst Equation & Cell EMF",
    difficulty: "Hard",
    type: "MCQ",
    year: 2025,
    shift: "23 Jan Shift 1",
    question_text:
      "Given $E^\\circ_{\\text{Zn}^{2+}/\\text{Zn}} = -0.76\\text{ V}$ and $E^\\circ_{\\text{Cu}^{2+}/\\text{Cu}} = +0.34\\text{ V}$, what is the standard EMF ($E^\\circ_{\\text{cell}}$) of the Daniell cell $\\text{Zn}|\\text{Zn}^{2+}||\\text{Cu}^{2+}|\\text{Cu}$?",
    options: ["$1.10\\text{ V}$", "$0.42\\text{ V}$", "$-1.10\\text{ V}$", "$0.76\\text{ V}$"],
    correct_answer: "0",
    formula_hint: "$E^\\circ_{\\text{cell}} = E^\\circ_{\\text{cathode}} - E^\\circ_{\\text{anode}}$",
    solution_steps:
      "1. At cathode (reduction): $\\text{Cu}^{2+} + 2e^- \\rightarrow \\text{Cu}$, $E^\\circ = +0.34\\text{ V}$.\n" +
      "2. At anode (oxidation): $\\text{Zn} \\rightarrow \\text{Zn}^{2+} + 2e^-$, $E^\\circ_{\\text{red}} = -0.76\\text{ V}$.\n" +
      "3. $E^\\circ_{\\text{cell}} = 0.34 - (-0.76) = 1.10\\text{ V}$.",
  },
  {
    subject: "Chemistry",
    chapter: "Chemical Kinetics",
    topic: "First Order Reactions",
    difficulty: "Medium",
    type: "NUMERICAL",
    year: 2024,
    shift: "01 Feb Shift 2",
    question_text:
      "A first-order reaction is $50\\%$ complete in $15\\text{ minutes}$. How many minutes will it take for the reaction to be $87.5\\%$ complete?",
    options: null,
    correct_answer: "45",
    formula_hint: "$t_{87.5\\%} = 3 \\times t_{1/2}$",
    solution_steps:
      "1. For a first-order reaction, half-life $t_{1/2} = 15\\text{ min}$ is independent of initial concentration.\n" +
      "2. $87.5\\%$ completion means $12.5\\% = \\frac{1}{8} = \\left(\\frac{1}{2}\\right)^3$ of reactant remains.\n" +
      "3. Thus $3$ half-lives have elapsed: $t = 3 \\times 15 = 45\\text{ minutes}$.",
  },
  {
    subject: "Chemistry",
    chapter: "Solutions & Colligative Properties",
    topic: "Osmotic Pressure & Boiling Point Elevation",
    difficulty: "Medium",
    type: "MCQ",
    year: 2023,
    shift: "06 Apr Shift 2",
    question_text:
      "Which of the following aqueous solutions of equal molality ($0.1\\text{ m}$) will have the highest boiling point (assuming $100\\%$ dissociation)?",
    options: [
      "$0.1\\text{ m}$ Glucose",
      "$0.1\\text{ m}$ $\\text{NaCl}$",
      "$0.1\\text{ m}$ $\\text{BaCl}_2$",
      "$0.1\\text{ m}$ $\\text{Al}_2(\\text{SO}_4)_3$",
    ],
    correct_answer: "3",
    formula_hint: "$\\Delta T_b = i K_b m$",
    solution_steps:
      "1. Boiling point elevation $\\Delta T_b = i K_b m$ is directly proportional to the van't Hoff factor $i$.\n" +
      "2. Values of $i$: Glucose $= 1$, $\\text{NaCl} = 2$, $\\text{BaCl}_2 = 3$, $\\text{Al}_2(\\text{SO}_4)_3 = 2 + 3 = 5$.\n" +
      "3. Since $\\text{Al}_2(\\text{SO}_4)_3$ has the highest $i = 5$, it has the highest boiling point.",
  },
  {
    subject: "Chemistry",
    chapter: "Coordination Compounds",
    topic: "IUPAC Naming, Magnetic Moment & CFT",
    difficulty: "Medium",
    type: "MCQ",
    year: 2024,
    shift: "05 Apr Shift 2",
    question_text:
      "What is the spin-only magnetic moment of $[\\text{Fe(CN)}_6]^{4-}$? (Atomic number of $\\text{Fe} = 26$)",
    options: ["$0\\text{ BM}$", "$4.90\\text{ BM}$", "$5.92\\text{ BM}$", "$1.73\\text{ BM}$"],
    correct_answer: "0",
    formula_hint: "$\\mu = \\sqrt{n(n+2)}\\text{ BM}$",
    solution_steps:
      "1. In $[\\text{Fe(CN)}_6]^{4-}$, oxidation state of $\\text{Fe}$ is $+2$ ($3d^6$ configuration).\n" +
      "2. $\\text{CN}^-$ is a strong field ligand, so all $6$ electrons pair up in the $t_{2g}$ orbitals ($t_{2g}^6 e_g^0$).\n" +
      "3. Number of unpaired electrons $n = 0 \\implies \\mu = 0\\text{ BM}$.",
  },
  {
    subject: "Chemistry",
    chapter: "Coordination Compounds",
    topic: "Oxidation State & Coordination Number",
    difficulty: "Easy",
    type: "NUMERICAL",
    year: 2022,
    shift: "28 Jul Shift 1",
    question_text:
      "What is the coordination number of Cobalt in the complex $[\\text{Co(en)}_2\\text{Cl}_2]\\text{Cl}$?",
    options: null,
    correct_answer: "6",
    formula_hint: "$\\text{en}$ (ethylenediamine) is a bidentate ligand",
    solution_steps:
      "1. Each ethylenediamine ($\\text{en}$) is a bidentate ligand contributing $2$ donor atoms.\n" +
      "2. Two $\\text{en}$ ligands contribute $2 \\times 2 = 4$ coordination bonds.\n" +
      "3. Two $\\text{Cl}^-$ ligands inside the coordination sphere contribute $2 \\times 1 = 2$ bonds.\n" +
      "4. Total coordination number = $4 + 2 = 6$.",
  },
  {
    subject: "Chemistry",
    chapter: "d and f Block Elements",
    topic: "Transition Metal Properties",
    difficulty: "Easy",
    type: "MCQ",
    year: 2025,
    shift: "24 Jan Shift 2",
    question_text:
      "Which of the following ions is colourless in aqueous solution?",
    options: [
      "$\\text{Ti}^{3+}$ ($Z = 22$)",
      "$\\text{Sc}^{3+}$ ($Z = 21$)",
      "$\\text{V}^{3+}$ ($Z = 23$)",
      "$\\text{Cu}^{2+}$ ($Z = 29$)",
    ],
    correct_answer: "1",
    formula_hint: "Colourless if $d^0$ or $d^{10}$ (no $d-d$ transition)",
    solution_steps:
      "1. Electronic configuration of $\\text{Sc}$ ($Z = 21$) is $[\\text{Ar}] 3d^1 4s^2$.\n" +
      "2. $\\text{Sc}^{3+}$ has $[\\text{Ar}] 3d^0$ configuration — no unpaired $d$-electrons for $d-d$ transition.\n" +
      "3. Therefore $\\text{Sc}^{3+}$ is colourless, while $\\text{Ti}^{3+}$ ($3d^1$), $\\text{V}^{3+}$ ($3d^2$), and $\\text{Cu}^{2+}$ ($3d^9$) are coloured.",
  },
  {
    subject: "Chemistry",
    chapter: "General Organic Chemistry (GOC)",
    topic: "Acidity, Basicity & Aromaticity",
    difficulty: "Medium",
    type: "MCQ",
    year: 2024,
    shift: "29 Jan Shift 2",
    question_text:
      "Which of the following compounds is the strongest acid?",
    options: [
      "Phenol",
      "$o$-Nitrophenol",
      "$p$-Nitrophenol",
      "$p$-Cresol",
    ],
    correct_answer: "2",
    formula_hint: "$-M$ and $-I$ groups stabilize phenoxide ion; H-bonding affects $o$-nitrophenol",
    solution_steps:
      "1. Electron-withdrawing $-\\text{NO}_2$ group stabilizes the phenoxide ion via both $-M$ and $-I$ effects, making nitrophenols much stronger acids than phenol and $p$-cresol.\n" +
      "2. Between $o$-nitrophenol and $p$-nitrophenol, $o$-nitrophenol has intramolecular hydrogen bonding which slightly hinders $H^+$ release.\n" +
      "3. Thus **$p$-Nitrophenol** is the strongest acid among the given options.",
  },
  {
    subject: "Chemistry",
    chapter: "General Organic Chemistry (GOC)",
    topic: "Isomerism & Carbocation Stability",
    difficulty: "Hard",
    type: "MCQ",
    year: 2023,
    shift: "24 Jan Shift 1",
    question_text:
      "Arrange the following carbocations in decreasing order of stability:\n(I) $(\\text{CH}_3)_3\\text{C}^+$  (II) $\\text{C}_6\\text{H}_5\\text{CH}_2^+$  (III) $\\text{CH}_3\\text{CH}_2^+$  (IV) $(\\text{C}_6\\text{H}_5)_3\\text{C}^+$",
    options: [
      "$\\text{IV} > \\text{I} > \\text{II} > \\text{III}$",
      "$\\text{I} > \\text{IV} > \\text{II} > \\text{III}$",
      "$\\text{IV} > \\text{II} > \\text{I} > \\text{III}$",
      "$\\text{II} > \\text{IV} > \\text{I} > \\text{III}$",
    ],
    correct_answer: "0",
    formula_hint: "Triphenylmethyl ($9$ resonance structures) $> 3^\\circ$ alkyl ($9$ hyperconjugative H) $>$ benzyl $> 1^\\circ$ ethyl",
    solution_steps:
      "1. $(\\text{C}_6\\text{H}_5)_3\\text{C}^+$ (IV) has extensive resonance across $3$ phenyl rings — most stable.\n" +
      "2. $(\\text{CH}_3)_3\\text{C}^+$ (I) has $9$ $\\alpha$-hydrogens (hyperconjugation) + $3$ $+I$ methyl groups, making it slightly more stable than benzyl $\\text{C}_6\\text{H}_5\\text{CH}_2^+$ (II).\n" +
      "3. $\\text{CH}_3\\text{CH}_2^+$ (III) is a primary carbocation with only $3$ $\\alpha$-H — least stable.\n" +
      "4. Order: $\\text{IV} > \\text{I} > \\text{II} > \\text{III}$.",
  },
  {
    subject: "Chemistry",
    chapter: "Hydrocarbons & Haloalkanes",
    topic: "SN1 / SN2 & Markovnikov Addition",
    difficulty: "Easy",
    type: "MCQ",
    year: 2024,
    shift: "09 Apr Shift 2",
    question_text:
      "Which alkyl halide reacts fastest via the $\\text{S}_\\text{N}2$ mechanism with $\\text{NaOH}$ in DMSO?",
    options: [
      "$\\text{CH}_3\\text{Br}$",
      "$(\\text{CH}_3)_2\\text{CHBr}$",
      "$(\\text{CH}_3)_3\\text{CBr}$",
      "$\\text{CH}_3\\text{CH}_2\\text{Br}$",
    ],
    correct_answer: "0",
    formula_hint: "$\\text{S}_\\text{N}2$ rate order: $\\text{CH}_3\\text{X} > 1^\\circ > 2^\\circ > 3^\\circ$",
    solution_steps:
      "1. $\\text{S}_\\text{N}2$ involves backside nucleophilic attack in a single concerted step.\n" +
      "2. Less steric hindrance leads to a much faster reaction.\n" +
      "3. Therefore methyl bromide ($\\text{CH}_3\\text{Br}$) has the least steric hindrance and reacts fastest.",
  },
  {
    subject: "Chemistry",
    chapter: "Aldehydes, Ketones and Carboxylic Acids",
    topic: "Named Reactions (Aldol & Cannizzaro)",
    difficulty: "Medium",
    type: "MCQ",
    year: 2025,
    shift: "28 Jan Shift 2",
    question_text:
      "Which of the following aldehydes undergoes the Cannizzaro reaction when treated with concentrated $\\text{NaOH}$?",
    options: [
      "$\\text{CH}_3\\text{CHO}$",
      "$\\text{CH}_3\\text{CH}_2\\text{CHO}$",
      "$\\text{C}_6\\text{H}_5\\text{CHO}$",
      "$(\\text{CH}_3)_2\\text{CHCHO}$",
    ],
    correct_answer: "2",
    formula_hint: "Cannizzaro reaction occurs in aldehydes with NO $\\alpha$-hydrogen",
    solution_steps:
      "1. Cannizzaro reaction requires an aldehyde having **no $\\alpha$-hydrogen**.\n" +
      "2. $\\text{CH}_3\\text{CHO}$ ($3\\,\\alpha$-H), $\\text{CH}_3\\text{CH}_2\\text{CHO}$ ($2\\,\\alpha$-H), and $(\\text{CH}_3)_2\\text{CHCHO}$ ($1\\,\\alpha$-H) all have $\\alpha$-hydrogens and undergo Aldol condensation.\n" +
      "3. Benzaldehyde ($\\text{C}_6\\text{H}_5\\text{CHO}$) has no $\\alpha$-hydrogen, so it undergoes Cannizzaro reaction.",
  },
  {
    subject: "Chemistry",
    chapter: "Biomolecules",
    topic: "Amino Acids & Carbohydrates",
    difficulty: "Easy",
    type: "MCQ",
    year: 2023,
    shift: "10 Apr Shift 2",
    question_text:
      "Which of the following is the ONLY optically inactive naturally occurring $\\alpha$-amino acid?",
    options: ["Alanine", "Glycine", "Valine", "Serine"],
    correct_answer: "1",
    formula_hint: "Chiral carbon has $4$ different groups",
    solution_steps:
      "1. Structure of Glycine is $\\text{H}_2\\text{N}-\\text{CH}_2-\\text{COOH}$.\n" +
      "2. The $\\alpha$-carbon carries two identical hydrogen atoms, so it has no chiral centre.\n" +
      "3. Therefore Glycine is optically inactive.",
  },
  {
    subject: "Chemistry",
    chapter: "Periodic Properties",
    topic: "Ionization Enthalpy & Electronegativity",
    difficulty: "Medium",
    type: "MCQ",
    year: 2024,
    shift: "06 Apr Shift 1",
    question_text:
      "The correct order of first ionization enthalpy ($\\text{IE}_1$) for the second-period elements $\\text{B, C, N, O}$ is:",
    options: [
      "$\\text{B} < \\text{C} < \\text{O} < \\text{N}$",
      "$\\text{B} < \\text{C} < \\text{N} < \\text{O}$",
      "$\\text{C} < \\text{B} < \\text{O} < \\text{N}$",
      "$\\text{B} < \\text{O} < \\text{C} < \\text{N}$",
    ],
    correct_answer: "0",
    formula_hint: "Half-filled $2p^3$ of Nitrogen has extra stability compared to $2p^4$ of Oxygen",
    solution_steps:
      "1. Across a period, $\\text{IE}_1$ generally increases due to increasing effective nuclear charge.\n" +
      "2. However, Nitrogen ($1s^2 2s^2 2p^3$) has an exactly half-filled $2p$ subshell, giving it greater stability than Oxygen ($1s^2 2s^2 2p^4$).\n" +
      "3. Thus $\\text{IE}_1$ of $\\text{N} > \\text{O}$, giving the order $\\text{B} < \\text{C} < \\text{O} < \\text{N}$.",
  },
  {
    subject: "Chemistry",
    chapter: "Amines & Diazonium Salts",
    topic: "Basicity of Amines",
    difficulty: "Hard",
    type: "MCQ",
    year: 2022,
    shift: "25 Jul Shift 2",
    question_text:
      "In aqueous solution, what is the correct decreasing order of basic strength among methyl-substituted amines?",
    options: [
      "$(\\text{CH}_3)_2\\text{NH} > \\text{CH}_3\\text{NH}_2 > (\\text{CH}_3)_3\\text{N} > \\text{NH}_3$",
      "$(\\text{CH}_3)_3\\text{N} > (\\text{CH}_3)_2\\text{NH} > \\text{CH}_3\\text{NH}_2 > \\text{NH}_3$",
      "$\\text{CH}_3\\text{NH}_2 > (\\text{CH}_3)_2\\text{NH} > (\\text{CH}_3)_3\\text{N} > \\text{NH}_3$",
      "$(\\text{CH}_3)_2\\text{NH} > (\\text{CH}_3)_3\\text{N} > \\text{CH}_3\\text{NH}_2 > \\text{NH}_3$",
    ],
    correct_answer: "0",
    formula_hint: "Combined $+I$ effect, solvation effect, and steric hindrance in water",
    solution_steps:
      "1. In aqueous medium, basicity depends on $+I$ effect, hydration of conjugate acid, and steric hindrance.\n" +
      "2. For methylamines in water, $2^\\circ > 1^\\circ > 3^\\circ > \\text{NH}_3$.\n" +
      "3. Hence $(\\text{CH}_3)_2\\text{NH} > \\text{CH}_3\\text{NH}_2 > (\\text{CH}_3)_3\\text{N} > \\text{NH}_3$.",
  },
  {
    subject: "Chemistry",
    chapter: "p-Block Elements",
    topic: "Oxoacids & Structures",
    difficulty: "Medium",
    type: "NUMERICAL",
    year: 2023,
    shift: "11 Apr Shift 1",
    question_text:
      "What is the basicity (number of ionizable $\\text{H}^+$ ions) of hypophosphorous acid ($\\text{H}_3\\text{PO}_2$)?",
    options: null,
    correct_answer: "1",
    formula_hint: "Only $\\text{H}$ attached to $\\text{O}$ ($\\text{P}-\\text{OH}$) is acidic",
    solution_steps:
      "1. Structure of $\\text{H}_3\\text{PO}_2$ has one $\\text{P}=\\text{O}$ bond, one $\\text{P}-\\text{OH}$ bond, and two $\\text{P}-\\text{H}$ bonds.\n" +
      "2. Only the hydrogen in the $-\\text{OH}$ group is ionizable.\n" +
      "3. Therefore $\\text{H}_3\\text{PO}_2$ is monobasic (basicity $= 1$).",
  },
  {
    subject: "Chemistry",
    chapter: "Electrochemistry",
    topic: "Faraday's Laws of Electrolysis",
    difficulty: "Medium",
    type: "NUMERICAL",
    year: 2024,
    shift: "08 Apr Shift 1",
    question_text:
      "How many Faradays of electricity are required to reduce $1\\text{ mole}$ of $\\text{MnO}_4^-$ to $\\text{Mn}^{2+}$ in acidic medium?",
    options: null,
    correct_answer: "5",
    formula_hint: "Change in oxidation state of $\\text{Mn}$ per mole",
    solution_steps:
      "1. In $\\text{MnO}_4^-$, oxidation state of $\\text{Mn}$ is $+7$.\n" +
      "2. Half-reaction: $\\text{MnO}_4^- + 8\\text{H}^+ + 5e^- \\rightarrow \\text{Mn}^{2+} + 4\\text{H}_2\\text{O}$.\n" +
      "3. $5\\text{ moles}$ of electrons are required per mole of $\\text{MnO}_4^-$, which equals $5\\text{ Faradays}$.",
  },
  {
    subject: "Chemistry",
    chapter: "Redox & Volumetric Analysis",
    topic: "Oxidation Number",
    difficulty: "Easy",
    type: "NUMERICAL",
    year: 2021,
    shift: "17 Mar Shift 1",
    question_text:
      "Find the oxidation state of Chromium in potassium dichromate ($\\text{K}_2\\text{Cr}_2\\text{O}_7$).",
    options: null,
    correct_answer: "6",
    formula_hint: "$2(+1) + 2x + 7(-2) = 0$",
    solution_steps:
      "1. Let oxidation state of $\\text{Cr}$ be $x$.\n" +
      "2. $2(+1) + 2x + 7(-2) = 0 \\implies 2 + 2x - 14 = 0$.\n" +
      "3. $2x = 12 \\implies x = +6$.",
  },
  {
    subject: "Chemistry",
    chapter: "Solutions & Colligative Properties",
    topic: "Raoult's Law",
    difficulty: "Easy",
    type: "NUMERICAL",
    year: 2024,
    shift: "31 Jan Shift 1",
    question_text:
      "Two liquids $A$ and $B$ form an ideal solution. At $300\\text{ K}$, the vapour pressure of pure $A$ is $100\\text{ mmHg}$ and pure $B$ is $200\\text{ mmHg}$. Find the total vapour pressure (in $\\text{mmHg}$) of an equimolar mixture of $A$ and $B$.",
    options: null,
    correct_answer: "150",
    formula_hint: "$P_{\\text{total}} = x_A P_A^\\circ + x_B P_B^\\circ$",
    solution_steps:
      "1. For an equimolar mixture, $x_A = 0.5$ and $x_B = 0.5$.\n" +
      "2. $P_{\\text{total}} = (0.5)(100) + (0.5)(200) = 50 + 100 = 150\\text{ mmHg}$.",
  },
  {
    subject: "Chemistry",
    chapter: "Chemical Kinetics",
    topic: "Arrhenius Equation",
    difficulty: "Hard",
    type: "MCQ",
    year: 2023,
    shift: "25 Jan Shift 1",
    question_text:
      "In the Arrhenius equation $k = A e^{-E_a / RT}$, a plot of $\\ln k$ versus $\\frac{1}{T}$ gives a straight line with slope equal to:",
    options: [
      "$-\\frac{E_a}{R}$",
      "$\\frac{E_a}{R}$",
      "$-\\frac{E_a}{2.303 R}$",
      "$\\ln A$",
    ],
    correct_answer: "0",
    formula_hint: "$\\ln k = \\ln A - \\frac{E_a}{R}\\left(\\frac{1}{T}\\right)$",
    solution_steps:
      "1. Taking natural log of $k = A e^{-E_a / RT}$ gives $\\ln k = \\ln A - \\frac{E_a}{R}\\left(\\frac{1}{T}\\right)$.\n" +
      "2. Comparing with $y = c + mx$ where $y = \\ln k$ and $x = \\frac{1}{T}$, the slope is $m = -\\frac{E_a}{R}$.",
  },
  {
    subject: "Chemistry",
    chapter: "Alcohols, Phenols and Ethers",
    topic: "Lucas Test & Williamson Synthesis",
    difficulty: "Easy",
    type: "MCQ",
    year: 2022,
    shift: "29 Jun Shift 2",
    question_text:
      "Which alcohol gives immediate turbidity at room temperature with the Lucas reagent (conc. $\\text{HCl} + \\text{anhydrous ZnCl}_2$)?",
    options: [
      "$2$-Methylpropan-$2$-ol ($3^\\circ$)",
      "Propan-$2$-ol ($2^\\circ$)",
      "Propan-$1$-ol ($1^\\circ$)",
      "Ethanol ($1^\\circ$)",
    ],
    correct_answer: "0",
    formula_hint: "Reactivity with Lucas reagent follows carbocation stability: $3^\\circ > 2^\\circ > 1^\\circ$",
    solution_steps:
      "1. Lucas test proceeds via an $\\text{S}_\\text{N}1$-like carbocation intermediate.\n" +
      "2. Tertiary ($3^\\circ$) alcohols form the most stable $3^\\circ$ carbocation and produce turbidity immediately.\n" +
      "3. $2$-Methylpropan-$2$-ol is a $3^\\circ$ alcohol.",
  },
  {
    subject: "Chemistry",
    chapter: "Coordination Compounds",
    topic: "Hybridization & Geometry",
    difficulty: "Hard",
    type: "MCQ",
    year: 2025,
    shift: "29 Jan Shift 1",
    question_text:
      "What are the hybridization and geometry of $[\\text{Ni(CN)}_4]^{2-}$?",
    options: [
      "$dsp^2$, Square planar",
      "$sp^3$, Tetrahedral",
      "$sp^3d^2$, Octahedral",
      "$d^2sp^3$, Octahedral",
    ],
    correct_answer: "0",
    formula_hint: "$\\text{Ni}^{2+}$ is $3d^8$; $\\text{CN}^-$ is a strong field ligand causing pairing",
    solution_steps:
      "1. $\\text{Ni}$ ($Z=28$) in $+2$ state is $3d^8$.\n" +
      "2. Strong field $\\text{CN}^-$ pairs the two unpaired $3d$ electrons, vacating one $3d$ orbital.\n" +
      "3. Using one $3d$, one $4s$, and two $4p$ orbitals gives $dsp^2$ hybridization and **Square planar** geometry (diamagnetic).",
  },
  {
    subject: "Chemistry",
    chapter: "Atomic Structure",
    topic: "Bohr Radius & Energy",
    difficulty: "Medium",
    type: "NUMERICAL",
    year: 2024,
    shift: "09 Apr Shift 1",
    question_text:
      "What is the ratio of the radius of the $2^\\text{nd}$ Bohr orbit to the $1^\\text{st}$ Bohr orbit in a Hydrogen atom?",
    options: null,
    correct_answer: "4",
    formula_hint: "$r_n \\propto \\frac{n^2}{Z}$",
    solution_steps:
      "1. Bohr radius $r_n = 0.529\\,\\frac{n^2}{Z}\\text{ \\AA}$.\n" +
      "2. For Hydrogen ($Z = 1$), $\\frac{r_2}{r_1} = \\frac{2^2}{1^2} = 4$.",
  },
  {
    subject: "Chemistry",
    chapter: "Hydrocarbons & Haloalkanes",
    topic: "Ozonolysis of Alkenes",
    difficulty: "Medium",
    type: "MCQ",
    year: 2023,
    shift: "12 Apr Shift 1",
    question_text:
      "Reductive ozonolysis ($\\text{O}_3$, followed by $\\text{Zn}/\\text{H}_2\\text{O}$) of but-$2$-ene yields:",
    options: [
      "$2$ moles of Ethanal ($\\text{CH}_3\\text{CHO}$)",
      "$1$ mole of Methanal and $1$ mole of Propanal",
      "$2$ moles of Propanone",
      "$2$ moles of Ethanoic acid",
    ],
    correct_answer: "0",
    formula_hint: "Cleave $\\text{C}=\\text{C}$ and attach $=\\text{O}$ to both carbons",
    solution_steps:
      "1. But-$2$-ene is $\\text{CH}_3-\\text{CH}=\\text{CH}-\\text{CH}_3$.\n" +
      "2. Breaking the double bond and adding $=\\text{O}$ to each $\\text{sp}^2$ carbon gives two identical molecules of $\\text{CH}_3\\text{CHO}$ (ethanal).",
  },
];
