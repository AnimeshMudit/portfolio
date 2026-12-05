export interface ArchitectureStage {
  label: string;
  detail: string;
}

export interface InspectionCallout {
  id: string;
  x: number;
  y: number;
  label: string;
  detail: string;
}

export interface ProjectCaseStudy {
  id: string;
  index: string;
  tier: 'flagship' | 'additional';
  title: string;
  tagline: string;
  domain: string;
  image?: string;
  callouts: InspectionCallout[];
  tech: string[];
  metric?: string;
  context?: string;
  simulator?: 'raahat' | 'setu';
  problem: string;
  execution: string;
  highlights: string[];
  pipeline: ArchitectureStage[];
  repoUrl: string;
  liveUrl?: string;
}

export const PROJECTS: ProjectCaseStudy[] = [
  {
    id: 'rezolve',
    index: '01',
    tier: 'flagship',
    title: 'Rezolve',
    tagline: 'Decision Intelligence Platform — From Raw Security Alert to Action Plan',
    domain: 'Applied AI · Multi-Agent SOC',
    context: 'Team HACKQUEST',
    callouts: [],
    tech: [
      'Python',
      'FastAPI',
      'Pydantic',
      'Ollama (Gemma 3 / Llama 3.2)',
      'Groq (Llama 3.3 70B)',
      'Server-Sent Events',
      'React 19',
      'Tailwind CSS',
    ],
    problem:
      'Most AI security tools only summarize noisy alerts without identifying which corporate asset is affected or providing concrete incident response actions.',
    execution:
      'Built a local-first four-agent SOC pipeline (Scout → Investigator → Impact → Commander) backed by FastAPI SSE streaming, Pydantic schemas, background Ollama warm-up with Groq fallback, and deterministic lookups across CVE, asset inventory, and playbook stores.',
    highlights: [
      'Grounds every Decision Brief in cve_database.json (60 CVEs), asset_inventory.json (60 assets), and playbooks.json (50 response playbooks) rather than LLM memory.',
      'Pre-loads Llama 3.2 3B in the background while Scout and Investigator run on Gemma 3 1B, with automatic fallback to Groq Llama 3.3 70B and JSON retry enforcement.',
      'Streams real-time agent lifecycle events over FastAPI Server-Sent Events (/api/stream) to a three-column React 19 live SOC dashboard.',
    ],
    pipeline: [
      { label: 'Scout', detail: 'Gemma 3 1B extracts target, attacker IP, port, and action from raw alert' },
      { label: 'Investigator', detail: 'Gemma 3 1B diagnoses attack and cites matching CVE from cve_database.json' },
      { label: 'Impact', detail: 'Llama 3.2 3B maps event to corporate asset via asset_inventory.json' },
      { label: 'Commander', detail: 'Generates executive headline and 3 verbatim actions from playbooks.json' },
    ],
    repoUrl: 'https://github.com/Hack-Quest/Rezolve',
  },
  {
    id: 'raahat',
    index: '02',
    tier: 'flagship',
    title: 'RAAHAT',
    tagline: 'Emotionally Aligned Conversational AI (Hybrid RAG)',
    domain: 'Applied AI · Retrieval & Safety',
    image: '/assets/raahat_interface.webp',
    simulator: 'raahat',
    callouts: [
      {
        id: 'rh-safety',
        x: 72,
        y: 28,
        label: 'Deterministic Safety Gate',
        detail: 'Crisis detection and hyperbole filtering run outside the LLM so crisis responses use a backend-controlled Indian resource card.',
      },
      {
        id: 'rh-rag',
        x: 72,
        y: 56,
        label: 'FAISS Hybrid Retrieval',
        detail: 'Multi-query semantic + metadata search over curated CBT/ACT/DBT, WHO stress, and PFA material with deduplication.',
      },
      {
        id: 'rh-session',
        x: 34,
        y: 44,
        label: 'Shared Persistence',
        detail: 'Async FastAPI middleware maintains isolated sessions across Web, Telegram, and CLI backed by MongoDB & Supabase.',
      },
    ],
    tech: [
      'Python',
      'FastAPI',
      'Groq API',
      'Llama',
      'FAISS',
      'SentenceTransformers',
      'Supabase',
      'MongoDB',
      'Telegram',
      'Docker Compose',
    ],
    problem:
      'Supportive conversational systems cannot let an LLM act as the sole safety gate or invent helpline numbers, nor can dialogue collapse when upstream inference APIs rate-limit.',
    execution:
      'Separated deterministic crisis detection and hyperbole handling from generation, backed by a multi-tiered FAISS hybrid RAG pipeline, async FastAPI session isolation across MongoDB and Supabase, and an automatic circuit-breaker fallback to local Ollama models.',
    highlights: [
      'Explicitly designed as an emotionally supportive conversational AI — not therapy, diagnosis, or medical advice.',
      'Multi-query semantic and metadata-aware retrieval using normalized SentenceTransformers embeddings, keyword expansion, and deduplication.',
      'Centralized brain.py orchestration with shared persistence across Web, Telegram, and CLI clients via Docker Compose.',
    ],
    pipeline: [
      { label: 'Clients', detail: 'Web / Telegram / CLI' },
      { label: 'Safety Gate', detail: 'Deterministic crisis detection + hyperbole filter' },
      { label: 'Session Middleware', detail: 'Async FastAPI isolation (MongoDB + Supabase)' },
      { label: 'Hybrid Retrieval', detail: 'Normalized embeddings + FAISS search + dedup' },
      { label: 'Generation', detail: 'Groq LLM with Ollama circuit-breaker fallback' },
    ],
    repoUrl: 'https://github.com/AnimeshMudit/RAAHAT_TEST',
  },
  {
    id: 'setu',
    index: '03',
    tier: 'flagship',
    title: 'SETU',
    tagline: 'AI-Assisted Emergency Response & Geospatial Disaster Relief',
    domain: 'Geospatial Systems · Real-Time Dispatch',
    image: '/assets/setu_interface.webp',
    simulator: 'setu',
    context: 'Google Solution Challenge',
    callouts: [
      {
        id: 'st-map',
        x: 68,
        y: 48,
        label: 'Haversine + Radial Bounds',
        detail: 'Geospatial volunteer-matching algorithm prioritizes nearby field responders within critical survival timeframes.',
      },
      {
        id: 'st-sync',
        x: 32,
        y: 34,
        label: 'Optimistic Firestore Sync',
        detail: 'Firestore document streams with optimistic client updates preserve dispatch state under degraded field connectivity.',
      },
      {
        id: 'st-sev',
        x: 34,
        y: 72,
        label: 'Bounded AI Severity',
        detail: 'AI severity analysis acts as one signal inside a FastAPI-validated dispatch pipeline rather than the whole system.',
      },
    ],
    tech: ['FastAPI', 'Python', 'Firebase / Firestore', 'Geocoding / Maps APIs', 'AI Severity Analysis'],
    problem:
      'Active disaster scenarios require rapid incident intake, location-aware responder prioritization, and resilient dispatch tracking across degraded networks.',
    execution:
      'Architected FastAPI backend services where AI severity assessment informs deterministic geospatial matching (Haversine distance vectors + radial bounding queries) and real-time Firestore document streams with optimistic client sync.',
    highlights: [
      'Haversine distance vectors and radial bounding queries prioritize field responders within critical survival timeframes.',
      'Real-time Firestore client synchronization with optimistic state updates preserves dispatch tracking under degraded connectivity.',
      'Built for the Google Solution Challenge.',
    ],
    pipeline: [
      { label: 'Incident Intake', detail: 'Client → FastAPI validation & creation' },
      { label: 'Severity Signal', detail: 'AI-assisted severity prioritization' },
      { label: 'Geospatial Match', detail: 'Haversine vectors + radial bounding queries' },
      { label: 'Dispatch Sync', detail: 'Firestore streams + optimistic client sync' },
    ],
    repoUrl: 'https://github.com/Hack-Quest/Setu',
  },
  {
    id: 'crafty-mind',
    index: '04',
    tier: 'additional',
    title: 'Crafty Mind Studio',
    tagline: 'Full-Stack E-Commerce Platform',
    domain: 'Payments · Security-Hardened Commerce',
    image: '/assets/craftymind.webp',
    callouts: [
      {
        id: 'cm-store',
        x: 50,
        y: 38,
        label: 'Server-Authoritative Pricing',
        detail: 'Next.js server routes compute payable amounts and own all order/payment state transitions.',
      },
      {
        id: 'cm-pay',
        x: 78,
        y: 64,
        label: 'HMAC + Idempotent Webhooks',
        detail: 'Razorpay webhooks are HMAC-verified and reconciled idempotently to prevent duplicate charges.',
      },
      {
        id: 'cm-rls',
        x: 24,
        y: 66,
        label: 'Supabase RLS + Admin',
        detail: 'PostgreSQL row-level security, session-aware access control, analytics, and Resend email.',
      },
    ],
    tech: ['Next.js 15', 'React 19', 'Supabase / PostgreSQL', 'Razorpay', 'Resend', 'Tailwind CSS'],
    problem:
      'Commerce platforms break when browser clients control payable amounts, duplicate webhooks corrupt order state, or sensitive transitions lack server ownership.',
    execution:
      'Built an end-to-end storefront, checkout, admin console, analytics, and Resend email workflow where Next.js server routes calculate payable amounts, verify Razorpay HMAC webhooks, reconcile idempotently, and enforce Supabase PostgreSQL RLS.',
    highlights: [
      'Client can never determine the payable amount or finalize payment state.',
      'HMAC-verified webhooks and idempotent reconciliation prevent duplicate processing and inconsistent orders.',
      'PostgreSQL row-level security (RLS) and session-aware access control protect user and admin operations.',
    ],
    pipeline: [
      { label: 'Storefront', detail: 'Next.js 15 / React 19 UI' },
      { label: 'Server Authority', detail: 'Server-computed payable amount + order rules' },
      { label: 'Razorpay + HMAC', detail: 'Signed webhook verification' },
      { label: 'Reconciliation', detail: 'Idempotent order transition + Supabase RLS' },
      { label: 'Operations', detail: 'Admin console + analytics + Resend email' },
    ],
    repoUrl: 'https://github.com/AnimeshMudit/CraftyMinds',
    liveUrl: 'https://www.craftymindstudio.in/',
  },
  {
    id: 'huddle',
    index: '05',
    tier: 'additional',
    title: 'The Huddle',
    tagline: 'Academic Collaboration & Team-Formation Platform',
    domain: 'Relational Backend · MVC Architecture',
    metric: 'Sub-50ms API response latency',
    context: 'Sept–Oct 2025 Team Project',
    callouts: [],
    tech: ['Python', 'Flask', 'SQLite', 'SQLAlchemy ORM', 'RESTful API'],
    problem:
      'High-cardinality student team formation and skill discovery degrade without strict relational integrity, role-based access control, and index-backed pagination.',
    execution:
      'Engineered a clean layered MVC REST API with repository-pattern abstraction over a third-normal-form (3NF) relational schema with composite indices and foreign-key cascades.',
    highlights: [
      'Maintained sub-50ms API response latency via index-optimized query pipelines and endpoint pagination.',
      'Structured input validation and granular role-based access control across collaboration workflows.',
      'Collaborative team engineering project delivered Sept–Oct 2025.',
    ],
    pipeline: [
      { label: 'API Layer', detail: 'Flask REST + RBAC + structured input validation' },
      { label: 'Repository MVC', detail: 'Clean layered MVC + repository abstraction' },
      { label: '3NF Schema', detail: 'SQLite + SQLAlchemy composite indices & cascades' },
    ],
    repoUrl: 'https://github.com/animeshmudit',
  },
];
