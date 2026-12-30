/**
 * How each project is put together, shown during the ride away from its stop. Read from the project
 * code (The Huddle: from its summary). Layers are drawn top to bottom; `link` is what passes into one.
 */
export interface Layer {
  label: string;
  link?: string;
  /** `aside` marks a part that is outside the main path */
  nodes: { name: string; detail: string; aside?: boolean }[];
}

export interface Architecture {
  id: string;
  title: string;
  /** The decision that shaped it, in plain words */
  why: string;
  stack: string[];
  layers: Layer[];
}

export const ARCHITECTURE: Architecture[] = [
  {
    id: 'huddle',
    title: 'The Huddle',
    why: 'A repository layer keeps database code out of the request handlers, so each part can change on its own.',
    stack: ['Python', 'Flask', 'SQLAlchemy', 'SQLite'],
    layers: [
      { label: 'API', nodes: [{ name: 'Flask REST API', detail: 'input validation · role-based access' }] },
      { label: 'Domain', link: 'validated requests', nodes: [{ name: 'Repository layer', detail: 'queries and pagination' }] },
      { label: 'Data', link: 'SQLAlchemy ORM', nodes: [{ name: 'SQLite', detail: 'normalised schema · indexes · cascades' }] },
    ],
  },
  {
    id: 'news',
    title: 'News Aggregator',
    why: 'The API key stays in the environment, and each run writes its own file, so nothing is overwritten.',
    stack: ['Python', 'requests', 'NewsAPI'],
    layers: [
      { label: 'Input', nodes: [{ name: 'Command line', detail: 'topic · language · 1 to 100 articles' }] },
      { label: 'Client', link: 'query', nodes: [{ name: 'NewsClient', detail: 'builds the request, handles failures' }] },
      { label: 'Service', link: 'GET /v2/everything', nodes: [{ name: 'NewsAPI', detail: 'sorted by popularity', aside: true }] },
      { label: 'Output', link: 'title · source · link', nodes: [{ name: 'JSON file', detail: 'timestamped, one per run' }] },
    ],
  },
  {
    id: 'raahat',
    title: 'RAAHAT',
    why: 'Safety does not depend on the model: fixed rules catch explicit crisis wording before any AI is called.',
    stack: ['FastAPI', 'React', 'FAISS', 'Groq', 'Supabase'],
    layers: [
      {
        label: 'Interfaces',
        nodes: [
          { name: 'React web', detail: 'signed-in patients' },
          { name: 'Telegram bot', detail: 'chat' },
          { name: 'CLI', detail: 'terminal' },
        ],
      },
      {
        label: 'Safety',
        link: 'one shared chat pipeline',
        nodes: [
          { name: 'Crisis check', detail: 'pattern rules, runs first' },
          { name: 'Helpline card', detail: 'if it matches: no AI', aside: true },
        ],
      },
      {
        label: 'Answer',
        link: 'otherwise',
        nodes: [
          { name: 'FAISS retrieval', detail: 'MiniLM embeddings · top 4' },
          { name: 'One Groq call', detail: 'gpt-oss-120b · last 10 messages' },
        ],
      },
      { label: 'Data', link: 'web chat history', nodes: [{ name: 'Supabase Postgres', detail: 'row-level security decides who can read' }] },
    ],
  },
  {
    id: 'setu',
    title: 'SETU',
    why: 'AI only informs the score. Doubtful reports wait for a person, and every score keeps its reasons.',
    stack: ['FastAPI', 'React', 'PostgreSQL', 'Groq', 'Telegram'],
    layers: [
      {
        label: 'Intake',
        nodes: [
          { name: 'Web report', detail: 'React form' },
          { name: 'Google Forms', detail: 'webhook · shared secret · rate limit' },
        ],
      },
      {
        label: 'Trust score',
        link: 'FastAPI, address geocoded',
        nodes: [
          { name: 'Rule checks', detail: 'format and details' },
          { name: 'Groq reading', detail: 'is the text consistent?' },
          { name: 'Corroboration', detail: 'reports within 1.5 km' },
        ],
      },
      {
        label: 'Triage',
        link: 'score out of 100',
        nodes: [
          { name: 'Above 75', detail: 'auto-dispatch' },
          { name: '31 to 75', detail: 'admin review' },
          { name: '30 or less', detail: 'rejected', aside: true },
        ],
      },
      { label: 'Dispatch', link: 'approved', nodes: [{ name: 'Volunteer matching', detail: 'verified · free · skilled · within 50 km' }] },
    ],
  },
  {
    id: 'rezolve',
    title: 'Rezolve',
    why: 'Each agent looks facts up in a database instead of recalling them. Local models run first, with Groq as fallback.',
    stack: ['FastAPI', 'React', 'Ollama', 'Groq'],
    layers: [
      { label: 'Interface', nodes: [{ name: 'React dashboard', detail: 'shows each agent as it finishes' }] },
      { label: 'API', link: 'server-sent events', nodes: [{ name: 'FastAPI /api/stream', detail: 'runs the agents in turn' }] },
      {
        label: 'Agents',
        link: 'raw alert',
        nodes: [
          { name: 'Scout', detail: 'extracts facts' },
          { name: 'Investigator', detail: 'diagnoses' },
          { name: 'Impact', detail: 'business risk' },
          { name: 'Commander', detail: 'three actions' },
        ],
      },
      {
        label: 'Knowledge',
        link: 'lookups',
        nodes: [
          { name: 'CVEs', detail: 'known flaws' },
          { name: 'Assets', detail: 'company inventory' },
          { name: 'Playbooks', detail: 'responses' },
        ],
      },
    ],
  },
  {
    id: 'crafty',
    title: 'Crafty Mind Studio',
    why: 'The browser and Razorpay can both confirm a payment. Both run the same repeat-safe step, so it counts once.',
    stack: ['Next.js', 'Supabase', 'Razorpay'],
    layers: [
      { label: 'Storefront', nodes: [{ name: 'Next.js shop', detail: 'saved cart · guest or signed-in checkout' }] },
      { label: 'Order', link: 'create-order route', nodes: [{ name: 'Razorpay order', detail: 'amount in paise · ID saved to Supabase' }] },
      {
        label: 'Confirm',
        link: 'customer pays',
        nodes: [
          { name: 'Verify route', detail: 'HMAC-SHA256 signature' },
          { name: 'Webhook', detail: 'signed · duplicates ignored' },
        ],
      },
      { label: 'Data', link: 'reconcile', nodes: [{ name: 'Supabase orders', detail: 'marked paid only if not already paid' }] },
    ],
  },
  {
    id: 'ideapad',
    title: 'IdeaPad Control',
    why: 'Only a small sandboxed daemon runs as root. Every change needs approval and is checked after writing.',
    stack: ['Rust', 'iced', 'D-Bus', 'polkit', 'systemd'],
    layers: [
      {
        label: 'User space',
        nodes: [
          { name: 'Desktop app', detail: 'iced GUI' },
          { name: 'CLI', detail: 'terminal' },
        ],
      },
      {
        label: 'Privileged',
        link: 'D-Bus system bus',
        nodes: [
          { name: 'Root daemon', detail: 'systemd sandbox' },
          { name: 'polkit', detail: 'admin approval, fails closed' },
        ],
      },
      { label: 'Core', link: 'approved writes', nodes: [{ name: 'Safe write', detail: 'read → write → read back → roll back' }] },
      {
        label: 'System',
        link: 'standard interfaces',
        nodes: [
          { name: 'Kernel sysfs', detail: 'battery, CPU, keyboard' },
          { name: 'power-profiles-daemon', detail: 'power mode' },
        ],
      },
    ],
  },
];
