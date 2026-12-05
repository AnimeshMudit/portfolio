export interface SkillGroup {
  category: string;
  items: string[];
}

export interface EngineeringStrength {
  id: string;
  title: string;
  summary: string;
}

export interface PracticeArea {
  label: string;
  title: string;
  detail: string;
}

export const PROFILE = {
  name: 'Animesh Mudit',
  initials: 'AM',
  role: 'Backend Engineer & Systems Developer',
  subRole: 'Full-Stack Engineering · Applied AI & Distributed Systems',
  location: 'Kanpur, India',
  email: 'mudit.animesh05@gmail.com',
  githubUrl: 'https://github.com/animeshmudit',
  githubHandle: 'github.com/animeshmudit',
  linkedinUrl: 'https://www.linkedin.com/in/animesh-mudit-9628a8343/',
  linkedinHandle: 'linkedin.com/in/animesh-mudit-9628a8343',
  resumeUrl: '/animesh-mudit-resume.pdf',
  summary:
    'Computer Science undergraduate (B.Tech, PSIT, Kanpur; CGPA 7.59/10) building production-oriented full-stack and applied-AI systems. Strongest work sits at the intersection of backend engineering, application architecture, LLM orchestration, retrieval systems, databases, payments, and security — end-to-end from product requirements through persistence, integrations, and operational concerns.',
} as const;

export const EDUCATION = {
  degree: 'B.Tech — Computer Science & Engineering',
  institution: 'Pranveer Singh Institute of Technology (PSIT), Kanpur',
  period: '2024–2028',
  cgpa: '7.59 / 10',
  coursework: [
    'Data Structures & Algorithms',
    'Object-Oriented Analysis & Design',
    'Database Management Systems (DBMS)',
    'Operating Systems',
    'Computer Networks',
  ],
} as const;

export const CERTIFICATIONS = [
  { issuer: 'Infosys Springboard', title: 'HTML / CSS / Bootstrap' },
  { issuer: 'Infosys Springboard', title: 'Python' },
  { issuer: 'KnowledgeGate', title: 'Java' },
] as const;

export const STRENGTHS: EngineeringStrength[] = [
  {
    id: 'backend',
    title: 'Backend Ownership',
    summary: 'APIs, persistence, business rules, state transitions, and third-party integrations.',
  },
  {
    id: 'ai',
    title: 'Applied AI',
    summary: 'Retrieval, embeddings, multi-agent orchestration, memory, safety boundaries, fallbacks, and evaluation.',
  },
  {
    id: 'security',
    title: 'Security-Minded Development',
    summary: 'IDOR prevention, server-authoritative values, HMAC verification, idempotency, session management, and row-level security.',
  },
  {
    id: 'fullstack',
    title: 'Full-Stack Execution',
    summary: 'Frontend interaction through backend logic, database state, integrations, and deployment concerns.',
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: 'Languages',
    items: ['Python', 'C++', 'Java', 'JavaScript', 'TypeScript', 'SQL', 'Bash', 'HTML', 'CSS'],
  },
  {
    category: 'Backend & APIs',
    items: [
      'FastAPI',
      'Flask',
      'Streamlit',
      'Pydantic',
      'RESTful API design',
      'asyncio',
      'Authentication',
      'Server-side business logic',
    ],
  },
  {
    category: 'Frontend',
    items: ['React', 'Next.js', 'Vite', 'Tailwind CSS', 'Framer Motion', 'Three.js', 'WebGL'],
  },
  {
    category: 'Databases & Storage',
    items: [
      'PostgreSQL / Supabase',
      'MySQL',
      'SQLite',
      'MongoDB',
      'Firebase / Firestore',
      'Oracle Database 21c XE',
    ],
  },
  {
    category: 'AI Systems & Retrieval',
    items: [
      'RAG',
      'FAISS',
      'Hugging Face / SentenceTransformers',
      'Groq API (local fallback routing)',
      'Llama-based & Qwen2.5-Coder models',
      'Ollama',
      'LM Studio',
      'FastFlowLM',
      'Multi-agent pipelines',
      'Prompt orchestration',
    ],
  },
  {
    category: 'Engineering & Systems',
    items: [
      'Git / GitHub',
      'Docker & Docker Compose',
      'Pytest',
      'uv package manager',
      'Linux (CachyOS / Arch)',
      'Webhooks & Idempotency',
      'Row-Level Security (RLS)',
      'IDOR Prevention',
      'HMAC Verification',
    ],
  },
];

export const PRACTICE_AREAS: PracticeArea[] = [
  {
    label: 'Algorithms',
    title: 'C++ DSA Practice',
    detail: 'Continuous practice in C++ across LeetCode and HackerRank, focused on graph theory, dynamic programming, and tree traversal.',
  },
  {
    label: 'Systems',
    title: 'Linux (CachyOS / Arch)',
    detail: 'Dual-boot CachyOS power user — kernel customization, package orchestration via uv/Pacman, automated network tethering (gnirehtet), and terminal telemetry (btop, fastfetch).',
  },
  {
    label: 'Discipline',
    title: 'Engineering Practices',
    detail: 'Decoupled modular architectures, Git version control, semantic commit protocols, and automated environment isolation.',
  },
];
