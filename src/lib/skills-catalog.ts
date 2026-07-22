export const SKILL_CATALOG = [
  "Java",
  "React",
  "Material-UI",
  "TypeScript",
  "JavaScript",
  "Node.js",
  "Python",
  "SQL",
  "Docker",
  "Kubernetes",
  "AWS",
  "Spring Boot",
  "Angular",
  "Vue",
  "Go",
  "GraphQL",
] as const;

export type SkillName = (typeof SKILL_CATALOG)[number];
export type Difficulty = "BASIC" | "INTERMEDIATE" | "ADVANCED";

export const LEARNING_ROADMAP: Record<string, string[]> = {
  default: [
    "Foundations & syntax",
    "Core APIs & idioms",
    "Data flow & state",
    "Testing & tooling",
    "Performance & profiling",
    "Advanced patterns",
    "System design & architecture",
  ],
  React: [
    "JSX & components",
    "Props, state, effects",
    "Hooks in depth",
    "Context & performance",
    "Routing & data loading",
    "SSR/SSG",
    "Concurrent React & Suspense",
  ],
  Java: [
    "Language basics & OOP",
    "Collections & generics",
    "Concurrency & threads",
    "JVM internals & memory",
    "Streams & functional Java",
    "Spring & DI",
    "Distributed systems",
  ],
  "Spring Boot": [
    "Auto-configuration",
    "REST controllers & DTOs",
    "Spring Data JPA",
    "Spring Security & JWT",
    "Actuator & observability",
    "Testing (MockMvc, Testcontainers)",
    "Reactive & microservices",
  ],
  TypeScript: [
    "Basic types",
    "Interfaces & generics",
    "Utility & conditional types",
    "Narrowing & discriminated unions",
    "Modules & declaration files",
    "Advanced generics",
    "Type-level programming",
  ],
  "Material-UI": [
    "Setup & ThemeProvider",
    "Core components",
    "sx prop & styling",
    "Custom theme tokens",
    "Form components",
    "Data grid & tables",
    "Design system composition",
  ],
};

export const REVISE_SYLLABUS: Record<string, string[]> = {
  default: [
    "Vocabulary refresher",
    "Common pitfalls & gotchas",
    "Debugging cheatsheet",
    "Interview classics",
    "Architecture decisions",
    "Real-world case studies",
  ],
};

type MCQ = {
  type: "mcq";
  q: string;
  options: string[];
  answer: number;
};
type Blank = {
  type: "blank";
  prefix: string;
  suffix: string;
  options: string[];
  answer: number;
};
type CodeBlank = {
  type: "code";
  code: string; // uses ___ as gap
  options: string[];
  answer: number;
};
export type Question = MCQ | Blank | CodeBlank;

const genericMCQ = (skill: string): MCQ => ({
  type: "mcq",
  q: `Which statement best describes a core strength of ${skill}?`,
  options: [
    `${skill} is a strongly opinionated database engine`,
    `${skill} enables building maintainable software with proven patterns`,
    `${skill} replaces all frontend frameworks`,
    `${skill} is a low-level assembly dialect`,
  ],
  answer: 1,
});

export const QUESTION_BANK: Record<string, Record<Difficulty, Question[]>> = {
  React: {
    BASIC: [
      {
        type: "mcq",
        q: "What hook manages local state in a function component?",
        options: ["useEffect", "useState", "useMemo", "useRef"],
        answer: 1,
      },
      {
        type: "blank",
        prefix: "To run code after render you use the ",
        suffix: " hook.",
        options: ["useState", "useEffect", "useContext", "useReducer"],
        answer: 1,
      },
      {
        type: "code",
        code: "const [count, ___] = useState(0);",
        options: ["setCount", "count", "update", "dispatch"],
        answer: 0,
      },
      {
        type: "mcq",
        q: "Which prop uniquely identifies items in a list?",
        options: ["id", "key", "ref", "index"],
        answer: 1,
      },
      {
        type: "mcq",
        q: "JSX ultimately compiles to calls of…",
        options: ["React.render", "React.createElement", "document.createElement", "ReactDOM.mount"],
        answer: 1,
      },
    ],
    INTERMEDIATE: [
      {
        type: "mcq",
        q: "useMemo is best used to…",
        options: [
          "Cache expensive computed values across renders",
          "Trigger side effects",
          "Replace useState",
          "Force re-renders",
        ],
        answer: 0,
      },
      {
        type: "code",
        code: "const value = useMemo(() => compute(a, b), [___]);",
        options: ["a, b", "value", "compute", "[]"],
        answer: 0,
      },
      {
        type: "blank",
        prefix: "Context re-renders every consumer when the ",
        suffix: " value changes.",
        options: ["provider", "consumer", "reducer", "ref"],
        answer: 0,
      },
      {
        type: "mcq",
        q: "React.memo prevents re-renders when…",
        options: ["State changes", "Props are shallow-equal", "Context changes", "Never"],
        answer: 1,
      },
    ],
    ADVANCED: [
      {
        type: "mcq",
        q: "Suspense boundaries are used to…",
        options: [
          "Catch errors",
          "Coordinate async rendering with fallbacks",
          "Debounce state",
          "Bundle-split routes",
        ],
        answer: 1,
      },
      {
        type: "code",
        code: "const value = ___(MyContext);",
        options: ["useState", "useContext", "useMemo", "useRef"],
        answer: 1,
      },
      {
        type: "blank",
        prefix: "Concurrent rendering allows React to ",
        suffix: " work between frames.",
        options: ["batch", "interrupt", "duplicate", "skip"],
        answer: 1,
      },
    ],
  },
  Java: {
    BASIC: [
      {
        type: "mcq",
        q: "Which keyword declares a constant reference in Java?",
        options: ["const", "final", "static", "immutable"],
        answer: 1,
      },
      {
        type: "code",
        code: "public ___ void main(String[] args) {}",
        options: ["static", "final", "abstract", "native"],
        answer: 0,
      },
      {
        type: "blank",
        prefix: "The JVM runs bytecode produced by the ",
        suffix: " compiler.",
        options: ["gcc", "javac", "jshell", "ant"],
        answer: 1,
      },
      {
        type: "mcq",
        q: "Which collection preserves insertion order?",
        options: ["HashSet", "TreeSet", "LinkedHashSet", "PriorityQueue"],
        answer: 2,
      },
    ],
    INTERMEDIATE: [
      {
        type: "mcq",
        q: "A ConcurrentHashMap improves on Hashtable by…",
        options: ["Locking the full map", "Segment/bucket-level locking", "Using volatile only", "Removing thread-safety"],
        answer: 1,
      },
      {
        type: "code",
        code: "list.stream().filter(x -> x > 0).___(Collectors.toList());",
        options: ["reduce", "map", "collect", "forEach"],
        answer: 2,
      },
      {
        type: "blank",
        prefix: "Generics are enforced by the compiler and erased at ",
        suffix: ".",
        options: ["runtime", "link time", "load time", "parse time"],
        answer: 0,
      },
    ],
    ADVANCED: [
      {
        type: "mcq",
        q: "Which GC targets low pause times on very large heaps?",
        options: ["Serial GC", "Parallel GC", "ZGC", "Epsilon"],
        answer: 2,
      },
      {
        type: "code",
        code: "CompletableFuture.supplyAsync(() -> load()).___(x -> x.doWork());",
        options: ["thenApply", "then", "map", "andThen"],
        answer: 0,
      },
    ],
  },
  TypeScript: {
    BASIC: [
      {
        type: "mcq",
        q: "Which syntax defines an object shape?",
        options: ["class", "interface", "enum", "namespace"],
        answer: 1,
      },
      {
        type: "code",
        code: "function id<T>(x: T): ___ { return x; }",
        options: ["T", "any", "unknown", "void"],
        answer: 0,
      },
      {
        type: "blank",
        prefix: "The type that accepts anything but requires narrowing is ",
        suffix: ".",
        options: ["any", "unknown", "never", "void"],
        answer: 1,
      },
    ],
    INTERMEDIATE: [
      {
        type: "mcq",
        q: "Partial<T> maps T to…",
        options: ["all optional", "all required", "readonly", "nullable"],
        answer: 0,
      },
      {
        type: "code",
        code: "type Keys = keyof ___;",
        options: ["T", "Record", "any", "string"],
        answer: 0,
      },
    ],
    ADVANCED: [
      {
        type: "mcq",
        q: "Conditional types use…",
        options: ["if/else", "T extends U ? A : B", "switch", "match"],
        answer: 1,
      },
    ],
  },
  "Material-UI": {
    BASIC: [
      {
        type: "mcq",
        q: "Which provider supplies the theme?",
        options: ["ThemeProvider", "MUIProvider", "StyleProvider", "AppProvider"],
        answer: 0,
      },
      {
        type: "code",
        code: "<Button variant=\"contained\" ___=\"primary\">Save</Button>",
        options: ["color", "type", "kind", "style"],
        answer: 0,
      },
      {
        type: "blank",
        prefix: "The prop for inline style tokens in MUI is ",
        suffix: ".",
        options: ["style", "sx", "css", "className"],
        answer: 1,
      },
    ],
    INTERMEDIATE: [
      {
        type: "mcq",
        q: "Which component provides a responsive 12-col layout?",
        options: ["Grid", "Stack", "Container", "Box"],
        answer: 0,
      },
    ],
    ADVANCED: [
      {
        type: "mcq",
        q: "Custom variants are declared via…",
        options: ["theme.components.<Comp>.variants", "styled()", "sx overrides", "css modules"],
        answer: 0,
      },
    ],
  },
};

export function getQuestions(skill: string, difficulty: Difficulty): Question[] {
  const perSkill = QUESTION_BANK[skill];
  if (perSkill && perSkill[difficulty]?.length) return perSkill[difficulty];
  // Fallback: build 3 generic MCQs
  return [genericMCQ(skill), genericMCQ(skill), genericMCQ(skill)];
}

export type Job = {
  id: string;
  title: string;
  company: string;
  requiredYears: number;
  requiredSkills: string[];
  platform: "LinkedIn" | "Naukri" | "Indeed" | "Wellfound";
  link: string;
};

export const JOBS: Job[] = [
  { id: "j1", title: "Senior React Engineer", company: "Northwind Labs", requiredYears: 4, requiredSkills: ["React", "TypeScript", "Material-UI"], platform: "LinkedIn", link: "https://linkedin.com/jobs/1" },
  { id: "j2", title: "Java Backend Engineer", company: "Contoso Systems", requiredYears: 3, requiredSkills: ["Java", "Spring Boot", "SQL"], platform: "Naukri", link: "https://naukri.com/jobs/1" },
  { id: "j3", title: "Full-Stack Developer", company: "Fabrikam", requiredYears: 2, requiredSkills: ["React", "Node.js", "TypeScript"], platform: "LinkedIn", link: "https://linkedin.com/jobs/2" },
  { id: "j4", title: "Platform Engineer", company: "Adventure Works", requiredYears: 5, requiredSkills: ["Docker", "Kubernetes", "AWS"], platform: "Indeed", link: "https://indeed.com/jobs/1" },
  { id: "j5", title: "Junior Frontend Developer", company: "Tailspin Toys", requiredYears: 1, requiredSkills: ["React", "JavaScript"], platform: "Wellfound", link: "https://wellfound.com/jobs/1" },
  { id: "j6", title: "Cloud Solutions Architect", company: "Litware", requiredYears: 7, requiredSkills: ["AWS", "Kubernetes", "Java"], platform: "LinkedIn", link: "https://linkedin.com/jobs/3" },
  { id: "j7", title: "Data-driven Full-Stack", company: "Proseware", requiredYears: 3, requiredSkills: ["Python", "SQL", "React"], platform: "Naukri", link: "https://naukri.com/jobs/2" },
  { id: "j8", title: "Spring Boot Microservices Lead", company: "Wingtip", requiredYears: 6, requiredSkills: ["Java", "Spring Boot", "Docker", "Kubernetes"], platform: "LinkedIn", link: "https://linkedin.com/jobs/4" },
  { id: "j9", title: "MUI Design System Engineer", company: "Trey Research", requiredYears: 3, requiredSkills: ["React", "TypeScript", "Material-UI"], platform: "Wellfound", link: "https://wellfound.com/jobs/2" },
  { id: "j10", title: "GraphQL API Engineer", company: "Lucerne Publishing", requiredYears: 2, requiredSkills: ["Node.js", "GraphQL", "TypeScript"], platform: "Indeed", link: "https://indeed.com/jobs/2" },
];

export function computeMatchScore(
  job: Job,
  userSkills: { skill_name: string; years_experience: number }[],
): number {
  if (job.requiredSkills.length === 0) return 0;
  let hits = 0;
  let yearsBonus = 0;
  for (const s of job.requiredSkills) {
    const has = userSkills.find((u) => u.skill_name === s);
    if (has) {
      hits += 1;
      if (has.years_experience >= job.requiredYears) yearsBonus += 1;
    }
  }
  const skillPct = (hits / job.requiredSkills.length) * 80;
  const yearsPct = (yearsBonus / job.requiredSkills.length) * 20;
  return Math.round(skillPct + yearsPct);
}
