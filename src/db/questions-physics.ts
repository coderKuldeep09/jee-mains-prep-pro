import type { Difficulty, QuestionType, Subject } from "@/types";

export interface QuestionSeed {
  subject: Subject;
  chapter: string;
  topic: string;
  difficulty: Difficulty;
  type: QuestionType;
  year: number | null;
  shift: string | null;
  question_text: string;
  options: string[] | null;
  correct_answer: string;
  solution_steps: string;
  formula_hint: string;
  source?: string;
}

export const PHYSICS_QUESTIONS: QuestionSeed[] = [
  {
    subject: "Physics",
    chapter: "Kinematics",
    topic: "Projectile Motion",
    difficulty: "Easy",
    type: "MCQ",
    year: 2024,
    shift: "27 Jan Shift 1",
    question_text:
      "A projectile is thrown with an initial velocity of $20\\text{ m/s}$ at an angle of $60^\\circ$ with the horizontal. What is the maximum height attained by the projectile? (Take $g = 10\\text{ m/s}^2$)",
    options: ["$10\\text{ m}$", "$15\\text{ m}$", "$20\\text{ m}$", "$5\\text{ m}$"],
    correct_answer: "1",
    formula_hint: "$H_{\\max} = \\frac{u^2 \\sin^2\\theta}{2g}$",
    solution_steps:
      "1. Given $u = 20\\text{ m/s}$, $\\theta = 60^\\circ$, and $g = 10\\text{ m/s}^2$.\n" +
      "2. Maximum height formula: $H_{\\max} = \\frac{u^2 \\sin^2\\theta}{2g}$.\n" +
      "3. Substitute values: $\\sin 60^\\circ = \\frac{\\sqrt{3}}{2} \\implies \\sin^2 60^\\circ = \\frac{3}{4}$.\n" +
      "4. $H_{\\max} = \\frac{20^2 \\times (3/4)}{2 \\times 10} = \\frac{400 \\times 3}{4 \\times 20} = \\frac{300}{20} = 15\\text{ m}$.",
  },
  {
    subject: "Physics",
    chapter: "Kinematics",
    topic: "Relative Motion",
    difficulty: "Medium",
    type: "MCQ",
    year: 2023,
    shift: "24 Jan Shift 2",
    question_text:
      "A particle moves along a straight line such that its displacement is given by $x = t^3 - 6t^2 + 9t + 4$ (in meters). At what time(s) is its velocity zero?",
    options: [
      "$t = 1\\text{ s}$ and $t = 3\\text{ s}$",
      "$t = 2\\text{ s}$ only",
      "$t = 1\\text{ s}$ and $t = 2\\text{ s}$",
      "$t = 3\\text{ s}$ only",
    ],
    correct_answer: "0",
    formula_hint: "$v = \\frac{dx}{dt}$",
    solution_steps:
      "1. Displacement is $x(t) = t^3 - 6t^2 + 9t + 4$.\n" +
      "2. Differentiate w.r.t. $t$ to get velocity: $v(t) = \\frac{dx}{dt} = 3t^2 - 12t + 9$.\n" +
      "3. Set $v(t) = 0$: $3(t^2 - 4t + 3) = 0 \\implies (t - 1)(t - 3) = 0$.\n" +
      "4. Hence velocity is zero at $t = 1\\text{ s}$ and $t = 3\\text{ s}$.",
  },
  {
    subject: "Physics",
    chapter: "Laws of Motion",
    topic: "Friction & Inclined Plane",
    difficulty: "Medium",
    type: "MCQ",
    year: 2024,
    shift: "04 Apr Shift 1",
    question_text:
      "A block of mass $2\\text{ kg}$ rests on a rough inclined plane making an angle of $30^\\circ$ with the horizontal. If the coefficient of static friction is $\\mu_s = 0.8$, what is the magnitude of the frictional force acting on the block? ($g = 10\\text{ m/s}^2$)",
    options: ["$10\\text{ N}$", "$8\\sqrt{3}\\text{ N}$", "$16\\text{ N}$", "$10\\sqrt{3}\\text{ N}$"],
    correct_answer: "0",
    formula_hint: "$f_{\\max} = \\mu_s mg \\cos\\theta$, check if $mg\\sin\\theta \\le f_{\\max}$",
    solution_steps:
      "1. Driving force down the incline: $F_d = mg\\sin 30^\\circ = 2 \\times 10 \\times \\frac{1}{2} = 10\\text{ N}$.\n" +
      "2. Maximum static friction: $f_{\\max} = \\mu_s mg\\cos 30^\\circ = 0.8 \\times 2 \\times 10 \\times \\frac{\\sqrt{3}}{2} = 8\\sqrt{3} \\approx 13.86\\text{ N}$.\n" +
      "3. Since $F_d < f_{\\max}$, the block remains stationary, and static friction equals the driving force: $f = 10\\text{ N}$.",
  },
  {
    subject: "Physics",
    chapter: "Laws of Motion",
    topic: "Pulley & Tension",
    difficulty: "Easy",
    type: "NUMERICAL",
    year: 2023,
    shift: "30 Jan Shift 1",
    question_text:
      "Two masses $4\\text{ kg}$ and $6\\text{ kg}$ are connected by a light inextensible string passing over a smooth massless pulley. Find the tension (in $\\text{N}$) in the string. (Take $g = 10\\text{ m/s}^2$)",
    options: null,
    correct_answer: "48",
    formula_hint: "$T = \\frac{2 m_1 m_2 g}{m_1 + m_2}$",
    solution_steps:
      "1. For an Atwood machine with $m_1 = 4\\text{ kg}$ and $m_2 = 6\\text{ kg}$:\n" +
      "2. Acceleration $a = \\frac{(m_2 - m_1)g}{m_1 + m_2} = \\frac{(6 - 4) \\times 10}{6 + 4} = 2\\text{ m/s}^2$.\n" +
      "3. Tension $T = m_1(g + a) = 4(10 + 2) = 48\\text{ N}$.\n" +
      "4. Alternatively, $T = \\frac{2 \\times 4 \\times 6 \\times 10}{4 + 6} = \\frac{480}{10} = 48\\text{ N}$.",
  },
  {
    subject: "Physics",
    chapter: "Work, Energy and Power",
    topic: "Conservation of Mechanical Energy",
    difficulty: "Medium",
    type: "MCQ",
    year: 2022,
    shift: "25 Jun Shift 1",
    question_text:
      "A spring of force constant $k = 800\\text{ N/m}$ has an extension of $5\\text{ cm}$. The work done in extending it from $5\\text{ cm}$ to $15\\text{ cm}$ is:",
    options: ["$8\\text{ J}$", "$16\\text{ J}$", "$24\\text{ J}$", "$32\\text{ J}$"],
    correct_answer: "0",
    formula_hint: "$W = \\frac{1}{2}k(x_2^2 - x_1^2)$",
    solution_steps:
      "1. Given $k = 800\\text{ N/m}$, $x_1 = 0.05\\text{ m}$, $x_2 = 0.15\\text{ m}$.\n" +
      "2. Work done $W = \\frac{1}{2}k(x_2^2 - x_1^2) = \\frac{1}{2} \\times 800 \\times (0.15^2 - 0.05^2)$.\n" +
      "3. $0.15^2 - 0.05^2 = (0.15 - 0.05)(0.15 + 0.05) = 0.10 \\times 0.20 = 0.02$.\n" +
      "4. $W = 400 \\times 0.02 = 8\\text{ J}$.",
  },
  {
    subject: "Physics",
    chapter: "Work, Energy and Power",
    topic: "Collisions",
    difficulty: "Hard",
    type: "NUMERICAL",
    year: 2024,
    shift: "08 Apr Shift 2",
    question_text:
      "A ball of mass $2\\text{ kg}$ moving with speed $6\\text{ m/s}$ collides head-on elastically with a stationary ball of mass $4\\text{ kg}$. Find the kinetic energy (in $\\text{J}$) of the $4\\text{ kg}$ ball after the collision.",
    options: null,
    correct_answer: "32",
    formula_hint: "$v_2 = \\frac{2m_1}{m_1 + m_2}u_1$",
    solution_steps:
      "1. Here $m_1 = 2\\text{ kg}$, $u_1 = 6\\text{ m/s}$, $m_2 = 4\\text{ kg}$, $u_2 = 0$.\n" +
      "2. For a head-on elastic collision, velocity of $m_2$ after collision:\n" +
      "   $v_2 = \\frac{2m_1 u_1}{m_1 + m_2} = \\frac{2 \\times 2 \\times 6}{2 + 4} = \\frac{24}{6} = 4\\text{ m/s}$.\n" +
      "3. Kinetic energy of the $4\\text{ kg}$ ball: $K_2 = \\frac{1}{2} m_2 v_2^2 = \\frac{1}{2} \\times 4 \\times 4^2 = 32\\text{ J}$.",
  },
  {
    subject: "Physics",
    chapter: "Rotational Motion",
    topic: "Moment of Inertia",
    difficulty: "Easy",
    type: "MCQ",
    year: 2023,
    shift: "06 Apr Shift 1",
    question_text:
      "The moment of inertia of a uniform solid sphere of mass $M$ and radius $R$ about a tangent to the sphere is:",
    options: [
      "$\\frac{2}{5}MR^2$",
      "$\\frac{7}{5}MR^2$",
      "$\\frac{5}{3}MR^2$",
      "$\\frac{3}{2}MR^2$",
    ],
    correct_answer: "1",
    formula_hint: "$I_{\\text{tangent}} = I_{\\text{cm}} + MR^2$",
    solution_steps:
      "1. Moment of inertia of a solid sphere about its diameter (through CM) is $I_{\\text{cm}} = \\frac{2}{5}MR^2$.\n" +
      "2. By the parallel axis theorem, about a tangent at distance $d = R$:\n" +
      "   $I = I_{\\text{cm}} + MR^2 = \\frac{2}{5}MR^2 + MR^2 = \\frac{7}{5}MR^2$.",
  },
  {
    subject: "Physics",
    chapter: "Rotational Motion",
    topic: "Rolling Motion",
    difficulty: "Hard",
    type: "MCQ",
    year: 2024,
    shift: "29 Jan Shift 1",
    question_text:
      "A solid cylinder rolls without slipping down an inclined plane of angle $30^\\circ$. What is the linear acceleration of its centre of mass? (Take $g = 10\\text{ m/s}^2$)",
    options: [
      "$\\frac{10}{3}\\text{ m/s}^2$",
      "$5\\text{ m/s}^2$",
      "$\\frac{20}{3}\\text{ m/s}^2$",
      "$\\frac{5}{2}\\text{ m/s}^2$",
    ],
    correct_answer: "0",
    formula_hint: "$a = \\frac{g\\sin\\theta}{1 + I/(MR^2)}$",
    solution_steps:
      "1. For a solid cylinder, $\\frac{I}{MR^2} = \\frac{1}{2}$.\n" +
      "2. Rolling acceleration down an incline: $a = \\frac{g\\sin\\theta}{1 + I/(MR^2)}$.\n" +
      "3. Substitute $g = 10$, $\\sin 30^\\circ = \\frac{1}{2}$:\n" +
      "   $a = \\frac{10 \\times (1/2)}{1 + 1/2} = \\frac{5}{3/2} = \\frac{10}{3}\\text{ m/s}^2$.",
  },
  {
    subject: "Physics",
    chapter: "Gravitation",
    topic: "Acceleration Due to Gravity",
    difficulty: "Easy",
    type: "MCQ",
    year: 2025,
    shift: "22 Jan Shift 1",
    question_text:
      "At what height $h$ above the Earth's surface (radius $R$) does the acceleration due to gravity reduce to $\\frac{g}{9}$, where $g$ is its value on the surface?",
    options: ["$R$", "$2R$", "$3R$", "$8R$"],
    correct_answer: "1",
    formula_hint: "$g_h = g \\left(\\frac{R}{R + h}\\right)^2$",
    solution_steps:
      "1. Using $g_h = g\\left(\\frac{R}{R+h}\\right)^2$.\n" +
      "2. Given $g_h = \\frac{g}{9} \\implies \\left(\\frac{R}{R+h}\\right)^2 = \\frac{1}{9}$.\n" +
      "3. Taking square root: $\\frac{R}{R+h} = \\frac{1}{3} \\implies R + h = 3R \\implies h = 2R$.",
  },
  {
    subject: "Physics",
    chapter: "Gravitation",
    topic: "Orbital Velocity & Escape Velocity",
    difficulty: "Medium",
    type: "NUMERICAL",
    year: 2023,
    shift: "11 Apr Shift 2",
    question_text:
      "If the escape velocity from Earth's surface is $11.2\\text{ km/s}$, what would be the escape velocity (in $\\text{km/s}$, rounded to nearest integer) from a planet having the same mass as Earth but $\\frac{1}{4}$th its radius?",
    options: null,
    correct_answer: "22",
    formula_hint: "$v_e = \\sqrt{\\frac{2GM}{R}}$",
    solution_steps:
      "1. Escape velocity $v_e = \\sqrt{\\frac{2GM}{R}}$.\n" +
      "2. For the new planet: $M' = M$ and $R' = \\frac{R}{4}$.\n" +
      "3. $v_e' = \\sqrt{\\frac{2GM}{R/4}} = 2\\sqrt{\\frac{2GM}{R}} = 2 v_e = 2 \\times 11.2 = 22.4\\text{ km/s}$.\n" +
      "4. Rounded to the nearest integer, the answer is $22$.",
  },
  {
    subject: "Physics",
    chapter: "Properties of Matter & Fluids",
    topic: "Bernoulli's Principle & Torricelli",
    difficulty: "Medium",
    type: "MCQ",
    year: 2021,
    shift: "25 Feb Shift 1",
    question_text:
      "A large tank open to the atmosphere is filled with water up to height $H = 5\\text{ m}$. A small hole is made at a depth of $3.2\\text{ m}$ below the free surface. What is the speed of efflux of water from the hole? ($g = 10\\text{ m/s}^2$)",
    options: ["$6\\text{ m/s}$", "$8\\text{ m/s}$", "$10\\text{ m/s}$", "$4\\text{ m/s}$"],
    correct_answer: "1",
    formula_hint: "$v = \\sqrt{2gh}$",
    solution_steps:
      "1. By Torricelli's theorem, speed of efflux depends on the depth $h$ below the free surface: $v = \\sqrt{2gh}$.\n" +
      "2. Here $h = 3.2\\text{ m}$ and $g = 10\\text{ m/s}^2$.\n" +
      "3. $v = \\sqrt{2 \\times 10 \\times 3.2} = \\sqrt{64} = 8\\text{ m/s}$.",
  },
  {
    subject: "Physics",
    chapter: "Thermodynamics",
    topic: "First Law & Ideal Gas Processes",
    difficulty: "Medium",
    type: "MCQ",
    year: 2024,
    shift: "31 Jan Shift 1",
    question_text:
      "A monoatomic ideal gas undergoes an isobaric expansion at constant pressure $P$. The ratio of work done by the gas to the heat supplied to the gas is:",
    options: ["$\\frac{2}{5}$", "$\\frac{3}{5}$", "$\\frac{2}{7}$", "$\\frac{1}{3}$"],
    correct_answer: "0",
    formula_hint: "$W = nR\\Delta T$, $Q_p = nC_p\\Delta T$",
    solution_steps:
      "1. For an isobaric process, work done $W = P\\Delta V = nR\\Delta T$.\n" +
      "2. Heat supplied $Q = nC_p\\Delta T$. For a monoatomic gas, $C_p = \\frac{5}{2}R$.\n" +
      "3. Ratio $\\frac{W}{Q} = \\frac{nR\\Delta T}{n(\\frac{5}{2}R)\\Delta T} = \\frac{2}{5}$.",
  },
  {
    subject: "Physics",
    chapter: "Thermodynamics",
    topic: "Carnot Engine",
    difficulty: "Easy",
    type: "NUMERICAL",
    year: 2023,
    shift: "13 Apr Shift 1",
    question_text:
      "A Carnot engine operates between a source at $327^\\circ\\text{C}$ and a sink at $27^\\circ\\text{C}$. Find its efficiency in percentage (%).",
    options: null,
    correct_answer: "50",
    formula_hint: "$\\eta = \\left(1 - \\frac{T_2}{T_1}\\right) \\times 100\\%$",
    solution_steps:
      "1. Convert temperatures to Kelvin:\n" +
      "   $T_1 = 327 + 273 = 600\\text{ K}$, $T_2 = 27 + 273 = 300\\text{ K}$.\n" +
      "2. Efficiency $\\eta = 1 - \\frac{T_2}{T_1} = 1 - \\frac{300}{600} = 0.5$.\n" +
      "3. In percentage: $0.5 \\times 100\\% = 50\\%$.",
  },
  {
    subject: "Physics",
    chapter: "SHM and Waves",
    topic: "Simple Pendulum & Spring SHM",
    difficulty: "Easy",
    type: "MCQ",
    year: 2022,
    shift: "28 Jun Shift 2",
    question_text:
      "A particle executes SHM with amplitude $A = 4\\text{ cm}$ and angular frequency $\\omega = 5\\text{ rad/s}$. What is its speed when it is at a distance of $2\\text{ cm}$ from the mean position? (Give answer in $\\text{cm/s}$)",
    options: [
      "$10\\sqrt{3}\\text{ cm/s}$",
      "$10\\text{ cm/s}$",
      "$20\\text{ cm/s}$",
      "$5\\sqrt{3}\\text{ cm/s}$",
    ],
    correct_answer: "0",
    formula_hint: "$v = \\omega\\sqrt{A^2 - x^2}$",
    solution_steps:
      "1. Speed in SHM at displacement $x$ is $v = \\omega\\sqrt{A^2 - x^2}$.\n" +
      "2. Substitute $\\omega = 5\\text{ rad/s}$, $A = 4\\text{ cm}$, $x = 2\\text{ cm}$:\n" +
      "   $v = 5\\sqrt{4^2 - 2^2} = 5\\sqrt{16 - 4} = 5\\sqrt{12} = 10\\sqrt{3}\\text{ cm/s}$.",
  },
  {
    subject: "Physics",
    chapter: "SHM and Waves",
    topic: "Organ Pipes & Standing Waves",
    difficulty: "Medium",
    type: "NUMERICAL",
    year: 2024,
    shift: "01 Feb Shift 1",
    question_text:
      "An open organ pipe has a fundamental frequency of $300\\text{ Hz}$. If one end of the pipe is closed, what will be its new fundamental frequency (in $\\text{Hz}$)?",
    options: null,
    correct_answer: "150",
    formula_hint: "$f_{\\text{open}} = \\frac{v}{2L}$, $f_{\\text{closed}} = \\frac{v}{4L}$",
    solution_steps:
      "1. Fundamental frequency of an open organ pipe of length $L$: $f_{\\text{open}} = \\frac{v}{2L} = 300\\text{ Hz}$.\n" +
      "2. When one end is closed, the fundamental frequency becomes $f_{\\text{closed}} = \\frac{v}{4L} = \\frac{1}{2} f_{\\text{open}}$.\n" +
      "3. Therefore, $f_{\\text{closed}} = \\frac{300}{2} = 150\\text{ Hz}$.",
  },
  {
    subject: "Physics",
    chapter: "Electrostatics",
    topic: "Electric Field & Gauss Law",
    difficulty: "Medium",
    type: "MCQ",
    year: 2025,
    shift: "24 Jan Shift 1",
    question_text:
      "A point charge $q = 8.85\\,\\mu\\text{C}$ is placed at the centre of a cube of side $10\\text{ cm}$. What is the total electric flux passing through one face of the cube? ($\\varepsilon_0 = 8.85 \\times 10^{-12}\\text{ C}^2\\text{N}^{-1}\\text{m}^{-2}$)",
    options: [
      "$\\frac{1}{6} \\times 10^6\\text{ N m}^2/\\text{C}$",
      "$10^6\\text{ N m}^2/\\text{C}$",
      "$\\frac{1}{3} \\times 10^6\\text{ N m}^2/\\text{C}$",
      "$6 \\times 10^5\\text{ N m}^2/\\text{C}$",
    ],
    correct_answer: "0",
    formula_hint: "$\\Phi_{\\text{total}} = \\frac{q}{\\varepsilon_0}$, symmetric across 6 faces",
    solution_steps:
      "1. Total flux through the closed cube by Gauss's Law: $\\Phi_{\\text{total}} = \\frac{q}{\\varepsilon_0}$.\n" +
      "2. $\\Phi_{\\text{total}} = \\frac{8.85 \\times 10^{-6}}{8.85 \\times 10^{-12}} = 10^6\\text{ N m}^2/\\text{C}$.\n" +
      "3. By symmetry, flux through each of the 6 identical faces is $\\Phi_{\\text{face}} = \\frac{1}{6} \\times 10^6\\text{ N m}^2/\\text{C}$.",
  },
  {
    subject: "Physics",
    chapter: "Electrostatics",
    topic: "Capacitors",
    difficulty: "Hard",
    type: "NUMERICAL",
    year: 2024,
    shift: "06 Apr Shift 2",
    question_text:
      "A $4\\,\\mu\\text{F}$ capacitor is charged to $100\\text{ V}$ and then disconnected from the battery. It is then connected in parallel with an uncharged $6\\,\\mu\\text{F}$ capacitor. Find the common potential (in Volts) across the combination.",
    options: null,
    correct_answer: "40",
    formula_hint: "$V_{\\text{common}} = \\frac{C_1 V_1 + C_2 V_2}{C_1 + C_2}$",
    solution_steps:
      "1. Initial charge on $C_1 = 4\\,\\mu\\text{F}$: $Q = C_1 V_1 = 4 \\times 100 = 400\\,\\mu\\text{C}$.\n" +
      "2. When connected in parallel with uncharged $C_2 = 6\\,\\mu\\text{F}$, total charge remains $400\\,\\mu\\text{C}$.\n" +
      "3. Total capacitance $C_{\\text{eq}} = C_1 + C_2 = 4 + 6 = 10\\,\\mu\\text{F}$.\n" +
      "4. Common potential $V = \\frac{Q}{C_{\\text{eq}}} = \\frac{400}{10} = 40\\text{ V}$.",
  },
  {
    subject: "Physics",
    chapter: "Current Electricity",
    topic: "Kirchhoff's Laws & Equivalent Resistance",
    difficulty: "Easy",
    type: "MCQ",
    year: 2023,
    shift: "29 Jan Shift 1",
    question_text:
      "A wire of resistance $12\\,\\Omega$ is stretched uniformly so that its length becomes double its original length (keeping volume constant). What is its new resistance?",
    options: ["$24\\,\\Omega$", "$48\\,\\Omega$", "$36\\,\\Omega$", "$6\\,\\Omega$"],
    correct_answer: "1",
    formula_hint: "$R \\propto l^2$ when volume is conserved",
    solution_steps:
      "1. Volume $V = A l$ is constant, so if length $l' = 2l$, cross-sectional area becomes $A' = A/2$.\n" +
      "2. New resistance $R' = \\rho\\frac{l'}{A'} = \\rho\\frac{2l}{A/2} = 4\\rho\\frac{l}{A} = 4R$.\n" +
      "3. $R' = 4 \\times 12 = 48\\,\\Omega$.",
  },
  {
    subject: "Physics",
    chapter: "Current Electricity",
    topic: "RC Circuits & Wheatstone Bridge",
    difficulty: "Medium",
    type: "NUMERICAL",
    year: 2024,
    shift: "09 Apr Shift 1",
    question_text:
      "In a balanced Wheatstone bridge, the four arms have resistances $P = 10\\,\\Omega$, $Q = 20\\,\\Omega$, $R = 15\\,\\Omega$, and $S$. Find the value of $S$ (in $\\Omega$).",
    options: null,
    correct_answer: "30",
    formula_hint: "$\\frac{P}{Q} = \\frac{R}{S}$",
    solution_steps:
      "1. Balance condition for a Wheatstone bridge: $\\frac{P}{Q} = \\frac{R}{S}$.\n" +
      "2. Substitute $P = 10\\,\\Omega$, $Q = 20\\,\\Omega$, $R = 15\\,\\Omega$:\n" +
      "   $\\frac{10}{20} = \\frac{15}{S} \\implies \\frac{1}{2} = \\frac{15}{S} \\implies S = 30\\,\\Omega$.",
  },
  {
    subject: "Physics",
    chapter: "Magnetic Effects of Current",
    topic: "Biot-Savart Law & Force on Charge",
    difficulty: "Medium",
    type: "MCQ",
    year: 2023,
    shift: "08 Apr Shift 1",
    question_text:
      "A circular loop of radius $R$ carries a current $I$. The ratio of the magnetic field at the centre of the loop to the magnetic field at an axial point at distance $\\sqrt{3}R$ from the centre is:",
    options: ["$8 : 1$", "$4 : 1$", "$2\\sqrt{2} : 1$", "$1 : 8$"],
    correct_answer: "0",
    formula_hint: "$B_{\\text{axis}} = \\frac{\\mu_0 I R^2}{2(R^2 + x^2)^{3/2}}$",
    solution_steps:
      "1. Magnetic field at the centre ($x = 0$): $B_0 = \\frac{\\mu_0 I}{2R}$.\n" +
      "2. At axial distance $x = \\sqrt{3}R$: $R^2 + x^2 = R^2 + 3R^2 = 4R^2$.\n" +
      "3. $B_{\\text{axis}} = \\frac{\\mu_0 I R^2}{2(4R^2)^{3/2}} = \\frac{\\mu_0 I R^2}{2 \\times 8 R^3} = \\frac{\\mu_0 I}{16R} = \\frac{B_0}{8}$.\n" +
      "4. Thus the ratio $B_0 : B_{\\text{axis}} = 8 : 1$.",
  },
  {
    subject: "Physics",
    chapter: "Magnetic Effects of Current",
    topic: "Cyclotron Motion",
    difficulty: "Hard",
    type: "MCQ",
    year: 2022,
    shift: "27 Jul Shift 1",
    question_text:
      "A proton and an $\\alpha$-particle enter a uniform magnetic field perpendicularly with the same kinetic energy. What is the ratio of the radii of their circular paths ($r_p : r_\\alpha$)?",
    options: ["$1 : 1$", "$1 : 2$", "$2 : 1$", "$1 : 4$"],
    correct_answer: "0",
    formula_hint: "$r = \\frac{\\sqrt{2mK}}{qB}$",
    solution_steps:
      "1. Radius of circular path in a magnetic field: $r = \\frac{mv}{qB} = \\frac{\\sqrt{2mK}}{qB}$.\n" +
      "2. Since $K$ and $B$ are the same, $r \\propto \\frac{\\sqrt{m}}{q}$.\n" +
      "3. For a proton: $m_p = m$, $q_p = e$. For an $\\alpha$-particle: $m_\\alpha = 4m$, $q_\\alpha = 2e$.\n" +
      "4. $\\frac{r_p}{r_\\alpha} = \\frac{\\sqrt{m}/e}{\\sqrt{4m}/(2e)} = \\frac{1}{2/2} = 1 : 1$.",
  },
  {
    subject: "Physics",
    chapter: "Electromagnetic Induction & AC",
    topic: "LCR Series Resonance",
    difficulty: "Medium",
    type: "NUMERICAL",
    year: 2025,
    shift: "28 Jan Shift 1",
    question_text:
      "In a series LCR circuit, $L = 10\\text{ mH}$, $C = 1\\,\\mu\\text{F}$, and $R = 20\\,\\Omega$. Find the resonant angular frequency (in $\\text{rad/s}$).",
    options: null,
    correct_answer: "10000",
    formula_hint: "$\\omega_r = \\frac{1}{\\sqrt{LC}}$",
    solution_steps:
      "1. Given $L = 10 \\times 10^{-3}\\text{ H} = 10^{-2}\\text{ H}$ and $C = 10^{-6}\\text{ F}$.\n" +
      "2. Resonant angular frequency: $\\omega_r = \\frac{1}{\\sqrt{LC}} = \\frac{1}{\\sqrt{10^{-2} \\times 10^{-6}}} = \\frac{1}{\\sqrt{10^{-8}}}$.\n" +
      "3. $\\omega_r = \\frac{1}{10^{-4}} = 10^4 = 10000\\text{ rad/s}$.",
  },
  {
    subject: "Physics",
    chapter: "Electromagnetic Induction & AC",
    topic: "Faraday's Law",
    difficulty: "Easy",
    type: "MCQ",
    year: 2023,
    shift: "10 Apr Shift 1",
    question_text:
      "The magnetic flux linked with a coil changes according to $\\phi(t) = 3t^2 + 4t + 9$ (in $\\text{mWb}$). What is the magnitude of induced EMF in the coil at $t = 2\\text{ s}$?",
    options: ["$16\\text{ mV}$", "$12\\text{ mV}$", "$20\\text{ mV}$", "$29\\text{ mV}$"],
    correct_answer: "0",
    formula_hint: "$|e| = \\left|\\frac{d\\phi}{dt}\\right|$",
    solution_steps:
      "1. Induced EMF magnitude $|e| = \\left|\\frac{d\\phi}{dt}\\right| = \\frac{d}{dt}(3t^2 + 4t + 9) = 6t + 4$.\n" +
      "2. At $t = 2\\text{ s}$: $|e| = 6(2) + 4 = 16\\text{ mV}$.",
  },
  {
    subject: "Physics",
    chapter: "Ray and Wave Optics",
    topic: "Lens Maker's Formula & Combination",
    difficulty: "Medium",
    type: "MCQ",
    year: 2024,
    shift: "27 Jan Shift 2",
    question_text:
      "Two thin convex lenses of focal lengths $20\\text{ cm}$ and $30\\text{ cm}$ are placed in contact coaxially. What is the power of the combined lens system?",
    options: ["$+8.33\\text{ D}$", "$+2.00\\text{ D}$", "$+5.00\\text{ D}$", "$+12.00\\text{ D}$"],
    correct_answer: "0",
    formula_hint: "$P = P_1 + P_2 = \\frac{1}{f_1(\\text{m})} + \\frac{1}{f_2(\\text{m})}$",
    solution_steps:
      "1. $f_1 = 0.20\\text{ m} \\implies P_1 = \\frac{1}{0.20} = +5\\text{ D}$.\n" +
      "2. $f_2 = 0.30\\text{ m} \\implies P_2 = \\frac{1}{0.30} = +3.33\\text{ D}$.\n" +
      "3. Combined power $P = P_1 + P_2 = 5 + 3.33 = +8.33\\text{ D}$.",
  },
  {
    subject: "Physics",
    chapter: "Ray and Wave Optics",
    topic: "Young's Double Slit Experiment (YDSE)",
    difficulty: "Hard",
    type: "NUMERICAL",
    year: 2025,
    shift: "23 Jan Shift 2",
    question_text:
      "In a Young's double-slit experiment, two coherent sources have intensity ratio $9 : 1$. What is the ratio of maximum intensity to minimum intensity in the interference pattern?",
    options: null,
    correct_answer: "4",
    formula_hint: "$\\frac{I_{\\max}}{I_{\\min}} = \\left(\\frac{\\sqrt{I_1} + \\sqrt{I_2}}{\\sqrt{I_1} - \\sqrt{I_2}}\\right)^2$",
    solution_steps:
      "1. Given $\\frac{I_1}{I_2} = \\frac{9}{1} \\implies \\frac{\\sqrt{I_1}}{\\sqrt{I_2}} = \\frac{3}{1}$.\n" +
      "2. $\\frac{I_{\\max}}{I_{\\min}} = \\left(\\frac{3 + 1}{3 - 1}\\right)^2 = \\left(\\frac{4}{2}\\right)^2 = 2^2 = 4$.",
  },
  {
    subject: "Physics",
    chapter: "Modern Physics",
    topic: "Photoelectric Effect",
    difficulty: "Easy",
    type: "MCQ",
    year: 2024,
    shift: "05 Apr Shift 1",
    question_text:
      "Photons of energy $5.5\\text{ eV}$ are incident on a metal surface whose work function is $2.5\\text{ eV}$. What is the stopping potential required to stop the fastest photoelectrons?",
    options: ["$3.0\\text{ V}$", "$2.5\\text{ V}$", "$8.0\\text{ V}$", "$5.5\\text{ V}$"],
    correct_answer: "0",
    formula_hint: "$eV_0 = h\\nu - \\phi_0$",
    solution_steps:
      "1. By Einstein's photoelectric equation: $K_{\\max} = eV_0 = E - \\phi_0$.\n" +
      "2. $eV_0 = 5.5\\text{ eV} - 2.5\\text{ eV} = 3.0\\text{ eV}$.\n" +
      "3. Hence the stopping potential is $V_0 = 3.0\\text{ V}$.",
  },
  {
    subject: "Physics",
    chapter: "Modern Physics",
    topic: "Bohr's Atomic Model",
    difficulty: "Medium",
    type: "MCQ",
    year: 2023,
    shift: "01 Feb Shift 2",
    question_text:
      "An electron in a hydrogen atom jumps from the $n = 3$ orbit to the $n = 2$ orbit. The energy of the emitted photon is approximately:",
    options: ["$1.89\\text{ eV}$", "$10.2\\text{ eV}$", "$12.09\\text{ eV}$", "$3.4\\text{ eV}$"],
    correct_answer: "0",
    formula_hint: "$\\Delta E = 13.6\\left(\\frac{1}{n_1^2} - \\frac{1}{n_2^2}\\right)\\text{ eV}$",
    solution_steps:
      "1. Energy of $n$-th orbit in Hydrogen: $E_n = -\\frac{13.6}{n^2}\\text{ eV}$.\n" +
      "2. $E_3 = -\\frac{13.6}{9} = -1.51\\text{ eV}$, $E_2 = -\\frac{13.6}{4} = -3.40\\text{ eV}$.\n" +
      "3. Photon energy $\\Delta E = E_3 - E_2 = -1.51 - (-3.40) = 1.89\\text{ eV}$.",
  },
  {
    subject: "Physics",
    chapter: "Modern Physics",
    topic: "Radioactivity & Half-life",
    difficulty: "Hard",
    type: "NUMERICAL",
    year: 2022,
    shift: "29 Jul Shift 1",
    question_text:
      "The half-life of a radioactive substance is $20\\text{ minutes}$. In how many minutes will $75\\%$ of the initial sample decay?",
    options: null,
    correct_answer: "40",
    formula_hint: "$N = N_0 \\left(\\frac{1}{2}\\right)^{t/T_{1/2}}$",
    solution_steps:
      "1. If $75\\%$ has decayed, the remaining fraction is $25\\% = \\frac{1}{4}$.\n" +
      "2. $\\frac{N}{N_0} = \\frac{1}{4} = \\left(\\frac{1}{2}\\right)^2 = \\left(\\frac{1}{2}\\right)^{t/T_{1/2}}$.\n" +
      "3. Therefore, $\\frac{t}{T_{1/2}} = 2 \\implies t = 2 \\times 20 = 40\\text{ minutes}$.",
  },
  {
    subject: "Physics",
    chapter: "Semiconductors",
    topic: "Logic Gates & Diodes",
    difficulty: "Easy",
    type: "MCQ",
    year: 2024,
    shift: "30 Jan Shift 2",
    question_text:
      "Which logic gate produces a LOW ($0$) output only when BOTH of its inputs are HIGH ($1$)?",
    options: ["AND", "NAND", "NOR", "XOR"],
    correct_answer: "1",
    formula_hint: "$Y = \\overline{A \\cdot B}$",
    solution_steps:
      "1. The truth table of a NAND gate is $Y = \\overline{A \\cdot B}$.\n" +
      "2. Only when $A = 1$ and $B = 1$, $A \\cdot B = 1$, so $Y = \\overline{1} = 0$.\n" +
      "3. For all other input combinations, $Y = 1$. Thus it is a NAND gate.",
  },
  {
    subject: "Physics",
    chapter: "Units and Dimensions",
    topic: "Dimensional Analysis & Error",
    difficulty: "Medium",
    type: "NUMERICAL",
    year: 2025,
    shift: "29 Jan Shift 1",
    question_text:
      "A physical quantity $P$ is related to observables $a, b, c, d$ as $P = \\frac{a^3 b^2}{\\sqrt{c}\\,d}$. If the percentage errors in $a, b, c, d$ are $1\\%, 3\\%, 4\\%,$ and $2\\%$ respectively, find the maximum percentage error in $P$.",
    options: null,
    correct_answer: "13",
    formula_hint: "$\\frac{\\Delta P}{P} = 3\\frac{\\Delta a}{a} + 2\\frac{\\Delta b}{b} + \\frac{1}{2}\\frac{\\Delta c}{c} + \\frac{\\Delta d}{d}$",
    solution_steps:
      "1. Maximum fractional error adds all terms with positive signs:\n" +
      "   $\\%\\text{ error in } P = 3(\\% a) + 2(\\% b) + \\frac{1}{2}(\\% c) + 1(\\% d)$.\n" +
      "2. Substitute values: $3(1\\%) + 2(3\\%) + \\frac{1}{2}(4\\%) + 1(2\\%)$.\n" +
      "3. Total = $3 + 6 + 2 + 2 = 13\\%$.",
  },
  {
    subject: "Physics",
    chapter: "Electrostatics",
    topic: "Electric Dipole",
    difficulty: "Hard",
    type: "MCQ",
    year: 2021,
    shift: "18 Mar Shift 1",
    question_text:
      "An electric dipole of moment $p = 4 \\times 10^{-9}\\text{ C m}$ is aligned at $30^\\circ$ with a uniform electric field of magnitude $5 \\times 10^4\\text{ N/C}$. Calculate the magnitude of torque acting on the dipole.",
    options: [
      "$10^{-4}\\text{ N m}$",
      "$2 \\times 10^{-4}\\text{ N m}$",
      "$1.73 \\times 10^{-4}\\text{ N m}$",
      "$0.5 \\times 10^{-4}\\text{ N m}$",
    ],
    correct_answer: "0",
    formula_hint: "$\\tau = p E \\sin\\theta$",
    solution_steps:
      "1. Torque on an electric dipole: $\\tau = pE\\sin\\theta$.\n" +
      "2. Substitute $p = 4 \\times 10^{-9}$, $E = 5 \\times 10^4$, $\\sin 30^\\circ = 0.5$:\n" +
      "   $\\tau = 4 \\times 10^{-9} \\times 5 \\times 10^4 \\times 0.5 = 10 \\times 10^{-5} = 10^{-4}\\text{ N m}$.",
  },
  {
    subject: "Physics",
    chapter: "Current Electricity",
    topic: "Power & Heating Effect",
    difficulty: "Medium",
    type: "MCQ",
    year: 2022,
    shift: "26 Jun Shift 2",
    question_text:
      "Two bulbs rated $(40\\text{ W}, 220\\text{ V})$ and $(60\\text{ W}, 220\\text{ V})$ are connected in series across a $220\\text{ V}$ supply. Which bulb glows brighter and what is the total power consumed?",
    options: [
      "$40\\text{ W}$ bulb glows brighter; total power $= 24\\text{ W}$",
      "$60\\text{ W}$ bulb glows brighter; total power $= 24\\text{ W}$",
      "$40\\text{ W}$ bulb glows brighter; total power $= 100\\text{ W}$",
      "$60\\text{ W}$ bulb glows brighter; total power $= 50\\text{ W}$",
    ],
    correct_answer: "0",
    formula_hint: "$P_{\\text{series}} = \\frac{P_1 P_2}{P_1 + P_2}$, $P = I^2 R$",
    solution_steps:
      "1. Since $R = \\frac{V^2}{P_{\\text{rated}}}$, the $40\\text{ W}$ bulb has higher resistance ($R_{40} > R_{60}$).\n" +
      "2. In series, current $I$ is same through both, so power dissipated $P = I^2 R$ is greater for higher resistance ($40\\text{ W}$ bulb glows brighter).\n" +
      "3. Total power in series when rated for the supply voltage: $P_{\\text{total}} = \\frac{40 \\times 60}{40 + 60} = \\frac{2400}{100} = 24\\text{ W}$.",
  },
  {
    subject: "Physics",
    chapter: "Ray and Wave Optics",
    topic: "Prism & Total Internal Reflection",
    difficulty: "Hard",
    type: "MCQ",
    year: 2023,
    shift: "25 Jan Shift 1",
    question_text:
      "A ray of light passes through an equilateral glass prism ($A = 60^\\circ$) such that the angle of incidence equals the angle of emergence, and each equals $\\frac{3}{4}$ of the prism angle. What is the angle of deviation?",
    options: ["$30^\\circ$", "$45^\\circ$", "$60^\\circ$", "$15^\\circ$"],
    correct_answer: "0",
    formula_hint: "$\\delta = i + e - A$",
    solution_steps:
      "1. Prism angle $A = 60^\\circ$.\n" +
      "2. Given $i = e = \\frac{3}{4}A = \\frac{3}{4} \\times 60^\\circ = 45^\\circ$.\n" +
      "3. Angle of deviation $\\delta = i + e - A = 45^\\circ + 45^\\circ - 60^\\circ = 30^\\circ$.",
  },
  {
    subject: "Physics",
    chapter: "Properties of Matter & Fluids",
    topic: "Elasticity & Young's Modulus",
    difficulty: "Easy",
    type: "NUMERICAL",
    year: 2021,
    shift: "20 Jul Shift 1",
    question_text:
      "A steel wire of cross-sectional area $2\\text{ mm}^2$ is stretched by a force of $400\\text{ N}$. Find the longitudinal stress (in $\\text{MPa}$) developed in the wire.",
    options: null,
    correct_answer: "200",
    formula_hint: "$\\text{Stress} = \\frac{F}{A}$",
    solution_steps:
      "1. Force $F = 400\\text{ N}$, Area $A = 2\\text{ mm}^2 = 2 \\times 10^{-6}\\text{ m}^2$.\n" +
      "2. Stress $= \\frac{F}{A} = \\frac{400}{2 \\times 10^{-6}} = 200 \\times 10^6\\text{ N/m}^2 = 200\\text{ MPa}$.",
  },
  {
    subject: "Physics",
    chapter: "Electromagnetic Waves",
    topic: "EM Wave Properties",
    difficulty: "Easy",
    type: "MCQ",
    year: 2024,
    shift: "04 Apr Shift 2",
    question_text:
      "In a plane electromagnetic wave travelling in vacuum, the electric field has amplitude $E_0 = 60\\text{ V/m}$. What is the amplitude of the magnetic field $B_0$? ($c = 3 \\times 10^8\\text{ m/s}$)",
    options: [
      "$2 \\times 10^{-7}\\text{ T}$",
      "$1.8 \\times 10^{10}\\text{ T}$",
      "$2 \\times 10^{-8}\\text{ T}$",
      "$5 \\times 10^{-7}\\text{ T}$",
    ],
    correct_answer: "0",
    formula_hint: "$c = \\frac{E_0}{B_0}$",
    solution_steps:
      "1. In vacuum, $E_0 = c B_0 \\implies B_0 = \\frac{E_0}{c}$.\n" +
      "2. $B_0 = \\frac{60}{3 \\times 10^8} = 20 \\times 10^{-8} = 2 \\times 10^{-7}\\text{ T}$.",
  },
  {
    subject: "Physics",
    chapter: "Kinematics",
    topic: "Circular Motion",
    difficulty: "Medium",
    type: "NUMERICAL",
    year: 2023,
    shift: "12 Apr Shift 1",
    question_text:
      "A car moves in a horizontal circular path of radius $50\\text{ m}$ at a constant speed of $10\\text{ m/s}$. Find its centripetal acceleration (in $\\text{m/s}^2$).",
    options: null,
    correct_answer: "2",
    formula_hint: "$a_c = \\frac{v^2}{r}$",
    solution_steps:
      "1. Centripetal acceleration $a_c = \\frac{v^2}{r}$.\n" +
      "2. Substitute $v = 10\\text{ m/s}$ and $r = 50\\text{ m}$: $a_c = \\frac{10^2}{50} = \\frac{100}{50} = 2\\text{ m/s}^2$.",
  },
  {
    subject: "Physics",
    chapter: "Thermodynamics",
    topic: "Kinetic Theory of Gases",
    difficulty: "Medium",
    type: "MCQ",
    year: 2024,
    shift: "09 Apr Shift 2",
    question_text:
      "At what temperature will the RMS speed of oxygen molecules be double their RMS speed at $27^\\circ\\text{C}$?",
    options: ["$927^\\circ\\text{C}$", "$108^\\circ\\text{C}$", "$1200^\\circ\\text{C}$", "$627^\\circ\\text{C}$"],
    correct_answer: "0",
    formula_hint: "$v_{\\text{rms}} = \\sqrt{\\frac{3RT}{M}} \\propto \\sqrt{T}$ (in Kelvin)",
    solution_steps:
      "1. $T_1 = 27 + 273 = 300\\text{ K}$.\n" +
      "2. Since $v_{\\text{rms}} \\propto \\sqrt{T}$, doubling $v_{\\text{rms}}$ requires $T_2 = 4 T_1 = 4 \\times 300 = 1200\\text{ K}$.\n" +
      "3. In Celsius: $1200 - 273 = 927^\\circ\\text{C}$.",
  },
  {
    subject: "Physics",
    chapter: "Electrostatics",
    topic: "Electric Potential",
    difficulty: "Easy",
    type: "NUMERICAL",
    year: 2022,
    shift: "24 Jun Shift 2",
    question_text:
      "How much work (in $\\text{mJ}$) is done in moving a charge of $2\\,\\mu\\text{C}$ from a point at potential $10\\text{ V}$ to a point at potential $35\\text{ V}$?",
    options: null,
    correct_answer: "0.05",
    formula_hint: "$W = q(V_B - V_A)$",
    solution_steps:
      "1. $W = q \\Delta V = (2 \\times 10^{-6}\\text{ C}) \\times (35 - 10)\\text{ V} = 50 \\times 10^{-6}\\text{ J}$.\n" +
      "2. In millijoules ($1\\text{ mJ} = 10^{-3}\\text{ J}$): $50 \\times 10^{-3}\\text{ mJ} = 0.05\\text{ mJ}$.",
  },
  {
    subject: "Physics",
    chapter: "Modern Physics",
    topic: "Nuclear Binding Energy",
    difficulty: "Hard",
    type: "MCQ",
    year: 2023,
    shift: "31 Jan Shift 2",
    question_text:
      "If the nuclear radius of $^{27}\\text{Al}$ is $3.6\\text{ fm}$, what is the approximate nuclear radius of $^{64}\\text{Cu}$?",
    options: ["$4.8\\text{ fm}$", "$6.0\\text{ fm}$", "$2.4\\text{ fm}$", "$5.4\\text{ fm}$"],
    correct_answer: "0",
    formula_hint: "$R = R_0 A^{1/3}$",
    solution_steps:
      "1. Nuclear radius $R \\propto A^{1/3}$.\n" +
      "2. $\\frac{R_2}{R_1} = \\left(\\frac{64}{27}\\right)^{1/3} = \\frac{4}{3}$.\n" +
      "3. $R_2 = \\frac{4}{3} \\times 3.6 = 4.8\\text{ fm}$.",
  },
  {
    subject: "Physics",
    chapter: "Units and Dimensions",
    topic: "Dimensional Formula",
    difficulty: "Easy",
    type: "MCQ",
    year: 2021,
    shift: "24 Feb Shift 1",
    question_text:
      "What is the dimensional formula of the universal gravitational constant $G$?",
    options: [
      "$[M^{-1} L^3 T^{-2}]$",
      "$[M L^3 T^{-2}]$",
      "$[M^{-1} L^2 T^{-2}]$",
      "$[M L^2 T^{-1}]$",
    ],
    correct_answer: "0",
    formula_hint: "$G = \\frac{F r^2}{m_1 m_2}$",
    solution_steps:
      "1. From $F = \\frac{G m_1 m_2}{r^2} \\implies G = \\frac{F r^2}{m_1 m_2}$.\n" +
      "2. Dimensions: $\\frac{[M L T^{-2}][L^2]}{[M^2]} = [M^{-1} L^3 T^{-2}]$.",
  },
];
