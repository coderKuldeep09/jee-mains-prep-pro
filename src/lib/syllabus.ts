import type { Subject } from "@/types";

export interface SyllabusUnit {
  id: string;
  name: string;
  subject: Subject;
  chapters: string[];
}

export const SYLLABUS_UNITS: SyllabusUnit[] = [
  // Physics
  {
    id: "phy-mechanics",
    name: "Mechanics",
    subject: "Physics",
    chapters: [
      "Units and Dimensions",
      "Kinematics",
      "Laws of Motion",
      "Work, Energy and Power",
      "Rotational Motion",
      "Gravitation",
      "Properties of Matter & Fluids",
    ],
  },
  {
    id: "phy-thermal-waves",
    name: "Thermal Physics & Waves",
    subject: "Physics",
    chapters: ["Thermodynamics", "SHM and Waves"],
  },
  {
    id: "phy-em",
    name: "Electromagnetism",
    subject: "Physics",
    chapters: [
      "Electrostatics",
      "Current Electricity",
      "Magnetic Effects of Current",
      "Electromagnetic Induction & AC",
      "Electromagnetic Waves",
    ],
  },
  {
    id: "phy-optics-modern",
    name: "Optics & Modern Physics",
    subject: "Physics",
    chapters: ["Ray and Wave Optics", "Modern Physics", "Semiconductors"],
  },

  // Chemistry
  {
    id: "chem-physical",
    name: "Physical Chemistry",
    subject: "Chemistry",
    chapters: [
      "Mole Concept & Stoichiometry",
      "Atomic Structure",
      "Chemical Thermodynamics",
      "Chemical & Ionic Equilibrium",
      "Electrochemistry",
      "Chemical Kinetics",
      "Solutions & Colligative Properties",
      "Redox & Volumetric Analysis",
    ],
  },
  {
    id: "chem-inorganic",
    name: "Inorganic Chemistry",
    subject: "Chemistry",
    chapters: [
      "Periodic Properties",
      "Chemical Bonding",
      "Coordination Compounds",
      "d and f Block Elements",
      "p-Block Elements",
    ],
  },
  {
    id: "chem-organic",
    name: "Organic Chemistry",
    subject: "Chemistry",
    chapters: [
      "General Organic Chemistry (GOC)",
      "Hydrocarbons & Haloalkanes",
      "Alcohols, Phenols and Ethers",
      "Aldehydes, Ketones and Carboxylic Acids",
      "Amines & Diazonium Salts",
      "Biomolecules",
    ],
  },

  // Mathematics
  {
    id: "math-algebra",
    name: "Algebra",
    subject: "Mathematics",
    chapters: [
      "Sets, Relations and Functions",
      "Quadratic Equations",
      "Complex Numbers",
      "Sequences and Series",
      "Permutations and Combinations",
      "Binomial Theorem",
      "Matrices and Determinants",
      "Probability and Statistics",
    ],
  },
  {
    id: "math-trig",
    name: "Trigonometry",
    subject: "Mathematics",
    chapters: ["Trigonometry"],
  },
  {
    id: "math-calculus",
    name: "Calculus",
    subject: "Mathematics",
    chapters: [
      "Limits, Continuity and Differentiability",
      "Application of Derivatives",
      "Indefinite & Definite Integration",
      "Differential Equations",
    ],
  },
  {
    id: "math-coord",
    name: "Coordinate Geometry",
    subject: "Mathematics",
    chapters: ["Straight Lines and Circles", "Conic Sections"],
  },
  {
    id: "math-vectors",
    name: "Vectors & 3D Geometry",
    subject: "Mathematics",
    chapters: ["Vectors and 3D Geometry"],
  },
];

export function getUnitsForSubjects(subjects: Subject[]): SyllabusUnit[] {
  return SYLLABUS_UNITS.filter((u) => subjects.includes(u.subject));
}
