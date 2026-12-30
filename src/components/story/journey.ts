export interface Chapter {
  id: string;
  /** short label on the timeline rail */
  mark: string;
  when: string;
  title: string;
  body: string;
  note?: string;
  links?: { label: string; href: string }[];
}

const GITHUB = 'https://github.com';

/** The B.Tech journey in date order; the camera makes one stop per entry */
export const CHAPTERS: Chapter[] = [
  {
    id: 'intro',
    mark: 'Start',
    when: 'B.Tech CSE · PSIT Kanpur · 2024–2028',
    title: 'Animesh Mudit',
    body: 'Aspiring AI engineer working on retrieval pipelines, backend services and full-stack applications. Scroll to follow the journey.',
    links: [
      { label: 'GITHUB', href: `${GITHUB}/AnimeshMudit` },
      { label: 'RESUME', href: '/animesh-mudit-resume.pdf' },
    ],
  },
  {
    id: 'childhood',
    mark: 'Roots',
    when: 'Before PSIT · Foundations',
    title: 'Where it started',
    body: 'My interest in computing began at home, working alongside my father as we opened up machines and installed memory and processors. That hands-on curiosity led me to computer science.',
  },
  {
    id: 'first-build',
    mark: '1st PC',
    when: 'Before PSIT · First build',
    title: 'From parts to a working system',
    body: 'I assembled a PC from the ground up, then installed Windows and set up its software. Seeing the complete machine run was deeply satisfying.',
  },
  {
    id: 'arrival',
    mark: '2024',
    when: '2024 · PSIT Kanpur',
    title: 'Finding a direction',
    body: 'I joined the Computer Science programme at PSIT Kanpur. The way forward was not obvious at first, so finding a direction became my first task.',
  },
  {
    id: 'footing',
    mark: '1st year',
    when: 'First year · Momentum',
    title: 'Learning by building',
    body: 'Well-chosen technical articles and hands-on projects gave me that direction, and building became the way I learn.',
  },
  {
    id: 'huddle',
    mark: '2025',
    when: 'Sept – Oct 2025 · First team',
    title: 'The Huddle',
    body: 'A team project for academic collaboration and forming teams. A layered Flask and SQLite REST API.',
  },
  {
    id: 'news',
    mark: 'Jan 26',
    when: 'January 2026 · First tool of my own',
    title: 'News Aggregator',
    body: 'A Python command-line tool that fetches, filters and saves news articles.',
    links: [{ label: 'CODE', href: `${GITHUB}/AnimeshMudit/News_Aggregator` }],
  },
  {
    id: 'raahat',
    mark: 'Mar 26',
    when: 'March 2026 · Into applied AI',
    title: 'RAAHAT',
    body: 'A mental-health support companion. A rule-based crisis check comes first, then retrieval over clinical PDFs.',
    note: 'Team project. Not ready for real patients.',
    links: [{ label: 'CODE', href: `${GITHUB}/AnimeshMudit/RAAHAT_TEST` }],
  },
  {
    id: 'setu',
    mark: 'Apr 26',
    when: 'April 2026 · Building for people in trouble',
    title: 'SETU',
    body: 'Scores how believable an emergency report is, then sends the nearest verified volunteer with the right skills.',
    note: 'Team demo project.',
    links: [{ label: 'CODE', href: `${GITHUB}/Hack-Quest/Setu` }],
  },
  {
    id: 'rezolve',
    mark: 'Jun 26',
    when: 'June 2026 · Agents',
    title: 'Rezolve',
    body: 'A raw security alert goes in, an action plan comes out. Each lantern is one agent: Scout, Investigator, Impact, Commander.',
    note: 'Team project. The same month I earned the IBM RAG and Agentic AI certificate.',
    links: [{ label: 'CODE', href: `${GITHUB}/Hack-Quest/Rezolve` }],
  },
  {
    id: 'crafty',
    mark: 'Jul 26',
    when: 'July – October 2026 · Something real, online',
    title: 'Crafty Mind Studio',
    body: 'A storefront for handcrafted art, with server-side order totals, Razorpay checkout and an admin console.',
    links: [
      { label: 'LIVE SITE', href: 'https://www.craftymindstudio.in/' },
      { label: 'CODE', href: `${GITHUB}/AnimeshMudit/CraftyMinds` },
    ],
  },
  {
    id: 'ideapad',
    mark: 'Dec 26',
    when: 'December 2026 · Down to the machine',
    title: 'IdeaPad Control',
    body: 'A control panel for Lenovo IdeaPad laptops on Linux, written in Rust: a window, a command line and a small root daemon.',
    note: 'Early version.',
    links: [{ label: 'CODE', href: `${GITHUB}/AnimeshMudit/ideapad-control` }],
  },
  {
    id: 'today',
    mark: 'Now',
    when: 'Today · What I carry',
    title: 'The toolkit',
    body: 'Python, FastAPI and SQL most of all. RAG with FAISS. Next.js and React for the front. Rust and Linux lately.',
    note: '130+ LeetCode problems solved in Python.',
    links: [{ label: 'GITHUB', href: `${GITHUB}/AnimeshMudit` }],
  },
  {
    id: 'horizon',
    mark: '2028',
    when: '2028 · Looking ahead',
    title: 'What comes next',
    body: 'I am seeking an AI engineering internship, with the goal of building a career as an AI engineer or in a closely related role.',
    links: [
      { label: 'EMAIL ME', href: 'mailto:mudit.animesh05@gmail.com' },
      { label: 'LINKEDIN', href: 'https://www.linkedin.com/in/animesh-mudit-9628a8343/' },
      { label: 'RESUME', href: '/animesh-mudit-resume.pdf' },
    ],
  },
];
