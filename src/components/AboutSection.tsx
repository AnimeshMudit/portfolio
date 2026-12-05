import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CERTIFICATIONS, EDUCATION, PRACTICE_AREAS, PROFILE, STRENGTHS } from '../data/resume';
import { AboutMeditatingInk } from './SumiArtwork';

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

export const AboutSection: React.FC = () => {
  const reduced = !!useReducedMotion();
  const [dossierOpen, setDossierOpen] = useState(false);

  return (
    <section id="about" className="about-section">
      <div className="wrap about-grid">
        <div className="about-content">
          <motion.div
            className="about-header-block"
            initial={reduced ? false : { opacity: 0, y: 36 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: reduced ? 0.01 : 0.7, ease: EDITORIAL_EASE }}
          >
            <span className="mono-tag">03 // Philosophy &amp; Background</span>

            <h2 className="editorial-h2" style={{ marginTop: '12px' }}>
              Deliberate systems, clear boundaries, end-to-end ownership.
            </h2>

            <p className="editorial-lead" style={{ marginTop: '18px' }}>
              {PROFILE.summary}
            </p>
          </motion.div>

          <motion.div
            className="section-hairline"
            initial={reduced ? false : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: reduced ? 0.01 : 0.7, ease: EDITORIAL_EASE, delay: reduced ? 0 : 0.08 }}
          />

          <motion.div
            className="about-callouts"
            initial={reduced ? false : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={{ duration: reduced ? 0.01 : 0.65, ease: EDITORIAL_EASE, delay: reduced ? 0 : 0.1 }}
          >
            <div className="about-callout-row">
              <span className="mono-tag">Education</span>
              <div className="about-callout-val">
                {EDUCATION.degree} — {EDUCATION.institution}
                <span>
                  {EDUCATION.period} · CGPA {EDUCATION.cgpa}
                </span>
              </div>
            </div>

            {STRENGTHS.slice(0, 3).map(item => (
              <div key={item.id} className="about-callout-row">
                <span className="mono-tag">{item.title}</span>
                <div className="about-callout-val">{item.summary}</div>
              </div>
            ))}
          </motion.div>

          <div className="about-actions-row">
            <button
              type="button"
              className="rect-cta"
              aria-expanded={dossierOpen}
              onClick={() => setDossierOpen(prev => !prev)}
            >
              <span>{dossierOpen ? 'HIDE CREDENTIALS' : 'LEARN MORE'}</span>
              <span className="cta-arrow" aria-hidden="true">
                {dossierOpen ? '↑' : '→'}
              </span>
            </button>

            <a
              href={PROFILE.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rect-cta-outline"
            >
              <span>RESUME PDF</span>
              <span className="cta-arrow" aria-hidden="true">
                ↗
              </span>
            </a>
          </div>

          <AnimatePresence initial={false}>
            {dossierOpen && (
              <motion.div
                className="about-dossier"
                initial={reduced ? false : { opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -6, transition: { duration: 0.16, ease: EDITORIAL_EASE } }}
                transition={{ duration: reduced ? 0.01 : 0.28, ease: EDITORIAL_EASE }}
              >
                <div className="about-dossier-grid">
                  <div>
                    <span className="mono-tag">Core Coursework</span>
                    <ul className="about-dossier-list">
                      {EDUCATION.coursework.map(course => (
                        <li key={course}>· {course}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <span className="mono-tag">Verified Certifications</span>
                    <ul className="about-dossier-list">
                      {CERTIFICATIONS.map(cert => (
                        <li key={cert.title}>
                          · {cert.title} — {cert.issuer}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div style={{ borderTop: '1px solid var(--hairline)', paddingTop: '14px' }}>
                  <span className="mono-tag">Daily Engineering Practice</span>
                  <ul className="about-dossier-list">
                    {PRACTICE_AREAS.map(area => (
                      <li key={area.label}>
                        <strong style={{ color: 'var(--ink)', fontWeight: 600 }}>{area.title}:</strong>{' '}
                        {area.detail}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <motion.div
          className="about-art-column"
          initial={reduced ? false : { opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: reduced ? 0.01 : 0.72, ease: EDITORIAL_EASE, delay: reduced ? 0 : 0.12 }}
        >
          <AboutMeditatingInk />
        </motion.div>
      </div>
    </section>
  );
};
