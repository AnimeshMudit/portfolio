import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { PROJECTS, type ArchitectureStage, type ProjectCaseStudy } from '../data/projects';

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

interface WorkSectionProps {
  onOpenProject: (project: ProjectCaseStudy, initialTab: 'overview' | 'sandbox') => void;
}

function getSchematicStages(project: ProjectCaseStudy): ArchitectureStage[] {
  if (project.id === 'rezolve') {
    return [
      {
        label: 'Scout',
        detail: 'Gemma 3 1B extracts target, IP, and port from raw alert',
      },
      {
        label: 'Investigator',
        detail: 'Gemma 3 1B diagnoses attack + grounds CVE via cve_database.json',
      },
      {
        label: 'Impact & Commander',
        detail: 'Llama 3.2 3B maps asset_inventory.json risk & playbooks.json actions',
      },
    ];
  }
  if (project.pipeline.length <= 3) return project.pipeline;
  return [
    project.pipeline[0],
    project.pipeline[1],
    {
      label: `${project.pipeline[2].label} & ${project.pipeline[3].label}`,
      detail: `${project.pipeline[2].detail}; ${project.pipeline[3].detail.toLowerCase()}`,
    },
  ];
}

export const WorkSection: React.FC<WorkSectionProps> = ({ onOpenProject }) => {
  const reduced = !!useReducedMotion();
  const flagshipProjects = PROJECTS.filter(project => project.tier === 'flagship');
  const additionalProjects = PROJECTS.filter(project => project.tier === 'additional');

  return (
    <section id="work" className="work-section">
      <div className="wrap">
        <motion.div
          className="section-intro-row"
          initial={reduced ? false : { opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: reduced ? 0.01 : 0.7, ease: EDITORIAL_EASE }}
        >
          <div>
            <span className="mono-tag">01 // Selected Projects</span>
            <h2 className="editorial-h2" style={{ marginTop: '10px' }}>
              Five built systems.
            </h2>
          </div>

          <p className="editorial-lead" style={{ maxWidth: '46ch' }}>
            Real repositories, architectural interfaces, and interactive traces spanning local
            multi-agent SOC triage, safety-gated RAG, geospatial dispatch, payments, and relational
            backends.
          </p>
        </motion.div>

        <motion.div
          className="section-hairline section-hairline-strong"
          initial={reduced ? false : { scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: reduced ? 0.01 : 0.7, ease: EDITORIAL_EASE, delay: reduced ? 0 : 0.08 }}
        />

        <div className="work-list">
          {flagshipProjects.map((project, idx) => {
            const isReversed = idx % 2 === 1;
            const schematicStages = getSchematicStages(project);

            return (
              <motion.article
                key={project.id}
                className={`work-entry ${isReversed ? 'is-reversed' : ''}`}
                initial={reduced ? false : { opacity: 0, y: 36 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{
                  duration: reduced ? 0.01 : 0.68,
                  ease: EDITORIAL_EASE,
                  delay: reduced ? 0 : 0.04,
                }}
              >
                <div className="work-media">
                  {project.image ? (
                    <>
                      <div className="work-media-frame">
                        <motion.div
                          className="work-media-unveil"
                          initial={
                            reduced
                              ? false
                              : { clipPath: 'inset(12% 6% 12% 6%)', scale: 1.12, opacity: 0 }
                          }
                          whileInView={{ clipPath: 'inset(0% 0% 0% 0%)', scale: 1, opacity: 1 }}
                          viewport={{ once: true, amount: 0.2 }}
                          transition={{
                            duration: reduced ? 0.01 : 0.85,
                            ease: [0.86, 0, 0.31, 1],
                          }}
                        >
                          <img
                            src={project.image}
                            alt={`${project.title} application interface`}
                            loading="eager"
                            decoding="async"
                          />
                        </motion.div>
                      </div>
                      <div className="work-media-bar">
                        <span className="mono-tag">
                          FIG {project.index} // {project.domain}
                        </span>
                        <span className="mono-tag">
                          {project.callouts.length > 0
                            ? `${project.callouts.length} CALLOUTS`
                            : 'INTERFACE'}
                        </span>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="work-schematic">
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                          <span className="mono-tag">ARCHITECTURE SCHEMATIC // {project.index}</span>
                          <span className="mono-tag">{schematicStages.length} STAGES</span>
                        </div>

                        <div className="work-schematic-stages">
                          {schematicStages.map((stage, stageIdx) => (
                            <div key={stage.label} className="work-schematic-node">
                              <span className="mono-tag">0{stageIdx + 1}</span>
                              <strong>{stage.label}</strong>
                              <p>{stage.detail}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="work-media-bar">
                        <span className="mono-tag">
                          SCHEMATIC {project.index} // {project.domain}
                        </span>
                        <span className="mono-tag">SYSTEM TOPOLOGY</span>
                      </div>
                    </>
                  )}
                </div>

                <div className="work-info">
                  <div className="work-meta-top">
                    <span className="work-index">{project.index}</span>
                    <span className="mono-tag">{project.domain}</span>
                  </div>

                  <h3 className="work-title">{project.title}</h3>
                  <p className="work-tagline">{project.tagline}</p>

                  {(project.metric || project.context) && (
                    <span className="work-grounded-note">
                      {project.metric ?? project.context}
                    </span>
                  )}

                  <p className="work-summary">{project.execution}</p>

                  <div className="work-tech-row">
                    {project.tech.slice(0, 6).map(tech => (
                      <span key={tech} className="ink-chip">
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="work-actions">
                    <button
                      type="button"
                      className="rect-cta"
                      onClick={() => onOpenProject(project, 'overview')}
                    >
                      <span>INSPECT ARCHITECTURE</span>
                      <span className="cta-arrow" aria-hidden="true">
                        →
                      </span>
                    </button>

                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rect-cta-outline"
                    >
                      <span>GITHUB</span>
                      <span className="cta-arrow" aria-hidden="true">
                        →
                      </span>
                    </a>

                    {project.simulator && (
                      <button
                        type="button"
                        className="rect-cta-outline"
                        onClick={() => onOpenProject(project, 'sandbox')}
                      >
                        <span>INTERACTIVE TRACE</span>
                        <span className="cta-arrow" aria-hidden="true">
                          →
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        <div className="work-additional-block">
          <motion.div
            className="work-additional-header"
            initial={reduced ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: reduced ? 0.01 : 0.6, ease: EDITORIAL_EASE }}
          >
            <span className="mono-tag">ADDITIONAL BUILDS // FULL-STACK &amp; RELATIONAL</span>
          </motion.div>

          <div className="work-additional-grid">
            {additionalProjects.map(project => {
              const hasLiveUrl = project.id === 'crafty-mind' && Boolean(project.liveUrl);

              return (
                <motion.article
                  key={project.id}
                  className="work-compact-card"
                  initial={reduced ? false : { opacity: 0, y: 36 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{
                    duration: reduced ? 0.01 : 0.68,
                    ease: EDITORIAL_EASE,
                    delay: reduced ? 0 : 0.04,
                  }}
                >
                  <div className="work-compact-body">
                    <div className="work-meta-top">
                      <span className="work-index">{project.index}</span>
                      <span className="mono-tag">{project.domain}</span>
                    </div>

                    <h3 className="work-compact-title">{project.title}</h3>
                    <p className="work-compact-summary">{project.execution}</p>

                    <div className="work-tech-row">
                      {project.tech.slice(0, 6).map(tech => (
                        <span key={tech} className="ink-chip">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="work-actions">
                    {hasLiveUrl && project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rect-cta"
                      >
                        <span>LIVE SITE</span>
                        <span className="cta-arrow" aria-hidden="true">
                          →
                        </span>
                      </a>
                    )}

                    <button
                      type="button"
                      className={hasLiveUrl ? 'rect-cta-outline' : 'rect-cta'}
                      onClick={() => onOpenProject(project, 'overview')}
                    >
                      <span>INSPECT ARCHITECTURE</span>
                      <span className="cta-arrow" aria-hidden="true">
                        →
                      </span>
                    </button>

                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rect-cta-outline"
                    >
                      <span>GITHUB</span>
                      <span className="cta-arrow" aria-hidden="true">
                        →
                      </span>
                    </a>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
