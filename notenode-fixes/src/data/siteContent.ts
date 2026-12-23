/**
 * NoteNode: single source of truth for ALL site copy, rules and curriculum.
 * Edit text here. You should never need to touch UI code to change wording.
 * Rule: nothing in this file is invented. Anything marked "DEFAULT" is a
 * setting you can change; anything marked "TODO" still needs your real data.
 */

/* ───────────────────────────── Types ───────────────────────────── */
export type Role = "student" | "faculty" | "evaluator" | "admin";
export type CourseCategory = "core" | "lab" | "aec" | "noncredit" | "project";

export interface Course {
  id: string;            // url-safe slug, also used as the course tab key
  code: string;          // official course code
  name: string;
  credits: string;
  category: CourseCategory;
  modules: string[];     // module titles; empty for labs and non-module courses
  electiveGroup?: string; // students are allotted ONE course in a group
  preview?: boolean;     // true = name only, full details coming
}
export interface Semester {
  number: number;
  label: string;
  cycle?: string;
  status: "live" | "preview";
  note?: string;
  courses: Course[];
}
export interface Level { level: number; name: string; minXp: number }
export interface Badge { id: string; name: string; rule: string }

/* ───────────────────────────── Brand ───────────────────────────── */
export const brand = {
  name: "NoteNode",
  tagline: "Syncing Campus Knowledge",
  fullTitle: "NoteNode: Syncing Campus Knowledge",
  college: "BMS Institute of Technology and Management",
  collegeShort: "BMSIT&M",
  city: "Bengaluru",
  emailDomain: "bmsit.in",
  contactEmail: "notenode.bmsit@gmail.com",
  repoUrl: "#", // TODO: replace with your GitHub repo URL after code cleanup
  footerLine: "Built at BMSIT&M AIML · Open Source Demo",
};

/* ───────────────────────────── Copy ───────────────────────────── */
export const copy = {
  nav: { feed: "Feed", materials: "Materials", leaderboard: "Leaderboard", signIn: "Sign in", ask: "Ask a question" },

  landing: {
    chip: "Learn together, move forward",
    headline: { before: "Sync your ", emphasis: "syllabus", after: "." },
    body:
      "Pick up where your curiosity left off. Ask sharper questions, share what you know, and build your scholar path with people learning the same things.",
    primaryCta: "Browse questions",
    secondaryCta: "Sign in to post",
    // No stats, testimonials or counts here on purpose. Add real numbers later.
  },

  login: {
    eyebrow: "Welcome back",
    title: "Sign in to learn.",
    subtitle: "Your questions, saved materials, and scholar progress are ready.",
    google: "Continue with Google (@bmsit.in)",
    otp: "Email me a one-time code",
    password: "Use email and password",
    emailLabel: "Campus email",
    emailPlaceholder: "you@bmsit.in",
    passwordLabel: "Password",
    passwordPlaceholder: "Enter your password",
    forgot: "Forgot password?",
    submit: "Enter NoteNode",
    wrongDomain: "Please use your @bmsit.in campus email.",
    newHere: "Need an account?",
    createProfile: "Create your scholar profile",
    legal: "By continuing, you agree to your campus community guidelines and NoteNode’s terms.",
  },

  onboarding: {
    title: "Tell us where you are in college",
    subtitle:
      "This only personalises your profile and recommendations. You can still browse every course.",
    steps: ["Branch", "Section", "Semester", "Year"],
    sectionHelp: "Type your section exactly as your college lists it.",
    comingSoonBranches: "More BMSIT&M branches coming soon",
    electiveHelp: "Your Semester 2 engineering-science course (ESC-II) is either Electronics or Electrical. Pick yours.",
    finish: "Finish setup",
  },

  feed: {
    greeting: (name?: string) =>
      name ? `What are you struggling with today, ${name}?` : "What are you struggling with today?",
    searchPlaceholder: "Search questions, e.g. Dijkstra time complexity",
    allTab: "All",
    forYou: "For you",
    emptyCourse: "No questions here yet. Be the first to ask.",
    emptySearch: "No questions match your search.",
    loadError: "Couldn’t load questions. Check your connection and try again.",
  },

  question: {
    answers: (n: number) => (n === 1 ? "1 answer" : `${n} answers`),
    openLabel: "Open: needs an answer",
    addVisualAnswer: "Add a visual answer",
    postAnswer: "Post answer",
    markHelpful: "Mark as helpful",
    signInToPost: "Sign in with your @bmsit.in email to post.",
    minAnswerHint: (n: number) => `Answers need at least ${n} characters or an image.`,
  },

  verification: {
    stampLabel: "Professor Verified",
    demoStampLabel: "Evaluator verified (demo)", // shown for stamps issued by the demo evaluator account
    seedLabel: "Team seed",
    helpfulLabel: "Accepted by asker",
  },

  materials: {
    title: "Study materials",
    subtitle: "Official VTU syllabus PDFs and our team’s own handwritten lab derivation sheets.",
    empty: "No materials uploaded yet.", // TODO: upload real PDFs in Phase 4
  },

  footer: {
    terms: "Terms",
    privacy: "Privacy",
    legalPlaceholder: "Terms and privacy text will be added soon.", // TODO: supply your own text
  },

  evaluator: {
    title: "Evaluator dashboard",
    queue: "Unverified queue",
    stamp: "Stamp",
    note: "Add note",
    flag: "Flag",
    emptyQueue: "Nothing waiting for review.",
  },
};

/* ───────────────────────────── Game rules ───────────────────────────── */
export const xpRules = {
  ask: 0,
  answer: 15,
  upvote: 5,
  verified: 50,
  dailyCapStandardAnswers: 150, // max XP per day from standard answers
  minAnswerChars: 40,           // DEFAULT: change if you like. Answers shorter than this need an image
};

export const levels: Level[] = [
  { level: 1, name: "Campus Novice", minXp: 0 },
  { level: 2, name: "Curious Learner", minXp: 100 },
  { level: 3, name: "Doubt Resolver", minXp: 250 },
  { level: 4, name: "Problem Solver", minXp: 450 },
  { level: 5, name: "Peer Mentor", minXp: 750 },
  { level: 6, name: "Campus Scholar", minXp: 1200 },
];

export const badges: Badge[] = [
  { id: "streak-7", name: "7-Day Study Streak", rule: "Contribute on seven days in a row." }, // TODO: confirm what counts as a contribution
  { id: "night-owl", name: "Night Owl", rule: "Post an answer between 11:00 PM and 4:00 AM IST." },
  { id: "first-responder", name: "First Responder", rule: "Post the first valid answer within 15 minutes of a question." },
  { id: "verified-mentor", name: "Verified Mentor", rule: "Earn 3 Professor Verified gold stamps." },
];

export const uploadLimits = {
  clipMaxMB: 15,
  clipMaxSeconds: 30,
  imageMaxMB: 5,
  imageTypes: ["image/png", "image/jpeg", "image/webp"], // DEFAULT
  clipTypes: ["video/mp4", "video/webm"],                // DEFAULT
  avatarMaxMB: 2,                                        // DEFAULT: profile pictures
};

/* ───────────────────────────── Branches ───────────────────────────── */
export const branches = [
  { id: "aiml", short: "AIML", name: "Artificial Intelligence and Machine Learning", status: "live" as const },
  { id: "cse", short: "CSE", name: "Computer Science and Engineering", status: "soon" as const },
  { id: "ise", short: "ISE", name: "Information Science and Engineering", status: "soon" as const },
  { id: "ece", short: "ECE", name: "Electronics and Communication Engineering", status: "soon" as const },
];

export const years = [1, 2, 3, 4];
export const semesterNumbers = [1, 2, 3, 4, 5, 6, 7, 8];

/* ───────────────── Curriculum: AIML, VTU Autonomous 2025 Scheme ───────────────── */
export const curriculum: { branchId: string; scheme: string; semesters: Semester[] } = {
  branchId: "aiml",
  scheme: "2025 Scheme (VTU Autonomous)",
  semesters: [
    {
      number: 1,
      label: "Semester 1",
      cycle: "Physics Cycle",
      status: "live",
      courses: [
        {
          id: "calculus-linear-algebra", code: "1BMATCS101", name: "Calculus & Linear Algebra", credits: "4", category: "core",
          modules: [
            "Multivariate Calculus",
            "Vector Calculus",
            "Solution of System of Linear Equations, Eigenvalues & Eigenvectors",
            "Vector Space",
            "Linear Transformations",
          ],
        },
        {
          id: "quantum-computing-physics", code: "1BPHYCS102", name: "Physics of Quantum Computing and Applications", credits: "4", category: "core",
          modules: [
            "Elements of Quantum Mechanics",
            "Quantum Computing",
            "Quantum Gates and Circuits",
            "Superconductivity",
            "Semiconductors and Photonics",
          ],
        },
        {
          id: "caed", code: "1BCEDCS103", name: "Computer Aided Engineering Drawing (CAED)", credits: "3", category: "core",
          modules: [
            "Introduction, Projections of Points & Straight Lines",
            "Projections of Plane Surfaces",
            "Projections of Solids",
            "Isometric Projection & Development of Lateral Surfaces",
            "2D Sketching (CIE Only)",
          ],
        },
        {
          id: "intro-mechanical", code: "1BESC104D", name: "Introduction to Mechanical Engineering (ESC-I)", credits: "3", category: "core",
          modules: [
            "Energy Conversion, Drones, Refrigeration & Air Conditioning",
            "Industrial Automation & Robotics",
            "Metal Joining & Power Transmission",
            "IC Engines, EV & HEV",
            "Lathe, CNC & Additive Manufacturing",
          ],
        },
        {
          id: "programming-in-c", code: "1BPIC105", name: "Programming in C (PSC)", credits: "3", category: "core",
          modules: [
            "Basics of Programming & Introduction to C",
            "Operators, Selection & Loops",
            "Functions & Recursion",
            "Arrays & Strings",
            "Pointers, Structures & Unions",
          ],
        },
        { id: "c-lab", code: "1BPICL106", name: "C Programming Laboratory", credits: "1", category: "lab", modules: [] },
        { id: "idt", code: "1BIDTL108", name: "Innovation & Design Thinking", credits: "1", category: "lab", modules: [] },
        { id: "kannada", code: "1BBK109 / 1BSK109", name: "Balake Kannada / Samskrutika Kannada", credits: "1", category: "aec", modules: [] },
        { id: "soft-skills", code: "1BSS107", name: "Soft Skills", credits: "0 (NCMC)", category: "noncredit", modules: [] },
        { id: "career-readiness", code: "1BCRC110", name: "Career Readiness Class", credits: "0", category: "noncredit", modules: [] },
      ],
    },
    {
      number: 2,
      label: "Semester 2",
      cycle: "Chemistry Cycle",
      status: "live",
      note: "You are allotted one ESC-II subject: Electronics or Electrical.",
      courses: [
        {
          id: "ode-numerical-methods", code: "1BMATCS201", name: "Ordinary Differential Equations and Numerical Methods", credits: "4", category: "core",
          modules: [
            "Ordinary Differential Equations of First Order",
            "Ordinary Differential Equations of Higher Order",
            "Numerical Solutions for System of Linear Equations",
            "Numerical Solution of Ordinary Differential Equations",
            "Interpolation & Numerical Integration",
          ],
        },
        {
          id: "chemistry-smart-materials", code: "1BCHECS202", name: "Chemistry of Smart Materials and Devices", credits: "4", category: "core",
          modules: [
            "Electrochemical Advances in Sensing Devices",
            "Sustainable Energy Systems",
            "Corrosion Mitigation & Engineering Applications",
            "Smart Materials & Polymers for Devices",
            "Water Chemistry and Analytical Techniques",
          ],
        },
        {
          id: "intro-ai", code: "1BAI203", name: "Introduction to AI and Applications", credits: "3", category: "core",
          modules: [
            "Foundations of AI & Intelligent Agents",
            "AI Ethics & Society",
            "Machine Learning Basics & Techniques",
            "Prompt Engineering and Generative AI",
            "Real-World AI Applications & Case Studies",
          ],
        },
        {
          id: "python-programming", code: "1BPLC205B", name: "Python Programming (PLC)", credits: "3", category: "core",
          modules: [
            "Python Basics, Iteration & Functions",
            "Strings, Tuples & Lists",
            "Dictionaries, NumPy & File Handling",
            "Modules, Namespaces & Object-Oriented Programming Basics",
            "Inheritance, Polymorphism & Exception Handling",
          ],
        },
        {
          id: "esc2-electronics", code: "1BESC204B", name: "Introduction to Electronics Engineering (ESC-II)", credits: "3", category: "core", electiveGroup: "ESC-II",
          modules: [
            "Power Supplies & Amplifiers",
            "Oscillators & Operational Amplifiers",
            "Analog & Digital Communication Schemes",
            "Embedded Systems",
            "Boolean Algebra and Logic Circuits",
          ],
        },
        {
          id: "esc2-electrical", code: "1BESC204C", name: "Introduction to Electrical Engineering (ESC-II)", credits: "3", category: "core", electiveGroup: "ESC-II",
          modules: [
            "Power Generation & DC Circuits",
            "Single-Phase & Three-Phase AC Circuits",
            "DC Generators & DC Motors",
            "Transformers & Three-Phase Induction Motors",
            "Domestic Wiring, Electricity Bill & Safety Measures",
          ],
        },
        { id: "professional-english", code: "1BPECL206", name: "Professional English Communication", credits: "1", category: "aec", modules: [] },
        { id: "constitution-ethics", code: "1BIC207", name: "Indian Constitution and Engineering Ethics", credits: "1", category: "aec", modules: [] },
        { id: "interdisciplinary-project", code: "1BPRJ208", name: "Interdisciplinary Project", credits: "1–2", category: "project", modules: [] },
      ],
    },
    {
      number: 3,
      label: "Semester 3 (preview)",
      status: "preview",
      note: "Only the subjects used by our starter questions are listed. The full Semester 3 list is coming soon.",
      courses: [
        // TODO: confirm these codes against your 2025-scheme Semester 3 list
        { id: "data-structures", code: "BCS304", name: "Data Structures & Applications", credits: "", category: "core", modules: [], preview: true },
        { id: "maths-for-cs", code: "BCS301", name: "Mathematics for Computer Science", credits: "", category: "core", modules: [], preview: true },
        { id: "operating-systems", code: "BCS303", name: "Operating Systems", credits: "", category: "core", modules: [], preview: true },
      ],
    },
  ],
};

/** Flat list of every course (used for the feed's course tabs). */
export const allCourses: Course[] = curriculum.semesters.flatMap((s) => s.courses);

/* ───────────────────────────── Page copy (all pages) ───────────────────────────── */
export const pageCopy = {
  common: {
    loading: "Loading…", retry: "Try again", save: "Save changes", saving: "Saving…", cancel: "Cancel", back: "Back",
    genericError: "Something went wrong. Please try again.",
    setupTitle: "Almost there",
    setupBody: "The site can’t reach its database yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (see .env.example) and reload.",
    notFoundTitle: "Page not found", notFoundBody: "That page doesn’t exist.", goFeed: "Go to the feed",
    profile: "Profile", you: "You",
  },
  landing: {
    stepsTitle: "How NoteNode works",
    steps: [
      { title: "Ask", body: "Pick your course and module, then ask. Asking costs no XP, so questions stay honest." },
      { title: "Answer", body: `Answer with text, an image, a diagram or a clip under ${uploadLimits.clipMaxSeconds} seconds. Earn +${xpRules.answer} XP.` },
      { title: "Get verified", body: `Faculty and lab TAs can add a gold stamp to the best answers. Verified answers earn +${xpRules.verified} XP.` },
      { title: "Level up", body: `Every upvote earns +${xpRules.upvote} XP. Climb from Campus Novice to Campus Scholar.` },
    ],
    openTitle: "Waiting for an answer",
    openEmpty: "Every question has an answer right now.",
    levelsTitle: "Your scholar path",
  },
  auth: {
    tabCode: "Email code", tabPassword: "Password",
    sendCode: "Send code", codeLabel: "6-digit code", codeSent: (e: string) => `We sent a code to ${e}.`,
    verify: "Verify and enter", changeEmail: "Use a different email",
    nameLabel: "Your full name", nameHelp: "Use your real name. It shows on your questions and answers.",
    signUp: "Create account", haveAccount: "Already have an account?", signInLink: "Sign in",
    confirmEmail: "Account created. Check your email to confirm it, then sign in.",
    badCredentials: "That email and password don’t match.",
    domainDbError: "We couldn’t create that account. Use your @bmsit.in email.",
    redirecting: "Signing you in…", callbackFailed: "Sign-in didn’t finish. Please try again.",
    passwordHelp: "At least 8 characters.",
  },
  onboarding: {
    prompts: ["Which branch are you in?", "Which section?", "Which semester?", "Which year?", "A couple of optional details"],
    soon: "Soon", next: "Next", back: "Back",
    semesterLabel: (n: number) => `Semester ${n}`, yearLabel: (n: number) => `Year ${n}`,
    usnLabel: "USN (optional)",
    usnHelp: "Only you and NoteNode admins can see this. It never appears on your public profile.",
    escLabel: "Your ESC-II course (Semester 2)", escNone: "Not sure yet",
  },
  feed: {
    allSemesters: "All semesters", forYouTitle: "For you",
    forYouSub: (sem: number) => `Semester ${sem} courses`,
    openTitle: "Waiting for an answer", openEmpty: "No unanswered questions right now.",
    weekTitle: "This week", viewBoard: "View leaderboard",
  },
  question: {
    notFound: "We couldn’t find that question.", noAnswers: "No answers yet. Yours could be the first.",
    answersTitle: (n: number) => (n === 1 ? "1 answer" : `${n} answers`),
    yourAnswer: "Your answer", answerPlaceholder: "Explain your thinking…",
    addImage: "Add image", addClip: "Add clip", remove: "Remove", posting: "Posting…",
    tooBigImage: (mb: number) => `Images must be under ${mb} MB.`,
    tooBigClip: (mb: number) => `Clips must be under ${mb} MB.`,
    clipTooLong: (s: number) => `Clips must be shorter than ${s} seconds.`,
    badType: "That file type isn’t allowed.", maxFiles: "You can attach up to 3 files.",
    clipUnreadable: "We couldn’t read that clip.",
    upvote: "Upvote", upvoted: "Upvoted", accept: "Mark as helpful", accepted: "Accepted by asker",
    report: "Report", reportReason: "Why are you reporting this?", reportSend: "Send report",
    reportThanks: "Thanks. An admin will review it.", facultyNote: "Faculty note",
    xpEarned: (n: number) => `+${n} XP`, levelUp: (name: string) => `Level up: ${name}`,
    answerPosted: "Answer posted.", voted: "Upvoted.", acceptedToast: "Marked as helpful.",
  },
  ask: {
    title: "Ask a question", sub: "Asking costs no XP. Clear questions get better answers.",
    course: "Course", module: "Module (optional)", moduleN: (n: number) => `Module ${n}`, noModule: "Not sure",
    titleLabel: "Your question", titleHelp: "10 to 300 characters.",
    bodyLabel: "More detail (optional)", post: "Post question", posting: "Posting…",
  },
  materials: {
    addTitle: "Add material (admins)", titleLabel: "Title", kind: "Type",
    kindSyllabus: "Syllabus", kindLab: "Lab sheet", anyCourse: "Not tied to a course",
    file: "File", upload: "Upload", uploading: "Uploading…", uploaded: "Material added.", open: "Open",
  },
  leaderboard: {
    title: "Leaderboard", week: "This week", all: "All time",
    empty: "No XP earned yet. Be the first.", xp: "XP",
  },
  profile: {
    notFound: "We couldn’t find that profile.", edit: "Edit profile", signOut: "Sign out",
    questions: "Questions asked", answers: "Answers posted", verified: "Verified answers",
    badges: "Badges", locked: "Locked", recent: "Recent contributions", noneYet: "Nothing yet.",
    nameLabel: "Display name", bioLabel: "Bio", avatarLabel: "Profile picture", saved: "Profile updated.",
    asked: "Asked", answered: "Answered",
    roleLabels: { student: "Student", faculty: "Faculty", evaluator: "Evaluator", admin: "Admin" } as Record<Role, string>,
    toNext: (xp: number, name: string) => `${xp} XP to ${name}`, maxLevel: "Top level reached",
    demoAccount: "Demo account", signedOut: "Signed out.",
  },
  evaluator: { stub: "The evaluator dashboard arrives in the next step." },
  shell: {
    skip: "Skip to content", mainNav: "Main", searchLabel: "Search questions",
    streakDays: (n: number) => (n === 1 ? "1-day streak" : `${n}-day streak`),
    levelTitle: (lvl: number, name: string, xp: number) => `Level ${lvl}: ${name} · ${xp} XP`,
    close: "close", open: "open", navProfile: "Profile",
  },
  kinetic: {
    fxOn: "Kinetic FX: ON", fxOff: "Kinetic FX: OFF",
    fxHint: "Turn motion effects on or off",
    fxSystem: "Your system is set to reduce motion, so effects stay off.",
  },
  lab: {
    title: "Kinetic lab", sub: "A preview of the new building blocks. This page is removed before launch.",
    spot: "Spotlight card", spotBody: "Move your cursor across this card. The glow, border beam, lift and tilt follow it.",
    glass: "Liquid glass search", dock: "Sliding lens dock", magnetic: "Magnetic buttons",
    flap: "Split-flap keyword", flapPrefix: "Stuck on", keys: "Keycaps", exploded: "Exploded card",
    noQuestion: "No question to show yet.", searchEmpty: "No questions match.",
  },
};

/** Words for the split-flap hero keyword. They come from real course names in the curriculum above. */
export const heroKeywords = ["Calculus", "Quantum", "Programming", "Python", "Chemistry", "Electronics"];

/* ───── Homepage preview copy ───── */
export const home = {
  eyebrow: "BMSIT&M · Campus Q&A",
  intro: "Campus-only Q&A and verified study notes built for engineering exams—no generic internet noise.",
  mapHint: "Your courses, connected. Tap one to open its questions.",
  short: {
    "calculus-linear-algebra": "Calculus", "quantum-computing-physics": "Quantum", caed: "CAED", "intro-mechanical": "Mechanical",
    "programming-in-c": "C", "ode-numerical-methods": "ODE", "chemistry-smart-materials": "Chemistry", "intro-ai": "AI",
    "python-programming": "Python", "esc2-electronics": "Electronics", "esc2-electrical": "Electrical",
    "data-structures": "Data Structures", "maths-for-cs": "Maths for CS", "operating-systems": "OS",
  } as Record<string, string>,
  storyEyebrow: "How NoteNode works",
  steps: [
    ["Ask", "Post doubts tagged by course and module with zero friction.", "0 XP", "Cost to ask any syllabus question"],
    ["Answer", "Upload clear handwritten derivations, diagrams, or concise explanations.", `+${xpRules.answer} XP`, "For your first answer to a classmate"],
    ["Get verified", "Professors and lab TAs stamp accurate answers with a gold verification badge.", `+${xpRules.verified} XP`, "Earned for every faculty-verified answer"],
    ["Level up", "Earn XP, unlock scholar ranks, and climb the campus leaderboard before internals.", `+${xpRules.upvote} XP`, "For every upvote"],
  ],
  waiting: "Waiting for a faculty stamp",
  fallback: {
    course: "Data Structures & Applications · Module 2",
    question: "In a circular queue implemented using an array of size N, why do we sacrifice one slot ((rear + 1) % N == front) instead of using the entire array capacity?",
    answer: "Leaving one slot empty guarantees front == rear strictly means empty, while (rear + 1) % N == front strictly means full.",
  },
};
