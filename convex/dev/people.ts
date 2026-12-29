// Sample people, plans and answers from the design. Development only.

export const seedPlans = [
  {
    name: "Learn",
    description: "For when you can teach yourself, with the right path and honest feedback.",
    features: [
      "A new skill, taught step by step",
      "A finished piece of work to show",
      "Written feedback from your tutor",
      "A certificate employers can check",
    ],
    priceNgn: 4500000,
    priceUsd: 3000,
    liveSessions: false,
    liveSessionCredits: 0,
    downloads: true,
    certificate: true,
  },
  {
    name: "Learn + Live",
    description: "For when you have a real problem at work and want someone beside you.",
    features: [
      "Everything in Learn",
      "One-on-one sessions with your tutor",
      "Advice on your own project or job",
      "Times you choose yourself",
    ],
    priceNgn: 9500000,
    priceUsd: 6500,
    liveSessions: true,
    liveSessionCredits: 4,
    downloads: true,
    certificate: true,
  },
];

type SeedStudent = {
  name: string;
  email: string;
  courses: { course: string; plan: string; scores: number[] }[];
};

export const seedStudents: SeedStudent[] = [
  {
    name: "Tunde Bakare",
    email: "tunde@example.com",
    courses: [
      { course: "project-management", plan: "Learn + Live", scores: [82, 76, 94, 79] },
      { course: "crm-management", plan: "Learn", scores: [80, 73] },
      { course: "customer-relationship", plan: "Learn", scores: [88, 74, 91, 79, 83, 90] },
    ],
  },
  {
    name: "Kemi Adewale",
    email: "kemi@example.com",
    courses: [{ course: "project-management", plan: "Learn", scores: [81, 74] }],
  },
  {
    name: "Ibrahim Sani",
    email: "ibrahim@example.com",
    courses: [{ course: "project-management", plan: "Learn", scores: [77, 88] }],
  },
  {
    name: "Adaeze Nwosu",
    email: "adaeze@example.com",
    courses: [
      {
        course: "project-management",
        plan: "Learn + Live",
        scores: [90, 84, 79, 88, 92, 86, 95, 91],
      },
    ],
  },
  {
    name: "Daniel Mensah",
    email: "daniel@example.com",
    courses: [{ course: "crm-management", plan: "Learn + Live", scores: [] }],
  },
  {
    name: "Ngozi Eze",
    email: "ngozi@example.com",
    courses: [{ course: "customer-relationship", plan: "Learn", scores: [] }],
  },
  {
    name: "Peter Afolabi",
    email: "peter@example.com",
    courses: [{ course: "executive-assistance", plan: "Learn", scores: [75, 82, 71] }],
  },
  {
    name: "Halima Yusuf",
    email: "halima@example.com",
    courses: [{ course: "lead-generation", plan: "Learn", scores: [83] }],
  },
];

export const seedFaqs = [
  {
    question: "I have a full-time job. Can I still do this?",
    answer:
      "Yes. Lessons are recorded, so you learn when you can and stop when you must. Your place is kept.",
  },
  {
    question: "What if I am starting from zero?",
    answer:
      "Each course begins with the basics, and you can go over any lesson as often as you like.",
  },
  {
    question: "What if I don’t get it the first time?",
    answer:
      "You try again. There is no limit and no extra charge, and your tutor’s notes tell you what to work on.",
  },
  {
    question: "Will this get me a job?",
    answer:
      "No course can honestly promise that. What you will have is a skill you can use, a piece of work to show, and a certificate an employer can check in seconds.",
  },
  {
    question: "Can I pay from outside Nigeria?",
    answer: "Yes, with an international Visa or Mastercard.",
  },
];
