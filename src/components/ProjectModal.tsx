import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, X } from 'lucide-react';
import type { ProjectCaseStudy } from '../data/projects';
import { GithubGlyph } from './Icons';
import { RaahatSimulator, SetuSimulator } from './ProjectSimulators';

interface ProjectModalProps {
  project: ProjectCaseStudy | null;
  initialTab?: 'overview' | 'sandbox';
  onClose: () => void;
}

/**
 * Spring-loaded project pop-up sheet:
 * - Backdrop blur + outside-click + Escape key + close button dismissal.
 * - Full Problem -> Architecture Flow -> Execution breakdown + grounded highlights.
 * - Interactive Trace tab for RAAHAT and SETU.
 */
export const ProjectModal: React.FC<ProjectModalProps> = ({
  project,
  initialTab,
  onClose,
}) => {
  const reduced = !!useReducedMotion();
  const [tab, setTab] = useState<'overview' | 'sandbox'>('overview');
  const [calloutIdx, setCalloutIdx] = useState(0);
  const [stageIdx, setStageIdx] = useState(0);

  useEffect(() => {
    if (!project) return;
    setTab(initialTab && project.simulator ? initialTab : project.simulator ? 'sandbox' : 'overview');
    setCalloutIdx(0);
    setStageIdx(0);
  }, [project, initialTab]);

  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="project-modal-backdrop"
          className="modal-backdrop"
          data-lenis-prevent
          role="dialog"
          aria-modal="true"
          aria-label={`${project.title} architecture sheet`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.16 } }}
          transition={{ duration: reduced ? 0.01 : 0.18 }}
          onClick={onClose}
        >
          <motion.div
            className="modal-sheet"
            initial={reduced ? false : { opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              reduced
                ? undefined
                : { opacity: 0, y: 8, scale: 0.985, transition: { duration: 0.16, ease: [0.22, 1, 0.36, 1] } }
            }
            transition={{ duration: reduced ? 0.01 : 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={e => e.stopPropagation()}
          >
            <div className="modal-topbar">
              <span className="spec-label">
                FILE // {project.index}-{project.id.toUpperCase()} · {project.domain.toUpperCase()}
              </span>

              <div className="modal-topbar-right">
                {project.simulator && (
                  <div className="wb-mode-tabs" role="tablist" aria-label="Sheet view">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={tab === 'overview'}
                      className={`wb-mode-tab ${tab === 'overview' ? 'is-active' : ''}`}
                      onClick={() => setTab('overview')}
                    >
                      Overview &amp; Frame
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={tab === 'sandbox'}
                      className={`wb-mode-tab ${tab === 'sandbox' ? 'is-active' : ''}`}
                      onClick={() => setTab('sandbox')}
                    >
                      Interactive Sandbox
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  className="modal-close-btn"
                  onClick={onClose}
                  aria-label="Close project sheet"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <div className="modal-scroll-body" data-lenis-prevent>
              <div className="wb-header">
                <div>
                  <h3 className="wb-title">{project.title}</h3>
                  <p className="wb-tagline">{project.tagline}</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px' }}>
                    {project.metric && <span className="metric-chip">{project.metric}</span>}
                    {project.context && <span className="tag-chip">{project.context}</span>}
                  </div>
                </div>

                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rect-cta-outline"
                >
                  <GithubGlyph size={14} />
                  <span>GitHub</span>
                  <ArrowUpRight size={13} />
                </a>
              </div>

              {tab === 'sandbox' && project.simulator === 'raahat' && <RaahatSimulator />}
              {tab === 'sandbox' && project.simulator === 'setu' && <SetuSimulator />}

              {tab === 'overview' && (
                <div className="hardware-frame">
                  <div className="hardware-chrome">
                    <div className="hardware-dots" aria-hidden="true">
                      <span />
                      <span />
                      <span />
                    </div>
                    <span className="spec-label">
                      {project.image
                        ? `FIG ${project.index} // INTERFACE INSPECTION`
                        : `FIG ${project.index} // SYSTEM SCHEMATIC`}
                    </span>
                  </div>

                  {project.image ? (
                    <>
                      <div className="hardware-viewport">
                        <img src={project.image} alt={`${project.title} interface`} decoding="async" />
                        {project.callouts.map((pin, i) => (
                          <button
                            key={pin.id}
                            type="button"
                            className={`callout-pin ${calloutIdx === i ? 'is-active' : ''}`}
                            style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                            onClick={() => setCalloutIdx(i)}
                            aria-label={`Inspect callout ${i + 1}: ${pin.label}`}
                          >
                            {i + 1}
                          </button>
                        ))}
                      </div>
                      {project.callouts[calloutIdx] && (
                        <div className="callout-bar">
                          <span>
                            <strong className="spec-accent">
                              [{String(calloutIdx + 1).padStart(2, '0')}] {project.callouts[calloutIdx].label}:
                            </strong>{' '}
                            {project.callouts[calloutIdx].detail}
                          </span>
                          <span className="spec-label">CLICK PINS TO INSPECT</span>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="schematic-viewport">
                      <div className="schematic-nodes">
                        {project.pipeline.map((node, i) => (
                          <div key={node.label} className="schematic-node">
                            <span className="spec-label spec-accent">STAGE {String(i + 1).padStart(2, '0')}</span>
                            <strong>{node.label}</strong>
                            <p>{node.detail}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="pe-grid">
                <div className="pe-card">
                  <span className="spec-label spec-accent">PROBLEM BOUNDARY</span>
                  <p>{project.problem}</p>
                </div>
                <div className="pe-card">
                  <span className="spec-label spec-accent">EXECUTION</span>
                  <p>{project.execution}</p>
                </div>
              </div>

              <div className="flow-strip">
                <span className="spec-label">ARCHITECTURE FLOW — CLICK STAGE TO INSPECT</span>
                <div className="flow-nodes">
                  {project.pipeline.map((stage, i) => (
                    <React.Fragment key={stage.label}>
                      <button
                        type="button"
                        className={`flow-btn ${stageIdx === i ? 'is-active' : ''}`}
                        onClick={() => setStageIdx(i)}
                      >
                        {String(i + 1).padStart(2, '0')} {stage.label}
                      </button>
                      {i < project.pipeline.length - 1 && (
                        <span className="spec-label" aria-hidden="true">
                          →
                        </span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
                {project.pipeline[stageIdx] && (
                  <p className="flow-detail">
                    <strong>{project.pipeline[stageIdx].label}:</strong> {project.pipeline[stageIdx].detail}
                  </p>
                )}
              </div>

              <ul className="highlights-list">
                {project.highlights.map(item => (
                  <li key={item}>{item}</li>
                ))}
              </ul>

              <div className="stack-row">
                {project.tech.map(t => (
                  <span key={t} className="tag-chip">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
