/** The longer story behind each project, shown from the departure board. Taken from the project READMEs. */
export const DETAILS: Record<string, { points: string[]; stack: string }> = {
  huddle: {
    points: [
      'Built as a team, for students to collaborate on academic work and form teams.',
      'The back end is a layered REST API, with SQLite for storage.',
    ],
    stack: 'Python · Flask · SQLite',
  },
  news: {
    points: [
      'Asks for a topic, language and article count, then fetches matching stories from NewsAPI.',
      'Saves each run to a timestamped JSON file, so earlier results are never overwritten.',
      'API keys stay in environment variables, and every step is logged.',
    ],
    stack: 'Python · NewsAPI',
  },
  raahat: {
    points: [
      'A fixed rule check looks for explicit crisis statements before any AI is called.',
      'Answers draw on clinical PDFs searched with FAISS, using a single model call.',
      'Available as a web chat, a terminal tool and a Telegram bot.',
    ],
    stack: 'FastAPI · FAISS · Groq · Supabase · React',
  },
  setu: {
    points: [
      'Each report gets a trust score out of 100. High scores are assigned automatically, doubtful ones wait for an admin.',
      'Matches one verified, available volunteer with the right skill within 50 km.',
      'Separate roles for the public, volunteers, NGOs and admins. A demo, not an emergency service.',
    ],
    stack: 'Python · PostgreSQL · Groq · Node.js',
  },
  rezolve: {
    points: [
      'Four agents work in turn: Scout, Investigator, Impact and Commander.',
      'They check the alert against sample databases of CVEs, company assets and response playbooks.',
      'The result is a one-page brief with the affected asset, the business risk and three actions.',
    ],
    stack: 'Python · Ollama · Groq',
  },
  crafty: {
    points: [
      'A catalogue with filtering, a persistent cart and guest or signed-in checkout.',
      'Razorpay payments with retries and clean-up of failed orders.',
      'Earlier guest orders are linked when the same email creates an account.',
    ],
    stack: 'Next.js · Tailwind · Supabase · Razorpay',
  },
  ideapad: {
    points: [
      'Controls power profile, battery limits, CPU boost, keyboard backlight and more.',
      'Every change is read back, and rolled back if it did not stick.',
      'Live graphs and battery-wear tracking. Early version, tested on one laptop.',
    ],
    stack: 'Rust · systemd · Linux kernel interfaces',
  },
};
