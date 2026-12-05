import React, { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Check, Copy, ExternalLink, Mail } from 'lucide-react';
import { PROFILE } from '../data/resume';
import { GithubGlyph, LinkedinGlyph } from './Icons';
import { HankoStamp, MountainTransitionInk } from './SumiArtwork';

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

export const PreFooterAndFooter: React.FC = () => {
  const reduced = !!useReducedMotion();
  const [copied, setCopied] = useState(false);
  const footerRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ['start end', 'end end'],
  });

  const footerShiftY = useTransform(scrollYProgress, [0, 1], [reduced ? '0%' : '-38%', '0%']);
  const scrimOpacity = useTransform(scrollYProgress, [0, 1], [reduced ? 0 : 0.65, 0]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  return (
    <>
      <section id="contact" className="prefooter-section">
        <div className="wrap prefooter-editorial">
          <motion.div
            className="prefooter-pitch"
            initial={reduced ? false : { opacity: 0, y: 36 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: reduced ? 0.01 : 0.7, ease: EDITORIAL_EASE }}
          >
            <span className="mono-tag">04 // Dialogue &amp; Dispatch</span>
            <h2 className="prefooter-headline">It starts with a conversation.</h2>
            <p className="editorial-lead">
              Open to backend engineering and applied-AI internship roles.
            </p>
          </motion.div>

          <motion.div
            className="section-hairline section-hairline-strong"
            initial={reduced ? false : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: reduced ? 0.01 : 0.7, ease: EDITORIAL_EASE, delay: reduced ? 0 : 0.08 }}
          />

          <motion.div
            className="prefooter-actions"
            initial={reduced ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: reduced ? 0.01 : 0.65, ease: EDITORIAL_EASE, delay: reduced ? 0 : 0.12 }}
          >
            <a href={`mailto:${PROFILE.email}`} className="rect-cta">
              <span>EMAIL ME</span>
              <span className="cta-arrow" aria-hidden="true">
                →
              </span>
            </a>

            <button type="button" className="rect-cta-outline" onClick={copyEmail}>
              {copied ? <Check size={14} /> : <Copy size={14} />}
              <span>{copied ? 'COPIED' : 'COPY EMAIL'}</span>
            </button>

            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rect-cta-outline"
            >
              <span>LINKEDIN</span>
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
          </motion.div>
        </div>

        <MountainTransitionInk />
      </section>

      <footer ref={footerRef} className="footer-dark">
        <motion.div
          className="wrap footer-inner"
          style={reduced ? undefined : { y: footerShiftY }}
        >
          <div className="footer-top-grid">
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '12px' }}>
                <HankoStamp inverted size={36} />
                <span className="brand-word" style={{ color: 'var(--void-ink)' }}>
                  Animesh Mudit
                </span>
              </div>
              <p className="footer-brand-note">
                B.Tech CSE undergraduate at PSIT Kanpur building FastAPI backends, applied-AI
                retrieval pipelines, and React / TypeScript systems.
              </p>
            </div>

            <div>
              <h3 className="footer-col-title">Navigation</h3>
              <ul className="footer-link-list">
                <li>
                  <a href="#home">Home</a>
                </li>
                <li>
                  <a href="#work">Work</a>
                </li>
                <li>
                  <a href="#skills">Skills</a>
                </li>
                <li>
                  <a href="#about">About</a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="footer-col-title">Connect</h3>
              <ul className="footer-link-list">
                <li>
                  <a href={PROFILE.githubUrl} target="_blank" rel="noopener noreferrer">
                    <GithubGlyph size={15} />
                    <span>GitHub</span>
                  </a>
                </li>
                <li>
                  <a href={PROFILE.linkedinUrl} target="_blank" rel="noopener noreferrer">
                    <LinkedinGlyph size={15} />
                    <span>LinkedIn</span>
                  </a>
                </li>
                <li>
                  <a href={`mailto:${PROFILE.email}`}>
                    <Mail size={15} />
                    <span>{PROFILE.email}</span>
                  </a>
                </li>
                <li>
                  <a href={PROFILE.resumeUrl} target="_blank" rel="noopener noreferrer">
                    <ExternalLink size={15} />
                    <span>Resume (PDF)</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom-bar">
            <span>© {new Date().getFullYear()} Animesh Mudit · Kanpur, India</span>
            <span>Sumi-e Ink-Wash Editorial Architecture</span>
          </div>
        </motion.div>

        <motion.div
          className="footer-scrim"
          aria-hidden="true"
          style={{ opacity: reduced ? 0 : scrimOpacity }}
        />
      </footer>
    </>
  );
};
