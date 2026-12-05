import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { PROFILE } from '../data/resume';
import { HeroSumiScene } from './SumiArtwork';

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

export const HeroSection: React.FC = () => {
  const reduced = !!useReducedMotion();

  return (
    <section id="home" className="hero-section">
      <HeroSumiScene />

      <div className="wrap hero-foreground">
        <div className="hero-wordmark-wrap">
          <motion.h1
            className="hero-wordmark"
            initial={
              reduced
                ? false
                : {
                    opacity: 0,
                    y: 40,
                    clipPath: 'inset(0% -6% 100% -6%)',
                  }
            }
            animate={{
              opacity: 1,
              y: 0,
              clipPath: 'inset(-8% -6% -8% -6%)',
            }}
            transition={{
              duration: reduced ? 0.01 : 0.8,
              ease: EDITORIAL_EASE,
              delay: reduced ? 0 : 0.26,
            }}
          >
            ANIMESH
          </motion.h1>
        </div>

        <div className="hero-bottom-grid">
          <div className="hero-copy-block">
            <motion.div
              className="hero-kicker"
              initial={reduced ? false : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduced ? 0.01 : 0.65, ease: EDITORIAL_EASE, delay: reduced ? 0 : 0.44 }}
            >
              <span className="hero-kicker-rule" aria-hidden="true" />
              <span className="mono-tag">B.Tech CSE · PSIT Kanpur · 2024–2028</span>
            </motion.div>

            <motion.p
              className="hero-positioning"
              initial={reduced ? false : { opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduced ? 0.01 : 0.7, ease: EDITORIAL_EASE, delay: reduced ? 0 : 0.54 }}
            >
              B.Tech CSE student at PSIT Kanpur building full-stack systems, FastAPI backends, and
              C++ / React-TypeScript applications.
            </motion.p>

            <motion.p
              className="hero-subcopy"
              initial={reduced ? false : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduced ? 0.01 : 0.65, ease: EDITORIAL_EASE, delay: reduced ? 0 : 0.64 }}
            >
              Focused on deterministic backend boundaries, applied-AI retrieval pipelines, and
              security-minded engineering from database persistence to browser interface.
            </motion.p>

            <motion.div
              className="hero-actions"
              initial={reduced ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduced ? 0.01 : 0.62, ease: EDITORIAL_EASE, delay: reduced ? 0 : 0.74 }}
            >
              <a href="#work" className="rect-cta">
                <span>SELECTED WORK</span>
                <span className="cta-arrow" aria-hidden="true">
                  →
                </span>
              </a>

              <a
                href={PROFILE.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rect-cta-outline"
              >
                <span>RESUME PDF</span>
                <span className="cta-arrow" aria-hidden="true">
                  →
                </span>
              </a>

              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rect-cta-outline"
              >
                <span>GITHUB</span>
                <span className="cta-arrow" aria-hidden="true">
                  →
                </span>
              </a>
            </motion.div>
          </div>

          <motion.div
            className="hero-scroll-cue"
            aria-hidden="true"
            initial={reduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduced ? 0.01 : 0.6, ease: EDITORIAL_EASE, delay: reduced ? 0 : 0.84 }}
          >
            <span className="mono-tag">SCROLL TO EXPLORE</span>
            <span className="hero-kicker-rule" />
          </motion.div>
        </div>
      </div>
    </section>
  );
};
