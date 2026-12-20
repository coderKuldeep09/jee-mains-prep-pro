import type { QuestionSeed } from "./questions-physics";

export const MATH_QUESTIONS: QuestionSeed[] = [
  {
    subject: "Mathematics",
    chapter: "Quadratic Equations",
    topic: "Roots & Symmetric Expressions",
    difficulty: "Easy",
    type: "MCQ",
    year: 2024,
    shift: "27 Jan Shift 1",
    question_text:
      "If $\\alpha$ and $\\beta$ are the roots of the equation $x^2 - 5x + 6 = 0$, what is the value of $\\alpha^2 + \\beta^2$?",
    options: ["$13$", "$25$", "$19$", "$12$"],
    correct_answer: "0",
    formula_hint: "$\\alpha^2 + \\beta^2 = (\\alpha + \\beta)^2 - 2\\alpha\\beta$",
    solution_steps:
      "1. From $x^2 - 5x + 6 = 0$: $\\alpha + \\beta = 5$ and $\\alpha\\beta = 6$.\n" +
      "2. $\\alpha^2 + \\beta^2 = (\\alpha + \\beta)^2 - 2\\alpha\\beta = 5^2 - 2(6) = 25 - 12 = 13$.",
  },
  {
    subject: "Mathematics",
    chapter: "Complex Numbers",
    topic: "Modulus, Argument & Euler Form",
    difficulty: "Medium",
    type: "MCQ",
    year: 2023,
    shift: "25 Jan Shift 2",
    question_text:
      "What is the modulus of the complex number $z = \\frac{1 + i}{1 - i}$?",
    options: ["$1$", "$\\sqrt{2}$", "$2$", "$\\frac{1}{\\sqrt{2}}$"],
    correct_answer: "0",
    formula_hint: "$\\left|\\frac{z_1}{z_2}\\right| = \\frac{|z_1|}{|z_2|}$",
    solution_steps:
      "1. $|1 + i| = \\sqrt{1^2 + 1^2} = \\sqrt{2}$ and $|1 - i| = \\sqrt{1^2 + (-1)^2} = \\sqrt{2}$.\n" +
      "2. $|z| = \\frac{|1 + i|}{|1 - i|} = \\frac{\\sqrt{2}}{\\sqrt{2}} = 1$.\n" +
      "3. Note also $\\frac{1 + i}{1 - i} = i$, whose modulus is $1$.",
  },
  {
    subject: "Mathematics",
    chapter: "Sequences and Series",
    topic: "AP, GP & AM-GM Inequality",
    difficulty: "Medium",
    type: "NUMERICAL",
    year: 2024,
    shift: "04 Apr Shift 1",
    question_text:
      "If $a, b > 0$ and $a + b = 12$, find the maximum possible value of $a \\cdot b$.",
    options: null,
    correct_answer: "36",
    formula_hint: "$\\text{AM} \\ge \\text{GM} \\implies \\frac{a+b}{2} \\ge \\sqrt{ab}$",
    solution_steps:
      "1. By AM-GM inequality for positive real numbers $a, b$: $\\frac{a + b}{2} \\ge \\sqrt{ab}$.\n" +
      "2. $\\frac{12}{2} \\ge \\sqrt{ab} \\implies 6 \\ge \\sqrt{ab} \\implies ab \\le 36$.\n" +
      "3. Equality holds when $a = b = 6$, so the maximum value is $36$.",
  },
  {
    subject: "Mathematics",
    chapter: "Permutations and Combinations",
    topic: "Arrangements & Selections",
    difficulty: "Medium",
    type: "NUMERICAL",
    year: 2025,
    shift: "22 Jan Shift 1",
    question_text:
      "How many $3$-digit even numbers can be formed from the digits $1, 2, 3, 4, 5, 6$ if repetition of digits is NOT allowed?",
    options: null,
    correct_answer: "60",
    formula_hint: "Fix the units digit first (must be even: $2, 4,$ or $6$)",
    solution_steps:
      "1. For the number to be even, the units digit can be chosen from $\{2, 4, 6\}$ in $3$ ways.\n" +
      "2. The remaining $2$ places (hundreds and tens) can be filled from the remaining $5$ digits in $5 \\times 4 = 20$ ways.\n" +
      "3. Total $3$-digit even numbers $= 3 \\times 20 = 60$.",
  },
  {
    subject: "Mathematics",
    chapter: "Binomial Theorem",
    topic: "General Term & Independent Term",
    difficulty: "Hard",
    type: "NUMERICAL",
    year: 2023,
    shift: "31 Jan Shift 1",
    question_text:
      "Find the term independent of $x$ in the expansion of $\\left(x^2 + \\frac{1}{x}\\right)^6$.",
    options: null,
    correct_answer: "15",
    formula_hint: "$T_{r+1} = \\binom{n}{r} a^{n-r} b^r$",
    solution_steps:
      "1. General term: $T_{r+1} = \\binom{6}{r} (x^2)^{6-r} \\left(\\frac{1}{x}\\right)^r = \\binom{6}{r} x^{12 - 2r - r} = \\binom{6}{r} x^{12 - 3r}$.\n" +
      "2. For the term independent of $x$, set $12 - 3r = 0 \\implies r = 4$.\n" +
      "3. Value $= \\binom{6}{4} = \\frac{6 \\times 5}{2 \\times 1} = 15$.",
  },
  {
    subject: "Mathematics",
    chapter: "Matrices and Determinants",
    topic: "Adjoint, Inverse & Determinant Properties",
    difficulty: "Medium",
    type: "MCQ",
    year: 2024,
    shift: "01 Feb Shift 1",
    question_text:
      "If $A$ is a $3 \\times 3$ square matrix such that $|A| = 5$, what is the value of $|\\text{adj}(A)|$?",
    options: ["$5$", "$25$", "$125$", "$15$"],
    correct_answer: "1",
    formula_hint: "$|\\text{adj}(A)| = |A|^{n-1}$ for an $n \\times n$ matrix",
    solution_steps:
      "1. For an $n \\times n$ non-singular matrix $A$, $|\\text{adj}(A)| = |A|^{n-1}$.\n" +
      "2. Here $n = 3$ and $|A| = 5$.\n" +
      "3. $|\\text{adj}(A)| = 5^{3-1} = 5^2 = 25$.",
  },
  {
    subject: "Mathematics",
    chapter: "Trigonometry",
    topic: "Trigonometric Identities & Equations",
    difficulty: "Easy",
    type: "MCQ",
    year: 2022,
    shift: "25 Jun Shift 2",
    question_text:
      "What is the value of $\\sin 15^\\circ \\cos 15^\\circ$?",
    options: ["$\\frac{1}{4}$", "$\\frac{1}{2}$", "$\\frac{\\sqrt{3}}{4}$", "$\\frac{\\sqrt{3}}{2}$"],
    correct_answer: "0",
    formula_hint: "$\\sin 2\\theta = 2\\sin\\theta\\cos\\theta$",
    solution_steps:
      "1. $\\sin 15^\\circ \\cos 15^\\circ = \\frac{1}{2} (2\\sin 15^\\circ \\cos 15^\\circ) = \\frac{1}{2} \\sin 30^\\circ$.\n" +
      "2. Since $\\sin 30^\\circ = \\frac{1}{2}$, the value is $\\frac{1}{2} \\times \\frac{1}{2} = \\frac{1}{4}$.",
  },
  {
    subject: "Mathematics",
    chapter: "Limits, Continuity and Differentiability",
    topic: "Standard Limits & L'Hôpital's Rule",
    difficulty: "Easy",
    type: "MCQ",
    year: 2024,
    shift: "29 Jan Shift 1",
    question_text:
      "Evaluate $\\lim_{x \\to 0} \\frac{1 - \\cos 2x}{x^2}$.",
    options: ["$1$", "$2$", "$4$", "$0$"],
    correct_answer: "1",
    formula_hint: "$1 - \\cos 2x = 2\\sin^2 x$ and $\\lim_{x\\to 0}\\frac{\\sin x}{x} = 1$",
    solution_steps:
      "1. Rewrite $1 - \\cos 2x = 2\\sin^2 x$.\n" +
      "2. $\\lim_{x \\to 0} \\frac{2\\sin^2 x}{x^2} = 2 \\left(\\lim_{x \\to 0} \\frac{\\sin x}{x}\\right)^2 = 2(1)^2 = 2$.",
  },
  {
    subject: "Mathematics",
    chapter: "Limits, Continuity and Differentiability",
    topic: "Continuity at a Point",
    difficulty: "Medium",
    type: "NUMERICAL",
    year: 2023,
    shift: "06 Apr Shift 1",
    question_text:
      "If the function $f(x) = \\begin{cases} \\frac{\\sin 5x}{x}, & x \\ne 0 \\\\ k, & x = 0 \\end{cases}$ is continuous at $x = 0$, find the value of $k$.",
    options: null,
    correct_answer: "5",
    formula_hint: "For continuity at $x=0$, $f(0) = \\lim_{x \\to 0} f(x)$",
    solution_steps:
      "1. For $f(x)$ to be continuous at $x = 0$, $k = \\lim_{x \\to 0} \\frac{\\sin 5x}{x}$.\n" +
      "2. Multiply and divide by $5$: $\\lim_{x \\to 0} 5 \\cdot \\frac{\\sin 5x}{5x} = 5 \\times 1 = 5$.\n" +
      "3. Hence $k = 5$.",
  },
  {
    subject: "Mathematics",
    chapter: "Application of Derivatives",
    topic: "Maxima, Minima & Tangents",
    difficulty: "Medium",
    type: "MCQ",
    year: 2025,
    shift: "23 Jan Shift 1",
    question_text:
      "The minimum value of the function $f(x) = x^2 - 6x + 14$ for $x \\in \\mathbb{R}$ is:",
    options: ["$5$", "$3$", "$14$", "$8$"],
    correct_answer: "0",
    formula_hint: "Set $f'(x) = 0$ and verify $f''(x) > 0$",
    solution_steps:
      "1. $f'(x) = 2x - 6 = 0 \\implies x = 3$.\n" +
      "2. $f''(x) = 2 > 0$, confirming a local (and global) minimum at $x = 3$.\n" +
      "3. $f(3) = 3^2 - 6(3) + 14 = 9 - 18 + 14 = 5$.",
  },
  {
    subject: "Mathematics",
    chapter: "Indefinite & Definite Integration",
    topic: "King's Property of Definite Integrals",
    difficulty: "Hard",
    type: "MCQ",
    year: 2024,
    shift: "08 Apr Shift 1",
    question_text:
      "Evaluate the definite integral $I = \\int_0^{\\pi/2} \\frac{\\sqrt{\\sin x}}{\\sqrt{\\sin x} + \\sqrt{\\cos x}}\\,dx$.",
    options: ["$\\frac{\\pi}{4}$", "$\\frac{\\pi}{2}$", "$\\pi$", "$\\frac{\\pi}{8}$"],
    correct_answer: "0",
    formula_hint: "$\\int_0^a f(x)\\,dx = \\int_0^a f(a - x)\\,dx$",
    solution_steps:
      "1. Let $I = \\int_0^{\\pi/2} \\frac{\\sqrt{\\sin x}}{\\sqrt{\\sin x} + \\sqrt{\\cos x}}\\,dx$.\n" +
      "2. Using $\\int_0^a f(x)\\,dx = \\int_0^a f(a-x)\\,dx$ with $a = \\frac{\\pi}{2}$:\n" +
      "   $I = \\int_0^{\\pi/2} \\frac{\\sqrt{\\cos x}}{\\sqrt{\\cos x} + \\sqrt{\\sin x}}\\,dx$.\n" +
      "3. Adding both equations: $2I = \\int_0^{\\pi/2} 1\\,dx = \\frac{\\pi}{2} \\implies I = \\frac{\\pi}{4}$.",
  },
  {
    subject: "Mathematics",
    chapter: "Indefinite & Definite Integration",
    topic: "Area Under Curves",
    difficulty: "Medium",
    type: "NUMERICAL",
    year: 2023,
    shift: "13 Apr Shift 2",
    question_text:
      "Find the area (in square units) bounded by the parabola $y = x^2$, the $x$-axis, and the lines $x = 0$ and $x = 3$.",
    options: null,
    correct_answer: "9",
    formula_hint: "$\\text{Area} = \\int_a^b y\\,dx$",
    solution_steps:
      "1. Area $= \\int_0^3 x^2\\,dx = \\left[\\frac{x^3}{3}\\right]_0^3$.\n" +
      "2. $= \\frac{3^3}{3} - 0 = \\frac{27}{3} = 9\\text{ sq. units}$.",
  },
  {
    subject: "Mathematics",
    chapter: "Differential Equations",
    topic: "Order, Degree & Linear ODE",
    difficulty: "Easy",
    type: "MCQ",
    year: 2022,
    shift: "29 Jun Shift 1",
    question_text:
      "The integrating factor (IF) of the linear differential equation $\\frac{dy}{dx} + \\frac{y}{x} = x^2$ ($x > 0$) is:",
    options: ["$x$", "$e^x$", "$\\ln x$", "$\\frac{1}{x}$"],
    correct_answer: "0",
    formula_hint: "$\\text{IF} = e^{\\int P(x)\\,dx}$ for $\\frac{dy}{dx} + P(x)y = Q(x)$",
    solution_steps:
      "1. Comparing with $\\frac{dy}{dx} + P(x)y = Q(x)$, we have $P(x) = \\frac{1}{x}$.\n" +
      "2. $\\text{IF} = e^{\\int \\frac{1}{x}\\,dx} = e^{\\ln x} = x$.",
  },
  {
    subject: "Mathematics",
    chapter: "Straight Lines and Circles",
    topic: "Distance & Tangents to Circle",
    difficulty: "Easy",
    type: "MCQ",
    year: 2024,
    shift: "06 Apr Shift 1",
    question_text:
      "What is the radius of the circle given by the equation $x^2 + y^2 - 6x + 8y - 11 = 0$?",
    options: ["$6$", "$\\sqrt{14}$", "$36$", "$5$"],
    correct_answer: "0",
    formula_hint: "$r = \\sqrt{g^2 + f^2 - c}$ for $x^2 + y^2 + 2gx + 2fy + c = 0$",
    solution_steps:
      "1. Comparing with $x^2 + y^2 + 2gx + 2fy + c = 0$: $g = -3$, $f = 4$, $c = -11$.\n" +
      "2. Radius $r = \\sqrt{(-3)^2 + 4^2 - (-11)} = \\sqrt{9 + 16 + 11} = \\sqrt{36} = 6$.",
  },
  {
    subject: "Mathematics",
    chapter: "Conic Sections",
    topic: "Parabola, Ellipse & Hyperbola",
    difficulty: "Medium",
    type: "MCQ",
    year: 2025,
    shift: "29 Jan Shift 2",
    question_text:
      "What is the eccentricity of the ellipse $\\frac{x^2}{25} + \\frac{y^2}{16} = 1$?",
    options: ["$\\frac{3}{5}$", "$\\frac{4}{5}$", "$\\frac{3}{4}$", "$\\frac{9}{25}$"],
    correct_answer: "0",
    formula_hint: "$e = \\sqrt{1 - \\frac{b^2}{a^2}}$ for $a > b$",
    solution_steps:
      "1. Here $a^2 = 25$ and $b^2 = 16$ ($a > b$).\n" +
      "2. Eccentricity $e = \\sqrt{1 - \\frac{b^2}{a^2}} = \\sqrt{1 - \\frac{16}{25}} = \\sqrt{\\frac{9}{25}} = \\frac{3}{5}$.",
  },
  {
    subject: "Mathematics",
    chapter: "Vectors and 3D Geometry",
    topic: "Dot Product, Cross Product & Shortest Distance",
    difficulty: "Easy",
    type: "NUMERICAL",
    year: 2024,
    shift: "30 Jan Shift 1",
    question_text:
      "If vectors $\\vec{a} = 2\\hat{i} + \\lambda\\hat{j} + \\hat{k}$ and $\\vec{b} = \\hat{i} - 2\\hat{j} + 4\\hat{k}$ are perpendicular to each other, find the value of $\\lambda$.",
    options: null,
    correct_answer: "3",
    formula_hint: "$\\vec{a} \\perp \\vec{b} \\iff \\vec{a} \\cdot \\vec{b} = 0$",
    solution_steps:
      "1. Since $\\vec{a} \\perp \\vec{b}$, their dot product is zero: $\\vec{a} \\cdot \\vec{b} = 0$.\n" +
      "2. $(2)(1) + (\\lambda)(-2) + (1)(4) = 0 \\implies 2 - 2\\lambda + 4 = 0$.\n" +
      "3. $6 - 2\\lambda = 0 \\implies \\lambda = 3$.",
  },
  {
    subject: "Mathematics",
    chapter: "Vectors and 3D Geometry",
    topic: "Area of Triangle & Parallelogram",
    difficulty: "Hard",
    type: "MCQ",
    year: 2023,
    shift: "11 Apr Shift 1",
    question_text:
      "If $|\\vec{a}| = 3$, $|\\vec{b}| = 4$, and $|\\vec{a} + \\vec{b}| = 5$, then what is the value of $|\\vec{a} - \\vec{b}|$?",
    options: ["$5$", "$\\sqrt{7}$", "$7$", "$25$"],
    correct_answer: "0",
    formula_hint: "$|\\vec{a} + \\vec{b}|^2 + |\\vec{a} - \\vec{b}|^2 = 2(|\\vec{a}|^2 + |\\vec{b}|^2)$",
    solution_steps:
      "1. Using the parallelogram law: $|\\vec{a} + \\vec{b}|^2 + |\\vec{a} - \\vec{b}|^2 = 2(|\\vec{a}|^2 + |\\vec{b}|^2)$.\n" +
      "2. $5^2 + |\\vec{a} - \\vec{b}|^2 = 2(3^2 + 4^2) = 2(9 + 16) = 50$.\n" +
      "3. $|\\vec{a} - \\vec{b}|^2 = 50 - 25 = 25 \\implies |\\vec{a} - \\vec{b}| = 5$.",
  },
  {
    subject: "Mathematics",
    chapter: "Probability and Statistics",
    topic: "Conditional Probability & Bayes Theorem",
    difficulty: "Medium",
    type: "MCQ",
    year: 2024,
    shift: "09 Apr Shift 1",
    question_text:
      "Two fair dice are thrown simultaneously. What is the probability that the sum of the numbers on the two faces is $8$?",
    options: [
      "$\\frac{5}{36}$",
      "$\\frac{1}{6}$",
      "$\\frac{1}{9}$",
      "$\\frac{7}{36}$",
    ],
    correct_answer: "0",
    formula_hint: "$P(E) = \\frac{n(E)}{n(S)}$ where $n(S) = 36$",
    solution_steps:
      "1. Total possible outcomes when throwing two dice: $n(S) = 6 \\times 6 = 36$.\n" +
      "2. Favourable outcomes with sum $= 8$: $(2,6), (3,5), (4,4), (5,3), (6,2)$, so $n(E) = 5$.\n" +
      "3. Probability $= \\frac{5}{36}$.",
  },
  {
    subject: "Mathematics",
    chapter: "Probability and Statistics",
    topic: "Variance & Standard Deviation",
    difficulty: "Medium",
    type: "NUMERICAL",
    year: 2023,
    shift: "01 Feb Shift 1",
    question_text:
      "Find the variance of the five observations: $2, 4, 6, 8, 10$.",
    options: null,
    correct_answer: "8",
    formula_hint: "$\\sigma^2 = \\frac{\\sum (x_i - \\bar{x})^2}{N}$",
    solution_steps:
      "1. Mean $\\bar{x} = \\frac{2 + 4 + 6 + 8 + 10}{5} = \\frac{30}{5} = 6$.\n" +
      "2. Deviations $(x_i - \\bar{x})$: $-4, -2, 0, 2, 4$.\n" +
      "3. Sum of squared deviations: $16 + 4 + 0 + 4 + 16 = 40$.\n" +
      "4. Variance $\\sigma^2 = \\frac{40}{5} = 8$.",
  },
  {
    subject: "Mathematics",
    chapter: "Sets, Relations and Functions",
    topic: "Domain, Range & Number of Relations",
    difficulty: "Easy",
    type: "NUMERICAL",
    year: 2021,
    shift: "26 Feb Shift 1",
    question_text:
      "If set $A$ has $3$ elements and set $B$ has $2$ elements, how many total relations can be defined from $A$ to $B$?",
    options: null,
    correct_answer: "64",
    formula_hint: "Number of relations from $A$ to $B$ is $2^{n(A) \\cdot n(B)}$",
    solution_steps:
      "1. Total ordered pairs in $A \\times B$ is $n(A) \\times n(B) = 3 \\times 2 = 6$.\n" +
      "2. Every subset of $A \\times B$ is a relation from $A$ to $B$.\n" +
      "3. Total number of relations $= 2^6 = 64$.",
  },
  {
    subject: "Mathematics",
    chapter: "Matrices and Determinants",
    topic: "System of Linear Equations",
    difficulty: "Hard",
    type: "MCQ",
    year: 2024,
    shift: "05 Apr Shift 1",
    question_text:
      "For what value of $k$ does the system of equations $x + y + z = 2$, $2x + 3y + 2z = 5$, $2x + 3y + (k^2 - 2)z = k + 3$ have NO solution?",
    options: ["$2$", "$-2$", "$4$", "$-4$"],
    correct_answer: "1",
    formula_hint: "Check $\\Delta = 0$ and consistency between equations (2) and (3)",
    solution_steps:
      "1. Subtracting equation (2) from equation (3): $(k^2 - 4)z = (k + 3) - 5 = k - 2$.\n" +
      "2. For $\\Delta = 0$, we need $k^2 - 4 = 0 \\implies k = 2$ or $k = -2$.\n" +
      "3. When $k = 2$: $0 \\cdot z = 0$, giving infinitely many solutions.\n" +
      "4. When $k = -2$: $0 \\cdot z = -4$, which is inconsistent, hence **no solution** for $k = -2$.",
  },
  {
    subject: "Mathematics",
    chapter: "Differential Equations",
    topic: "Variable Separable",
    difficulty: "Medium",
    type: "MCQ",
    year: 2023,
    shift: "24 Jan Shift 1",
    question_text:
      "If $\\frac{dy}{dx} = e^{x - y}$ and $y(0) = 0$, what is the value of $y(\\ln 2)$?",
    options: ["$\\ln 2$", "$2$", "$0$", "$1$"],
    correct_answer: "0",
    formula_hint: "Separate variables: $e^y\\,dy = e^x\\,dx$",
    solution_steps:
      "1. Rewrite $\\frac{dy}{dx} = \\frac{e^x}{e^y} \\implies e^y\\,dy = e^x\\,dx$.\n" +
      "2. Integrating both sides: $e^y = e^x + C$.\n" +
      "3. Using $y(0) = 0$: $e^0 = e^0 + C \\implies C = 0$, so $e^y = e^x \\implies y = x$.\n" +
      "4. Therefore, $y(\\ln 2) = \\ln 2$.",
  },
  {
    subject: "Mathematics",
    chapter: "Complex Numbers",
    topic: "Cube Roots of Unity",
    difficulty: "Easy",
    type: "NUMERICAL",
    year: 2022,
    shift: "24 Jun Shift 1",
    question_text:
      "If $\\omega$ is a non-real cube root of unity, find the value of $(1 + \\omega - \\omega^2)^3$.",
    options: null,
    correct_answer: "-8",
    formula_hint: "$1 + \\omega + \\omega^2 = 0$ and $\\omega^3 = 1$",
    solution_steps:
      "1. Since $1 + \\omega + \\omega^2 = 0$, we have $1 + \\omega = -\\omega^2$.\n" +
      "2. Substitute into the expression: $(1 + \\omega - \\omega^2)^3 = (-\\omega^2 - \\omega^2)^3 = (-2\\omega^2)^3$.\n" +
      "3. $= -8 \\omega^6 = -8(\\omega^3)^2 = -8(1)^2 = -8$.",
  },
  {
    subject: "Mathematics",
    chapter: "Sequences and Series",
    topic: "Sum of Infinite GP",
    difficulty: "Easy",
    type: "MCQ",
    year: 2024,
    shift: "31 Jan Shift 2",
    question_text:
      "The sum of the infinite geometric series $1 + \\frac{1}{3} + \\frac{1}{9} + \\frac{1}{27} + \\cdots$ is:",
    options: ["$\\frac{3}{2}$", "$\\frac{2}{3}$", "$2$", "$\\frac{4}{3}$"],
    correct_answer: "0",
    formula_hint: "$S_\\infty = \\frac{a}{1 - r}$ for $|r| < 1$",
    solution_steps:
      "1. First term $a = 1$, common ratio $r = \\frac{1}{3}$ ($|r| < 1$).\n" +
      "2. $S_\\infty = \\frac{a}{1 - r} = \\frac{1}{1 - 1/3} = \\frac{1}{2/3} = \\frac{3}{2}$.",
  },
  {
    subject: "Mathematics",
    chapter: "Conic Sections",
    topic: "Focal Chord & Latus Rectum of Parabola",
    difficulty: "Medium",
    type: "NUMERICAL",
    year: 2023,
    shift: "10 Apr Shift 1",
    question_text:
      "Find the length of the latus rectum of the parabola $y^2 = 12x$.",
    options: null,
    correct_answer: "12",
    formula_hint: "For $y^2 = 4ax$, length of latus rectum is $4a$",
    solution_steps:
      "1. Comparing $y^2 = 12x$ with standard form $y^2 = 4ax$, we get $4a = 12$.\n" +
      "2. The length of the latus rectum is directly $4a = 12$.",
  },
  {
    subject: "Mathematics",
    chapter: "Straight Lines and Circles",
    topic: "Distance Between Parallel Lines",
    difficulty: "Easy",
    type: "NUMERICAL",
    year: 2022,
    shift: "27 Jul Shift 2",
    question_text:
      "Find the perpendicular distance between the parallel lines $3x + 4y - 5 = 0$ and $3x + 4y + 15 = 0$.",
    options: null,
    correct_answer: "4",
    formula_hint: "$d = \\frac{|c_1 - c_2|}{\\sqrt{a^2 + b^2}}$",
    solution_steps:
      "1. Here $a = 3, b = 4, c_1 = -5, c_2 = 15$.\n" +
      "2. Distance $d = \\frac{|15 - (-5)|}{\\sqrt{3^2 + 4^2}} = \\frac{20}{5} = 4$.",
  },
  {
    subject: "Mathematics",
    chapter: "Trigonometry",
    topic: "Inverse Trigonometric Functions",
    difficulty: "Medium",
    type: "MCQ",
    year: 2025,
    shift: "24 Jan Shift 1",
    question_text:
      "What is the principal value of $\\tan^{-1}(1) + \\cos^{-1}\\left(-\\frac{1}{2}\\right) + \\sin^{-1}\\left(-\\frac{1}{2}\\right)$?",
    options: ["$\\frac{3\\pi}{4}$", "$\\frac{\\pi}{4}$", "$\\frac{\\pi}{2}$", "$\\pi$"],
    correct_answer: "0",
    formula_hint: "$\\cos^{-1}(-x) = \\pi - \\cos^{-1}(x)$ and $\\sin^{-1}(-x) = -\\sin^{-1}(x)$",
    solution_steps:
      "1. $\\tan^{-1}(1) = \\frac{\\pi}{4}$.\n" +
      "2. $\\cos^{-1}\\left(-\\frac{1}{2}\\right) = \\pi - \\frac{\\pi}{3} = \\frac{2\\pi}{3}$.\n" +
      "3. $\\sin^{-1}\\left(-\\frac{1}{2}\\right) = -\\frac{\\pi}{6}$.\n" +
      "4. Sum $= \\frac{\\pi}{4} + \\frac{2\\pi}{3} - \\frac{\\pi}{6} = \\frac{\\pi}{4} + \\frac{\\pi}{2} = \\frac{3\\pi}{4}$.",
  },
  {
    subject: "Mathematics",
    chapter: "Application of Derivatives",
    topic: "Rate of Change & Increasing Functions",
    difficulty: "Easy",
    type: "MCQ",
    year: 2023,
    shift: "30 Jan Shift 2",
    question_text:
      "The radius of a circle is increasing at a uniform rate of $3\\text{ cm/s}$. At what rate is the area of the circle increasing when the radius is $10\\text{ cm}$?",
    options: [
      "$60\\pi\\text{ cm}^2/\\text{s}$",
      "$30\\pi\\text{ cm}^2/\\text{s}$",
      "$100\\pi\\text{ cm}^2/\\text{s}$",
      "$20\\pi\\text{ cm}^2/\\text{s}$",
    ],
    correct_answer: "0",
    formula_hint: "$A = \\pi r^2 \\implies \\frac{dA}{dt} = 2\\pi r \\frac{dr}{dt}$",
    solution_steps:
      "1. Given $\\frac{dr}{dt} = 3\\text{ cm/s}$ and $r = 10\\text{ cm}$.\n" +
      "2. $\\frac{dA}{dt} = 2\\pi r \\frac{dr}{dt} = 2\\pi(10)(3) = 60\\pi\\text{ cm}^2/\\text{s}$.",
  },
  {
    subject: "Mathematics",
    chapter: "Sets, Relations and Functions",
    topic: "Composition & Inverse Functions",
    difficulty: "Medium",
    type: "MCQ",
    year: 2024,
    shift: "04 Apr Shift 2",
    question_text:
      "If $f(x) = 2x + 3$ and $g(x) = x^2 - 1$, what is the value of $(f \\circ g)(2)$?",
    options: ["$9$", "$48$", "$7$", "$11$"],
    correct_answer: "0",
    formula_hint: "$(f \\circ g)(x) = f(g(x))$",
    solution_steps:
      "1. First evaluate $g(2) = 2^2 - 1 = 3$.\n" +
      "2. Then $f(g(2)) = f(3) = 2(3) + 3 = 9$.",
  },
  {
    subject: "Mathematics",
    chapter: "Permutations and Combinations",
    topic: "Circular Permutations & Word Arrangements",
    difficulty: "Hard",
    type: "NUMERICAL",
    year: 2024,
    shift: "08 Apr Shift 2",
    question_text:
      "How many distinct permutations can be made out of all the letters of the word $\\text{APPLE}$?",
    options: null,
    correct_answer: "60",
    formula_hint: "$\\frac{n!}{p_1! p_2! \\cdots}$",
    solution_steps:
      "1. The word $\\text{APPLE}$ has $5$ letters in total, where $\\text{P}$ repeats $2$ times.\n" +
      "2. Total distinct permutations $= \\frac{5!}{2!} = \\frac{120}{2} = 60$.",
  },
];
