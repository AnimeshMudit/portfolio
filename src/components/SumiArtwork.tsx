import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { usePointer } from '../utils/motion';

/* ==========================================================================
   1. HANKO SEAL MARK (Top-left navbar & dark footer variant)
   ========================================================================== */

interface HankoStampProps {
  inverted?: boolean;
  size?: number;
}

export const HankoStamp: React.FC<HankoStampProps> = ({ inverted = false, size = 34 }) => {
  const stroke = inverted ? '#F5F5F5' : '#111111';
  const fill = inverted ? '#F5F5F5' : '#111111';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="36" height="36" stroke={stroke} strokeWidth="1.75" />
      <rect x="5.5" y="5.5" width="29" height="29" stroke={stroke} strokeWidth="0.65" strokeOpacity="0.35" />
      {/* Geometric A + M seal ligature */}
      <path
        d="M11 28L16.5 12H19.4L24.9 28H21.8L20.5 23.9H15.3L14 28H11ZM16.1 21.3H19.8L17.95 15.6L16.1 21.3Z"
        fill={fill}
      />
      <path
        d="M26.5 28V12H29V28H26.5Z"
        fill={fill}
        fillOpacity="0.88"
      />
      <rect x="25.5" y="12" width="4" height="2.4" fill={fill} />
    </svg>
  );
};

/* ==========================================================================
   2. HERO SUMI-E SCENE (Bonsai / Pine Branch, Misty Mountains, Hanging Talismans)
   ========================================================================== */

export const HeroSumiScene: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { mouseX, mouseY, reduced, finePointer } = usePointer();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  // Scroll-linked depth separation (background mist/peaks rise further than foreground)
  const farMountainY = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : -150]);
  const nearMountainY = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : -90]);
  const mistY = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : -125]);
  const mistDriftX = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : -80]);
  const talismanScrollY = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : -64]);
  const branchScrollY = useTransform(scrollYProgress, [0, 1], [0, reduced ? 0 : -44]);

  // Desktop fine-pointer opposite-depth mouse parallax (10px–24px range)
  const haloMouseX = useTransform(mouseX, [-1, 1], [-10, 10]);
  const haloMouseY = useTransform(mouseY, [-1, 1], [-8, 8]);
  const farMountainMouseX = useTransform(mouseX, [-1, 1], [-12, 12]);
  const farMountainMouseY = useTransform(mouseY, [-1, 1], [-8, 8]);
  const nearMountainMouseX = useTransform(mouseX, [-1, 1], [-18, 18]);
  const nearMountainMouseY = useTransform(mouseY, [-1, 1], [-12, 12]);
  const mistMouseX = useTransform(mouseX, [-1, 1], [14, -14]);
  const mistMouseY = useTransform(mouseY, [-1, 1], [10, -10]);
  const branchMouseX = useTransform(mouseX, [-1, 1], [20, -20]);
  const branchMouseY = useTransform(mouseY, [-1, 1], [14, -14]);
  const talismanMouseX = useTransform(mouseX, [-1, 1], [24, -24]);
  const talismanMouseY = useTransform(mouseY, [-1, 1], [18, -18]);

  const enableScrollParallax = !reduced;
  const enableMouseParallax = !reduced && finePointer;

  return (
    <div ref={containerRef} className="hero-art-layer" aria-hidden="true">
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="inkWashHalo" cx="72%" cy="32%" r="48%">
            <stop offset="0%" stopColor="#111111" stopOpacity="0.08" />
            <stop offset="55%" stopColor="#111111" stopOpacity="0.025" />
            <stop offset="100%" stopColor="#111111" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="farRidgeGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#111111" stopOpacity="0.16" />
            <stop offset="65%" stopColor="#111111" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#EDEDED" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="midRidgeGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#111111" stopOpacity="0.28" />
            <stop offset="68%" stopColor="#111111" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#EDEDED" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="mistRibbonGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#F5F5F5" stopOpacity="0" />
            <stop offset="35%" stopColor="#F5F5F5" stopOpacity="0.78" />
            <stop offset="70%" stopColor="#F5F5F5" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#F5F5F5" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="branchInkGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#111111" stopOpacity="0.72" />
            <stop offset="55%" stopColor="#111111" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#111111" stopOpacity="1" />
          </linearGradient>

          <filter id="sumiBlur" x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="12" />
          </filter>
        </defs>

        {/* Soft ink-wash moon / mist halo */}
        <motion.g style={enableMouseParallax ? { x: haloMouseX, y: haloMouseY } : undefined}>
          <circle cx="1180" cy="280" r="280" fill="url(#inkWashHalo)" />
          <circle
            cx="1180"
            cy="280"
            r="108"
            stroke="#111111"
            strokeOpacity="0.08"
            strokeWidth="1.5"
            strokeDasharray="18 8 4 8"
          />
        </motion.g>

        {/* Distant Misty Mountain Ridge */}
        <motion.g style={enableScrollParallax ? { y: farMountainY } : undefined}>
          <motion.g style={enableMouseParallax ? { x: farMountainMouseX, y: farMountainMouseY } : undefined}>
            <path
              d="M-60 735 C 160 660, 290 610, 440 645 C 580 676, 700 520, 860 505 C 990 492, 1100 570, 1240 530 C 1340 501, 1415 530, 1500 555 L 1500 1140 L -60 1140 Z"
              fill="url(#farRidgeGrad)"
            />
            <path
              d="M440 645 C 580 676, 700 520, 860 505 C 990 492, 1100 570, 1240 530"
              stroke="#111111"
              strokeOpacity="0.14"
              strokeWidth="1.5"
            />
          </motion.g>
        </motion.g>

        {/* Mid-ground Charcoal Mountain Silhouettes */}
        <motion.g style={enableScrollParallax ? { y: nearMountainY } : undefined}>
          <motion.g style={enableMouseParallax ? { x: nearMountainMouseX, y: nearMountainMouseY } : undefined}>
            <path
              d="M240 1140 L 320 900 C 480 790, 620 715, 760 695 C 885 677, 985 605, 1110 618 C 1225 630, 1360 572, 1500 606 L 1500 1140 Z"
              fill="url(#midRidgeGrad)"
            />
            {/* Subtle ink dry-brush ridges */}
            <path
              d="M740 704 C 825 688, 910 642, 975 636"
              stroke="#111111"
              strokeOpacity="0.16"
              strokeWidth="1.2"
            />
            <path
              d="M1070 625 C 1150 644, 1230 610, 1315 606"
              stroke="#111111"
              strokeOpacity="0.18"
              strokeWidth="1.2"
            />
          </motion.g>
        </motion.g>

        {/* Soft drifting valley mist band */}
        <motion.g style={enableScrollParallax ? { x: mistDriftX, y: mistY } : undefined}>
          <motion.g style={enableMouseParallax ? { x: mistMouseX, y: mistMouseY } : undefined}>
            <ellipse
              cx="940"
              cy="685"
              rx="460"
              ry="38"
              fill="url(#mistRibbonGrad)"
              filter="url(#sumiBlur)"
            />
            <ellipse
              cx="580"
              cy="745"
              rx="380"
              ry="30"
              fill="url(#mistRibbonGrad)"
              filter="url(#sumiBlur)"
            />
          </motion.g>
        </motion.g>

        {/* Bonsai / Pine Branch entering from upper right — clear of ANIMESH wordmark */}
        <motion.g style={enableScrollParallax ? { y: branchScrollY } : undefined}>
          <motion.g
            initial={reduced ? false : { opacity: 0, x: 84 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{
              duration: reduced ? 0.01 : 0.95,
              ease: [0.22, 1, 0.36, 1],
              delay: reduced ? 0 : 0.42,
            }}
          >
            <motion.g style={enableMouseParallax ? { x: branchMouseX, y: branchMouseY } : undefined}>
              {/* Main gnarled branch stroke */}
              <path
                d="M1500 92 C 1412 112, 1358 162, 1285 164 C 1220 166, 1180 224, 1118 234 C 1076 240, 1052 226, 1022 238"
                stroke="url(#branchInkGrad)"
                strokeWidth="13"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M1500 98 C 1412 118, 1358 168, 1285 170 C 1220 172, 1180 230, 1118 240"
                stroke="#111111"
                strokeOpacity="0.2"
                strokeWidth="22"
                strokeLinecap="round"
                filter="url(#sumiBlur)"
              />

              {/* Secondary limbs */}
              <path
                d="M1290 164 C 1248 118, 1192 108, 1142 122"
                stroke="#111111"
                strokeOpacity="0.86"
                strokeWidth="7.5"
                strokeLinecap="round"
              />
              <path
                d="M1162 224 C 1134 282, 1092 306, 1054 318"
                stroke="#111111"
                strokeOpacity="0.82"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <path
                d="M1078 228 C 1056 194, 1032 188, 1010 196"
                stroke="#111111"
                strokeOpacity="0.48"
                strokeWidth="4.5"
                strokeLinecap="round"
              />

              {/* Sumi-e Pine Needle Clusters (soft ink wash + fine needle strokes) */}
              {[
                { cx: 1016, cy: 196, scale: 0.78, rot: -12, opacity: 0.52 },
                { cx: 1034, cy: 236, scale: 0.88, rot: -6, opacity: 0.72 },
                { cx: 1058, cy: 314, scale: 0.88, rot: 18, opacity: 0.85 },
                { cx: 1144, cy: 120, scale: 1.0, rot: -14, opacity: 0.9 },
                { cx: 1236, cy: 126, scale: 1.1, rot: 6, opacity: 0.95 },
                { cx: 1352, cy: 146, scale: 1.2, rot: -8, opacity: 1 },
              ].map((cluster, idx) => (
                <g
                  key={idx}
                  opacity={cluster.opacity}
                  transform={`translate(${cluster.cx}, ${cluster.cy}) rotate(${cluster.rot}) scale(${cluster.scale})`}
                >
                  <ellipse cx="0" cy="-10" rx="44" ry="17" fill="#111111" fillOpacity="0.09" />
                  <ellipse cx="-14" cy="-6" rx="26" ry="11" fill="#111111" fillOpacity="0.07" />
                  <ellipse cx="14" cy="-6" rx="26" ry="11" fill="#111111" fillOpacity="0.07" />
                  <path
                    d="M-34 0 L-46 -12 M-28 -2 L-38 -18 M-20 -4 L-26 -24 M-12 -5 L-14 -26 M-4 -6 L-2 -28 M4 -6 L6 -27 M12 -5 L18 -25 M20 -4 L30 -22 M28 -2 L40 -16 M34 0 L46 -10"
                    stroke="#111111"
                    strokeOpacity="0.78"
                    strokeWidth="1.35"
                    strokeLinecap="round"
                  />
                </g>
              ))}
            </motion.g>
          </motion.g>
        </motion.g>

        {/* Hanging Paper Talismans (Ofuda / Tanzaku strips with visible pendulum sway) */}
        <motion.g style={enableScrollParallax ? { y: talismanScrollY } : undefined}>
          <motion.g
            initial={reduced ? false : { opacity: 0, x: 84 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{
              duration: reduced ? 0.01 : 0.98,
              ease: [0.22, 1, 0.36, 1],
              delay: reduced ? 0 : 0.46,
            }}
          >
            <motion.g style={enableMouseParallax ? { x: talismanMouseX, y: talismanMouseY } : undefined}>
              {/* Talisman 1 */}
              <g transform="translate(1098, 236)">
                <g className="ofuda-sway ofuda-sway-1">
                  <line x1="0" y1="0" x2="0" y2="38" stroke="#111111" strokeOpacity="0.55" strokeWidth="1" />
                  <rect x="-12" y="38" width="24" height="88" fill="#F5F5F5" stroke="#111111" strokeOpacity="0.75" strokeWidth="1" />
                  <line x1="-12" y1="48" x2="12" y2="48" stroke="#111111" strokeOpacity="0.35" strokeWidth="0.8" />
                  <path d="M0 58 V104 M-5 66 H5 M-4 80 H4 M-6 94 H6" stroke="#111111" strokeOpacity="0.6" strokeWidth="1.3" strokeLinecap="round" />
                  <rect x="-5" y="110" width="10" height="10" stroke="#111111" strokeOpacity="0.45" strokeWidth="0.8" />
                </g>
              </g>

              {/* Talisman 2 */}
              <g transform="translate(1192, 198)">
                <g className="ofuda-sway ofuda-sway-2">
                  <line x1="0" y1="0" x2="0" y2="54" stroke="#111111" strokeOpacity="0.55" strokeWidth="1" />
                  <rect x="-14" y="54" width="28" height="110" fill="#F5F5F5" stroke="#111111" strokeOpacity="0.8" strokeWidth="1" />
                  <line x1="-14" y1="66" x2="14" y2="66" stroke="#111111" strokeOpacity="0.35" strokeWidth="0.8" />
                  <path
                    d="M0 76 V132 M-6 86 C-2 84, 2 84, 6 86 M-5 102 H5 M-7 118 C-2 115, 3 121, 7 118"
                    stroke="#111111"
                    strokeOpacity="0.65"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />
                  <rect x="-5" y="144" width="10" height="10" fill="#111111" fillOpacity="0.16" stroke="#111111" strokeOpacity="0.45" strokeWidth="0.8" />
                </g>
              </g>

              {/* Talisman 3 */}
              <g transform="translate(1318, 160)">
                <g className="ofuda-sway ofuda-sway-3">
                  <line x1="0" y1="0" x2="0" y2="30" stroke="#111111" strokeOpacity="0.55" strokeWidth="1" />
                  <rect x="-11" y="30" width="22" height="74" fill="#F5F5F5" stroke="#111111" strokeOpacity="0.7" strokeWidth="1" />
                  <path d="M0 44 V86 M-4 54 H4 M-4 69 H4" stroke="#111111" strokeOpacity="0.55" strokeWidth="1.2" strokeLinecap="round" />
                </g>
              </g>
            </motion.g>
          </motion.g>
        </motion.g>
      </svg>
    </div>
  );
};

/* ==========================================================================
   3. ABOUT SECTION MEDITATING INK-WASH ARTWORK
   ========================================================================== */

export const AboutMeditatingInk: React.FC = () => {
  return (
    <svg
      viewBox="0 0 520 520"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ width: '100%', maxWidth: '480px', height: 'auto' }}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="ensoWash" cx="50%" cy="48%" r="48%">
          <stop offset="0%" stopColor="#111111" stopOpacity="0.06" />
          <stop offset="70%" stopColor="#111111" stopOpacity="0.02" />
          <stop offset="100%" stopColor="#111111" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="robeInk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#111111" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#111111" stopOpacity="0.65" />
        </linearGradient>
        <filter id="aboutMistBlur" x="-15%" y="-15%" width="130%" height="130%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
      </defs>

      {/* Soft Ink Halo */}
      <circle cx="260" cy="250" r="210" fill="url(#ensoWash)" />

      {/* Sumi-e Enso Brush Circle */}
      <path
        d="M272 74 C 378 78, 444 166, 434 268 C 424 368, 336 436, 236 426 C 138 416, 76 334, 88 236 C 98 154, 158 94, 236 78"
        stroke="#111111"
        strokeOpacity="0.18"
        strokeWidth="18"
        strokeLinecap="round"
      />
      <path
        d="M266 78 C 372 82, 438 168, 428 266 C 418 364, 332 430, 238 420"
        stroke="#111111"
        strokeOpacity="0.1"
        strokeWidth="30"
        strokeLinecap="round"
        filter="url(#aboutMistBlur)"
      />

      {/* Distant ink mist plateau beneath figure */}
      <ellipse cx="260" cy="396" rx="176" ry="18" fill="#111111" fillOpacity="0.08" filter="url(#aboutMistBlur)" />
      <line x1="78" y1="398" x2="442" y2="398" stroke="#111111" strokeOpacity="0.22" strokeWidth="1" />

      {/* Meditating Figure Silhouette (Sumi-e Wash) */}
      {/* Head */}
      <circle cx="260" cy="196" r="24" fill="#111111" fillOpacity="0.9" />
      {/* Shoulders & Torso */}
      <path
        d="M260 226 C 228 228, 206 254, 198 292 L 178 348 C 174 362, 184 374, 202 378 L 318 378 C 336 374, 346 362, 342 348 L 322 292 C 314 254, 292 228, 260 226 Z"
        fill="url(#robeInk)"
      />
      {/* Crossed knees / lotus base */}
      <path
        d="M150 374 C 154 352, 186 346, 226 352 L 294 352 C 334 346, 366 352, 370 374 C 372 388, 344 396, 260 396 C 176 396, 148 388, 150 374 Z"
        fill="#111111"
        fillOpacity="0.88"
      />
      {/* Subtle folded sleeve highlight */}
      <path
        d="M214 274 C 224 306, 240 326, 260 328 C 280 326, 296 306, 306 274"
        stroke="#F5F5F5"
        strokeOpacity="0.26"
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* Minimal vertical hanko stamp detail beside figure */}
      <g transform="translate(388, 146)">
        <rect x="0" y="0" width="22" height="54" stroke="#111111" strokeOpacity="0.35" strokeWidth="1" />
        <path d="M11 10 V44 M7 18 H15 M7 28 H15 M7 38 H15" stroke="#111111" strokeOpacity="0.45" strokeWidth="1" />
      </g>
    </svg>
  );
};

/* ==========================================================================
   4. SAKURA BRANCH INK-WASH BACKDROP (Skills / Craft Section)
   ========================================================================== */

const SAKURA_PETALS = [
  { id: 'p1', left: '16%', top: '12%', variant: 'a', duration: '17s', delay: '-3s', size: 18 },
  { id: 'p2', left: '34%', top: '8%', variant: 'b', duration: '21s', delay: '-11s', size: 15 },
  { id: 'p3', left: '54%', top: '16%', variant: 'c', duration: '15s', delay: '-6s', size: 20 },
  { id: 'p4', left: '72%', top: '14%', variant: 'a', duration: '19s', delay: '-14s', size: 16 },
  { id: 'p5', left: '84%', top: '24%', variant: 'b', duration: '16s', delay: '-2s', size: 19 },
  { id: 'p6', left: '46%', top: '38%', variant: 'c', duration: '22s', delay: '-9s', size: 14 },
  { id: 'p7', left: '64%', top: '32%', variant: 'a', duration: '18s', delay: '-15s', size: 17 },
] as const;

export const SakuraBranchInk: React.FC = () => {
  return (
    <div className="sakura-art-backdrop" aria-hidden="true">
      <svg
        className="sakura-branch-svg"
        viewBox="0 0 720 200"
        preserveAspectRatio="xMaxYMin meet"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="sakuraBlushGlow" cx="85%" cy="20%" r="55%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#F2C6C8" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="580" cy="60" r="180" fill="url(#sakuraBlushGlow)" />

        {/* Sweeping monochrome sakura branch framed cleanly in the top-right header margin */}
        <path
          d="M740 24 C 610 42, 505 64, 395 86 C 300 105, 220 112, 130 132"
          stroke="#111111"
          strokeOpacity="0.62"
          strokeWidth="8.5"
          strokeLinecap="round"
        />
        <path
          d="M495 62 C 448 34, 385 24, 315 30"
          stroke="#111111"
          strokeOpacity="0.52"
          strokeWidth="4.8"
          strokeLinecap="round"
        />
        <path
          d="M342 96 C 292 128, 236 146, 178 158"
          stroke="#111111"
          strokeOpacity="0.48"
          strokeWidth="3.8"
          strokeLinecap="round"
        />
        <path
          d="M585 44 C 546 84, 488 112, 422 128"
          stroke="#111111"
          strokeOpacity="0.5"
          strokeWidth="4.2"
          strokeLinecap="round"
        />

        {/* Monochrome Sakura Blossoms along the upper-right branches */}
        {[
          { x: 138, y: 130, s: 0.78 },
          { x: 244, y: 110, s: 0.9 },
          { x: 320, y: 30, s: 0.94 },
          { x: 404, y: 46, s: 0.76 },
          { x: 426, y: 126, s: 0.9 },
          { x: 512, y: 60, s: 1.02 },
          { x: 616, y: 42, s: 0.88 },
          { x: 186, y: 156, s: 0.72 },
        ].map((b, idx) => (
          <g key={idx} transform={`translate(${b.x}, ${b.y}) scale(${b.s})`}>
            {[0, 72, 144, 216, 288].map(angle => (
              <ellipse
                key={angle}
                cx="0"
                cy="-14"
                rx="7.5"
                ry="12"
                transform={`rotate(${angle})`}
                fill="#FFF7F8"
                fillOpacity="0.72"
                stroke="#111111"
                strokeOpacity="0.52"
                strokeWidth="1.05"
              />
            ))}
            <circle cx="0" cy="0" r="3" fill="#111111" fillOpacity="0.72" />
          </g>
        ))}
      </svg>

      {/* Lightweight GPU-composited drifting SVG sakura petals */}
      <div className="sakura-petals-layer">
        {SAKURA_PETALS.map(petal => (
          <svg
            key={petal.id}
            className={`sakura-petal sakura-petal-${petal.variant}`}
            style={{
              left: petal.left,
              top: petal.top,
              width: `${petal.size}px`,
              height: `${Math.round(petal.size * 0.8)}px`,
              animationDuration: petal.duration,
              animationDelay: petal.delay,
            }}
            viewBox="0 0 20 16"
            fill="none"
          >
            <path
              d="M2 8.5C4.5 2.5 11.5 0.5 17.5 3.5C15.5 6.5 16 8.5 18.5 11C13 15 5 14 2 8.5Z"
              fill="#FFF7F8"
              fillOpacity="0.78"
              stroke="#111111"
              strokeOpacity="0.42"
              strokeWidth="0.9"
            />
          </svg>
        ))}
      </div>
    </div>
  );
};

/* ==========================================================================
   5. MISTY MOUNTAIN TRANSITION INTO #111111 MATTE BLACK FOOTER
   ========================================================================== */

export const MountainTransitionInk: React.FC = () => {
  const bandRef = useRef<HTMLDivElement>(null);
  const { reduced } = usePointer();
  const { scrollYProgress } = useScroll({
    target: bandRef,
    offset: ['start end', 'end end'],
  });

  const farY = useTransform(scrollYProgress, [0, 1], [reduced ? 0 : 48, 0]);
  const midY = useTransform(scrollYProgress, [0, 1], [reduced ? 0 : 26, 0]);
  const enableParallax = !reduced;

  return (
    <div ref={bandRef} className="mountain-transition-band" aria-hidden="true">
      <svg
        viewBox="0 0 1440 280"
        preserveAspectRatio="none"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="footerMistGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#111111" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#111111" stopOpacity="0.46" />
          </linearGradient>
          <linearGradient id="footerAtmosphericMist" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E4E4E2" stopOpacity="0" />
            <stop offset="65%" stopColor="#E4E4E2" stopOpacity="0.68" />
            <stop offset="100%" stopColor="#111111" stopOpacity="0.05" />
          </linearGradient>
        </defs>

        {/* Far misty ridge */}
        <motion.g style={enableParallax ? { y: farY } : undefined}>
          <path
            d="M0 150 C 180 95, 340 120, 510 74 C 670 30, 810 105, 980 68 C 1150 32, 1300 92, 1440 58 L 1440 340 L 0 340 Z"
            fill="url(#footerMistGrad)"
          />
          {/* Soft valley fog veil */}
          <rect x="0" y="95" width="1440" height="90" fill="url(#footerAtmosphericMist)" />
        </motion.g>

        {/* Mid-ground slate mountain ridge */}
        <motion.g style={enableParallax ? { y: midY } : undefined}>
          <path
            d="M0 198 C 145 142, 315 178, 470 128 C 630 76, 780 156, 955 118 C 1120 82, 1285 145, 1440 108 L 1440 340 L 0 340 Z"
            fill="#262626"
            fillOpacity="0.72"
          />
        </motion.g>

        {/* Foreground solid #111111 mountain silhouette flowing seamlessly into footer */}
        <path
          d="M0 245 C 210 185, 380 232, 575 182 C 745 138, 895 215, 1085 176 C 1235 145, 1345 205, 1440 186 L 1440 280 L 0 280 Z"
          fill="#111111"
        />
      </svg>
    </div>
  );
};
