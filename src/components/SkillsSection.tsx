import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { SakuraBranchInk } from './SumiArtwork';

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

interface OrbitalCraftNode {
  id: string;
  index: string;
  label: string;
  positionClass: string;
  angleDeg: number;
  heading: string;
  summary: string;
  primaryTools: string[];
  supportingContext: string[];
  practiceNote: string;
}

const CRAFT_NODES: OrbitalCraftNode[] = [
  {
    id: 'cpp-dsa',
    index: '01',
    label: 'C++ / DSA',
    positionClass: 'orbital-node-top',
    angleDeg: 0,
    heading: 'Algorithmic Rigor & Systems Foundations',
    summary:
      'Continuous problem-solving in C++ across LeetCode and HackerRank paired with core undergraduate systems coursework in Data Structures, OOP, DBMS, Operating Systems, and Computer Networks.',
    primaryTools: ['C++', 'Java', 'Graph Theory', 'Dynamic Programming', 'Tree Traversal'],
    supportingContext: [
      'Data Structures & Algorithms',
      'Object-Oriented Analysis & Design',
      'Database Management Systems (DBMS)',
      'Operating Systems & Networks',
    ],
    practiceNote:
      'Applied daily to reason about time/space complexity, relational indexing, and deterministic boundary checks.',
  },
  {
    id: 'python-fastapi',
    index: '02',
    label: 'Python / FastAPI',
    positionClass: 'orbital-node-right',
    angleDeg: 90,
    heading: 'Backend Ownership, APIs & Persistence',
    summary:
      'Designing server-authoritative REST APIs, async middleware, strict Pydantic data contracts, and relational or document persistence layers with explicit security controls.',
    primaryTools: ['Python', 'FastAPI', 'Flask', 'Pydantic', 'asyncio', 'SQLAlchemy ORM'],
    supportingContext: [
      'PostgreSQL / Supabase (RLS)',
      'MongoDB',
      'SQLite (3NF)',
      'Firebase / Firestore',
      'MySQL & Oracle 21c XE',
    ],
    practiceNote:
      'Focuses on IDOR prevention, HMAC webhook verification, idempotent reconciliation, and zero client-trusted state.',
  },
  {
    id: 'react-ts',
    index: '03',
    label: 'React / TypeScript',
    positionClass: 'orbital-node-bottom',
    angleDeg: 180,
    heading: 'Full-Stack Interfaces & Interactive Rendering',
    summary:
      'Building type-safe React and Next.js interfaces from storefronts and real-time dispatch dashboards to GPU-composited motion systems and Three.js / WebGL shaders.',
    primaryTools: ['TypeScript', 'React 19', 'Next.js 15', 'Vite', 'Tailwind CSS'],
    supportingContext: ['Framer Motion', 'Three.js', 'WebGL', 'HTML / CSS', 'JavaScript'],
    practiceNote:
      'Pairs clean component contracts with server-backed routes, accessible keyboard navigation, and 60 FPS visual restraint.',
  },
  {
    id: 'linux-llms',
    index: '04',
    label: 'Linux / Local LLMs',
    positionClass: 'orbital-node-left',
    angleDeg: 270,
    heading: 'Applied AI Pipelines & Systems Tooling',
    summary:
      'Running local-first multi-agent pipelines, hybrid FAISS retrieval, and circuit-breaker inference routing on a tuned CachyOS / Arch Linux workstation.',
    primaryTools: [
      'Ollama / FastFlowLM / LM Studio',
      'FAISS & SentenceTransformers',
      'Qwen2.5-Coder 7B & Llama',
      'Groq API Fallback',
    ],
    supportingContext: [
      'Linux (CachyOS / Arch)',
      'Docker & Docker Compose',
      'Pytest & uv',
      'Git / GitHub & Bash',
    ],
    practiceNote:
      'Combines local quantized inference and deterministic safety gates with reproducible container orchestration.',
  },
];

export const SkillsSection: React.FC = () => {
  const reduced = !!useReducedMotion();
  const [selectedId, setSelectedId] = useState<string>('python-fastapi');

  const activeNode = CRAFT_NODES.find(n => n.id === selectedId) ?? CRAFT_NODES[0];

  return (
    <section id="skills" className="skills-sakura-section">
      <SakuraBranchInk />

      <div className="wrap skills-foreground">
        <motion.div
          className="section-intro-row"
          initial={reduced ? false : { opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: reduced ? 0.01 : 0.7, ease: EDITORIAL_EASE }}
        >
          <div>
            <span className="mono-tag">02 // Craft &amp; Capabilities</span>
            <h2 className="editorial-h2" style={{ marginTop: '10px' }}>
              Orbital stack &amp; discipline.
            </h2>
          </div>

          <p className="editorial-lead" style={{ maxWidth: '46ch' }}>
            Select a domain node around the concentric ring to inspect the languages, frameworks,
            databases, and systems practices behind each project.
          </p>
        </motion.div>

        <motion.div
          className="section-hairline section-hairline-sakura"
          initial={reduced ? false : { scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: reduced ? 0.01 : 0.7, ease: EDITORIAL_EASE, delay: reduced ? 0 : 0.08 }}
        />

        <div className="skills-orbital-layout">
          {/* Desktop / Tablet Interactive Concentric Orbital Diagram */}
          <div className="orbital-stage" role="tablist" aria-label="Engineering craft domains">
            {/* Outer orbital ring — continuous 24s clockwise rotation */}
            <svg
              className="orbital-svg-rings orbital-rings-cw"
              viewBox="0 0 440 440"
              fill="none"
              aria-hidden="true"
            >
              <circle
                cx="220"
                cy="220"
                r="172"
                stroke="#111111"
                strokeOpacity="0.28"
                strokeWidth="1"
              />
              <circle
                cx="220"
                cy="220"
                r="172"
                stroke="#111111"
                strokeOpacity="0.45"
                strokeWidth="1.5"
                strokeDasharray="12 42"
              />
              {/* Outer orbital cardinal tick marks */}
              <circle cx="220" cy="48" r="2.8" fill="#111111" fillOpacity="0.42" />
              <circle cx="392" cy="220" r="2.8" fill="#111111" fillOpacity="0.42" />
              <circle cx="220" cy="392" r="2.8" fill="#111111" fillOpacity="0.42" />
              <circle cx="48" cy="220" r="2.8" fill="#111111" fillOpacity="0.42" />
              {/* Hairline crosshairs */}
              <line x1="220" y1="24" x2="220" y2="416" stroke="#111111" strokeOpacity="0.12" strokeWidth="1" />
              <line x1="24" y1="220" x2="416" y2="220" stroke="#111111" strokeOpacity="0.12" strokeWidth="1" />
            </svg>

            {/* Inner concentric rings — continuous 36s counter-clockwise rotation */}
            <svg
              className="orbital-svg-rings orbital-rings-ccw"
              viewBox="0 0 440 440"
              fill="none"
              aria-hidden="true"
            >
              <circle
                cx="220"
                cy="220"
                r="134"
                stroke="#111111"
                strokeOpacity="0.24"
                strokeWidth="1"
                strokeDasharray="4 6"
              />
              <circle
                cx="220"
                cy="220"
                r="96"
                stroke="#111111"
                strokeOpacity="0.24"
                strokeWidth="1"
              />
              <circle
                cx="220"
                cy="220"
                r="96"
                stroke="#111111"
                strokeOpacity="0.42"
                strokeWidth="1.4"
                strokeDasharray="8 34"
              />
              {/* Inner orbital tick marks */}
              <circle cx="220" cy="86" r="2.6" fill="#111111" fillOpacity="0.4" />
              <circle cx="354" cy="220" r="2.6" fill="#111111" fillOpacity="0.4" />
              <circle cx="220" cy="354" r="2.6" fill="#111111" fillOpacity="0.4" />
              <circle cx="86" cy="220" r="2.6" fill="#111111" fillOpacity="0.4" />
            </svg>

            {/* Active inner-orbit dial pointer (steers smoothly to 0/90/180/270deg) */}
            <svg
              className="orbital-svg-rings orbital-dial-pointer"
              viewBox="0 0 440 440"
              fill="none"
              aria-hidden="true"
              style={{ transform: `rotate(${activeNode.angleDeg}deg)` }}
            >
              <line
                x1="220"
                y1="141"
                x2="220"
                y2="112"
                stroke="#111111"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
              <path
                d="M192 128 A 96 96 0 0 1 248 128"
                stroke="#111111"
                strokeWidth="2.25"
                strokeLinecap="round"
              />
              <circle
                cx="220"
                cy="124"
                r="9.5"
                stroke="#111111"
                strokeOpacity="0.26"
                strokeWidth="1"
              />
              <circle cx="220" cy="124" r="5.5" fill="#111111" />
            </svg>

            <div className="orbital-center-readout">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeNode.id}
                  initial={reduced ? false : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduced ? undefined : { opacity: 0, y: -4 }}
                  transition={{ duration: reduced ? 0.01 : 0.16, ease: EDITORIAL_EASE }}
                  style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}
                >
                  <span className="orbital-center-index">NODE // {activeNode.index}</span>
                  <span className="orbital-center-title">{activeNode.label}</span>
                </motion.div>
              </AnimatePresence>
            </div>

            {CRAFT_NODES.map(node => {
              const isActive = node.id === activeNode.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`orbital-node-btn ${node.positionClass} ${isActive ? 'is-active' : ''}`}
                  onClick={() => setSelectedId(node.id)}
                >
                  <span className="orbital-node-dot" aria-hidden="true" />
                  <span>{node.label}</span>
                </button>
              );
            })}
          </div>

          {/* Mobile compact tab selector */}
          <div className="skills-mobile-tabs" role="tablist" aria-label="Engineering craft domains">
            {CRAFT_NODES.map(node => {
              const isActive = node.id === activeNode.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`skills-mobile-tab ${isActive ? 'is-active' : ''}`}
                  onClick={() => setSelectedId(node.id)}
                >
                  {node.index} · {node.label}
                </button>
              );
            })}
          </div>

          {/* Right-hand Detail Panel — stationary outer frame, only inner content animates */}
          <div
            role="tabpanel"
            aria-label={activeNode.label}
            className="skills-detail-panel"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activeNode.id}
                className="skills-detail-inner"
                initial={reduced ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: reduced ? 0.01 : 0.16, ease: EDITORIAL_EASE }}
              >
                <div className="skills-detail-header">
                  <div>
                    <span className="mono-tag">
                      CRAFT NODE {activeNode.index} // {activeNode.label}
                    </span>
                    <h3 className="skills-detail-title" style={{ marginTop: '6px' }}>
                      {activeNode.heading}
                    </h3>
                  </div>
                </div>

                <p className="skills-detail-summary">{activeNode.summary}</p>

                <div className="skills-subgrid">
                  <div className="skills-subbox">
                    <span className="mono-tag">Core Stack</span>
                    <div className="skills-pill-list">
                      {activeNode.primaryTools.map(tool => (
                        <span key={tool} className="sakura-chip">
                          {tool}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="skills-subbox">
                    <span className="mono-tag">Infrastructure &amp; Context</span>
                    <div className="skills-pill-list">
                      {activeNode.supportingContext.map(ctx => (
                        <span key={ctx} className="sakura-chip">
                          {ctx}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div style={{ borderTop: '1px solid var(--hairline)', paddingTop: '14px' }}>
                  <span className="mono-tag">In Practice</span>
                  <p style={{ fontSize: '0.9rem', color: 'var(--ink)', marginTop: '6px' }}>
                    {activeNode.practiceNote}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};
