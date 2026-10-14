import { motion } from 'framer-motion';

/**
 * Animated hero visual: an illustrated road panel where a scan line sweeps
 * across, a bounding box draws itself around a pothole, and a confidence
 * readout ticks up — a live preview of what the product actually does,
 * rather than a stock photo (which also sidesteps needing a real photo
 * with people in it for the hero).
 */
export default function HeroDetectionAnimation() {
  return (
    <svg
      viewBox="0 0 700 420"
      className="w-full h-[420px]"
      role="img"
      aria-label="Animated illustration of AI scanning a road and drawing a detection box around a pothole"
    >
      <defs>
        <linearGradient id="asphaltGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#26262A" />
          <stop offset="100%" stopColor="#18181A" />
        </linearGradient>
        <radialGradient id="potholeGrad" cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#0A0A0B" />
          <stop offset="100%" stopColor="#000000" />
        </radialGradient>
        <linearGradient id="scanGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F4B324" stopOpacity="0" />
          <stop offset="50%" stopColor="#F4B324" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#F4B324" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* asphalt base */}
      <rect width="700" height="420" fill="url(#asphaltGrad)" />

      {/* subtle grain / speckle */}
      {Array.from({ length: 60 }).map((_, i) => (
        <circle
          key={i}
          cx={(i * 53) % 700}
          cy={(i * 97) % 420}
          r={(i % 3) + 0.5}
          fill="#ffffff"
          opacity={0.03 + (i % 4) * 0.01}
        />
      ))}

      {/* lane markings */}
      <g stroke="#F4B324" strokeWidth="6" opacity="0.5">
        <line x1="0" y1="80" x2="700" y2="80" strokeDasharray="34 26" />
      </g>

      {/* road cracks near the pothole for texture */}
      <path
        d="M 260 240 L 300 255 L 285 275 L 320 285"
        fill="none"
        stroke="#000"
        strokeWidth="2.5"
        opacity="0.5"
      />
      <path
        d="M 430 300 L 455 290 L 470 305"
        fill="none"
        stroke="#000"
        strokeWidth="2.5"
        opacity="0.5"
      />

      {/* the pothole itself — irregular torn shape */}
      <motion.path
        d="M 300 210
           C 330 195, 370 195, 395 215
           C 420 230, 425 260, 405 285
           C 390 305, 355 315, 325 305
           C 295 295, 275 270, 280 245
           C 282 228, 288 216, 300 210 Z"
        fill="url(#potholeGrad)"
        stroke="#000"
        strokeWidth="3"
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        style={{ transformOrigin: '350px 255px' }}
      />
      <ellipse cx="345" cy="250" rx="42" ry="26" fill="#000" opacity="0.35" />

      {/* scanning sweep, loops continuously */}
      <motion.rect
        x="0"
        width="700"
        height="90"
        fill="url(#scanGrad)"
        initial={{ y: -90 }}
        animate={{ y: [-90, 420] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'linear', repeatDelay: 0.6 }}
      />

      {/* bounding box that draws itself on, then holds */}
      <motion.rect
        x="268"
        y="192"
        width="164"
        height="128"
        fill="none"
        stroke="#E8572C"
        strokeWidth="3"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 1, delay: 1.1, ease: 'easeInOut' }}
      />
      {/* corner ticks for a "targeting" feel */}
      {[
        [268, 192],
        [432, 192],
        [268, 320],
        [432, 320],
      ].map(([cx, cy], i) => (
        <motion.circle
          key={i}
          cx={cx}
          cy={cy}
          r="4"
          fill="#E8572C"
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, delay: 1.9 + i * 0.08 }}
        />
      ))}

      {/* label + confidence readout */}
      <motion.g
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 2.2 }}
      >
        <rect x="268" y="164" width="120" height="24" fill="#E8572C" />
        <text
          x="278"
          y="181"
          fontFamily="IBM Plex Mono, monospace"
          fontSize="13"
          fill="#fff"
        >
          SEVERE · 96%
        </text>
      </motion.g>

      {/* ambient corner readouts to sell the "live scan" feel */}
      <motion.text
        x="24"
        y="36"
        fontFamily="IBM Plex Mono, monospace"
        fontSize="13"
        fill="#F4B324"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 1, 1, 0.6] }}
        transition={{ duration: 2, delay: 0.3 }}
      >
        SCANNING ROAD SURFACE…
      </motion.text>
      <motion.text
        x="24"
        y="396"
        fontFamily="IBM Plex Mono, monospace"
        fontSize="12"
        fill="#EDEAE3"
        opacity="0.6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.6 }}
        transition={{ duration: 0.6, delay: 2.4 }}
      >
        model: yolov8 · 0.8s
      </motion.text>
    </svg>
  );
}
